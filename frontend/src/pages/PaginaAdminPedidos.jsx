import { useState } from "react";
import { useSearchParams } from "react-router";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, PanelError, SinResultados } from "../components/Avisos.jsx";
import { EtiquetaPedido } from "../components/EtiquetaPedido.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { ESTADOS_PEDIDO, SIGUIENTE_PEDIDO, formatearEuros, formatearFecha } from "../services/validation.js";

const TEXTO_ACCION = {
  listo: "Marcar como listo",
  recogido: "Marcar como recogido",
  cancelado: "Cancelar",
};

// Pedidos de la tienda (ADMIN): pendiente → listo → recogido, o cancelado (se devuelve el stock).
// Un pedido "recogido" es el que el cliente puede reclamar con un ticket.
export default function PaginaAdminPedidos() {
  const [parametros, setParametros] = useSearchParams();
  const estadoFiltro = parametros.get("estado") || "";
  const { datos, cargando, error, recargar } = useDatos(`/pedidos${estadoFiltro ? `?estado=${estadoFiltro}` : ""}`);
  const pedidos = datos ?? [];
  const [ocupado, setOcupado] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [aCancelar, setACancelar] = useState(null);

  async function cambiarEstado(pedido, estado) {
    setOcupado(pedido._id);
    setErrorAccion("");
    setMensaje("");
    try {
      await api(`/pedidos/${pedido._id}/estado`, { method: "PATCH", body: { estado } });
      setMensaje(`Pedido ${pedido.codigo}: ${ESTADOS_PEDIDO[estado]}.`);
      setACancelar(null);
      recargar();
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setOcupado("");
    }
  }

  const botonesEstado = [["", "Todos"], ...Object.entries(ESTADOS_PEDIDO)];

  return (
    <>
      <h1>Pedidos de la tienda</h1>
      <div className="btn-group flex-wrap mb-3" role="group" aria-label="Filtrar por estado">
        {botonesEstado.map(([valor, texto]) => (
          <button
            key={valor || "todos"}
            type="button"
            className={`btn ${estadoFiltro === valor ? "btn-vortex-verde" : "btn-outline-light"}`}
            aria-pressed={estadoFiltro === valor}
            onClick={() => setParametros(valor ? { estado: valor } : {}, { replace: true })}
          >
            {texto}
          </button>
        ))}
      </div>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}
      {errorAccion && !aCancelar && (
        <div className="alert alert-danger" role="alert">
          {errorAccion}
        </div>
      )}

      {cargando && !pedidos.length ? (
        <Cargando>Cargando pedidos…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : !pedidos.length ? (
        <SinResultados titulo="No hay pedidos con ese estado" />
      ) : (
        <div className="d-flex flex-column gap-2">
          {pedidos.map((pedido) => (
            <article key={pedido._id} className="panel-vortex p-3">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <strong>{pedido.codigo}</strong>
                    <EtiquetaPedido estado={pedido.estado} />
                  </div>
                  <span className="small text-secondary">
                    {pedido.cliente?.nombre} ({pedido.cliente?.email}) · {formatearFecha(pedido.createdAt)}
                  </span>
                  <div className="small mt-1">
                    {pedido.lineas
                      .map((l) => `${l.cantidad} × ${l.nombre}${l.talla ? ` (${l.talla})` : ""}`)
                      .join(" · ")}
                  </div>
                </div>
                <div className="text-end">
                  <div className="fw-bold texto-verde mb-2">{formatearEuros(pedido.total)}</div>
                  <div className="d-flex flex-wrap gap-2 justify-content-end">
                    {(SIGUIENTE_PEDIDO[pedido.estado] ?? []).map((estado) => (
                      <button
                        key={estado}
                        type="button"
                        className={`btn btn-sm ${estado === "cancelado" ? "btn-outline-danger" : "btn-outline-light"}`}
                        disabled={Boolean(ocupado)}
                        onClick={() => (estado === "cancelado" ? setACancelar(pedido) : cambiarEstado(pedido, estado))}
                      >
                        {TEXTO_ACCION[estado]}
                      </button>
                    ))}
                  </div>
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
          ocupado={ocupado === aCancelar._id}
          error={errorAccion}
          alCancelar={() => setACancelar(null)}
          alConfirmar={() => cambiarEstado(aCancelar, "cancelado")}
        >
          Se devolverán las unidades al stock de la tienda.
        </ConfirmDialog>
      )}
    </>
  );
}
