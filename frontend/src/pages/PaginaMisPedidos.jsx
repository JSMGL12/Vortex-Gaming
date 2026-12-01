import { useState } from "react";
import { Link } from "react-router";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, PanelError, SinResultados } from "../components/Avisos.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { EtiquetaPedido } from "../components/EtiquetaPedido.jsx";
import { formatearEuros, formatearFecha } from "../services/validation.js";

// Pedidos del cliente. Puede cancelar los pendientes (se devuelve el stock)
// y reclamar con un ticket los que ya ha recogido.
export default function PaginaMisPedidos() {
  const { datos, cargando, error, recargar } = useDatos("/pedidos");
  const pedidos = datos ?? [];
  const [aCancelar, setACancelar] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [errorCancelar, setErrorCancelar] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cancelar() {
    setOcupado(true);
    setErrorCancelar("");
    try {
      await api(`/pedidos/${aCancelar._id}/estado`, { method: "PATCH", body: { estado: "cancelado" } });
      setMensaje(`Pedido ${aCancelar.codigo} cancelado.`);
      setACancelar(null);
      recargar();
    } catch (err) {
      setErrorCancelar(err.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="mb-0">Mis pedidos</h1>
        <Link to="/tienda" className="btn btn-primary">
          Ir a la tienda
        </Link>
      </div>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}

      {cargando && !pedidos.length ? (
        <Cargando>Cargando tus pedidos…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : !pedidos.length ? (
        <SinResultados titulo="Todavía no has hecho ningún pedido">
          <Link to="/tienda">Echa un vistazo a la tienda</Link>
        </SinResultados>
      ) : (
        <div className="d-flex flex-column gap-3">
          {pedidos.map((pedido) => (
            <article key={pedido._id} className="panel-vortex p-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <div>
                  <h2 className="h5 mb-0">{pedido.codigo}</h2>
                  <span className="small text-secondary">{formatearFecha(pedido.createdAt)}</span>
                </div>
                <EtiquetaPedido estado={pedido.estado} />
              </div>
              <ul className="list-unstyled small mb-2">
                {pedido.lineas.map((linea, indice) => (
                  <li key={indice} className="d-flex justify-content-between gap-2">
                    <span>
                      {linea.cantidad} × {linea.nombre}
                      {linea.talla && <span className="text-secondary"> (talla {linea.talla})</span>}
                    </span>
                    <span>{formatearEuros(linea.cantidad * linea.precioUnitario)}</span>
                  </li>
                ))}
              </ul>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <strong>
                  Total: <span className="texto-verde">{formatearEuros(pedido.total)}</span>
                </strong>
                <div className="d-flex gap-2">
                  {pedido.estado === "pendiente" && (
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => {
                        setACancelar(pedido);
                        setErrorCancelar("");
                        setMensaje("");
                      }}
                    >
                      Cancelar pedido
                    </button>
                  )}
                  {/* Solo se reclaman pedidos ya recogidos (lo comprueba también el backend) */}
                  {pedido.estado === "recogido" && (
                    <Link to={`/tickets/nuevo?pedido=${pedido._id}`} className="btn btn-outline-light btn-sm">
                      Reclamar
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {aCancelar && (
        <ConfirmDialog
          titulo={`¿Cancelar el pedido ${aCancelar.codigo}?`}
          textoConfirmar="Sí, cancelar pedido"
          ocupado={ocupado}
          error={errorCancelar}
          alCancelar={() => setACancelar(null)}
          alConfirmar={cancelar}
        >
          Los productos volverán a estar disponibles en la tienda. Esta acción no se puede deshacer.
        </ConfirmDialog>
      )}
    </>
  );
}
