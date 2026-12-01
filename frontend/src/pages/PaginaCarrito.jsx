import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useCarrito } from "../context/CarritoContext.jsx";
import { api } from "../services/api.js";
import { SinResultados } from "../components/Avisos.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { formatearEuros } from "../services/validation.js";

// Pestaña "Mi carrito" (CLIENTE): revisar lo añadido en la tienda y hacer el pedido (POST /api/pedidos).
export default function PaginaCarrito() {
  const { lineas, unidades, total, cambiarCantidad, quitar, vaciar } = useCarrito();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [confirmarVaciar, setConfirmarVaciar] = useState(false);

  async function hacerPedido() {
    if (enviando || !lineas.length) return;
    setEnviando(true);
    setError("");
    try {
      const pedido = await api("/pedidos", {
        method: "POST",
        body: { lineas: lineas.map((l) => ({ producto: l.producto._id, talla: l.talla, cantidad: l.cantidad })) },
      });
      vaciar();
      navigate("/mis-pedidos", {
        state: {
          mensaje: `Pedido ${pedido.codigo} realizado (${formatearEuros(pedido.total)}). Te avisaremos cuando esté listo.`,
        },
      });
    } catch (err) {
      setError(err.message); // p. ej. "No hay stock suficiente de … (error 409)": el carrito se conserva
    } finally {
      setEnviando(false);
    }
  }

  if (!lineas.length)
    return (
      <>
        <h1>Mi carrito</h1>
        <SinResultados titulo="Tu carrito está vacío">
          <Link to="/tienda">Ir a la tienda</Link>
        </SinResultados>
      </>
    );

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="mb-0">Mi carrito</h1>
        <Link to="/tienda" className="btn btn-outline-light">
          Seguir comprando
        </Link>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
            {lineas.map((linea, indice) => (
              <li key={`${linea.producto._id}-${linea.talla}`} className="panel-vortex p-3 d-flex gap-3 align-items-center">
                {linea.producto.imagen && (
                  <img src={linea.producto.imagen} alt="" className="miniatura-carrito" />
                )}
                <div className="flex-grow-1">
                  <strong>{linea.producto.nombre}</strong>
                  {linea.talla && <span className="text-secondary"> · Talla {linea.talla}</span>}
                  <div className="small text-secondary">{formatearEuros(linea.producto.precio)} / unidad</div>
                </div>
                <div className="d-flex flex-wrap align-items-center justify-content-end gap-2">
                  <label htmlFor={`cantidad-carrito-${indice}`} className="visually-hidden">
                    Cantidad de {linea.producto.nombre}
                  </label>
                  <input
                    id={`cantidad-carrito-${indice}`}
                    type="number"
                    min={1}
                    max={linea.producto.stock}
                    className="form-control form-control-sm cantidad-carrito"
                    value={linea.cantidad}
                    onChange={(e) => cambiarCantidad(indice, Number(e.target.value) || 1)}
                  />
                  <strong className="texto-verde text-nowrap">
                    {formatearEuros(linea.producto.precio * linea.cantidad)}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    aria-label={`Quitar ${linea.producto.nombre}`}
                    onClick={() => quitar(indice)}
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="col-12 col-lg-4" aria-labelledby="titulo-resumen">
          <section className="panel-vortex borde-superior-morado p-3 carrito-vortex">
            <h2 id="titulo-resumen" className="h5">
              Resumen
            </h2>
            <p className="d-flex justify-content-between mb-1">
              <span>Productos</span>
              <span>{unidades}</span>
            </p>
            <p className="d-flex justify-content-between fw-bold fs-5">
              <span>Total</span>
              <span className="texto-verde">{formatearEuros(total)}</span>
            </p>
            {error && (
              <div className="alert alert-danger small" role="alert">
                {error}
              </div>
            )}
            <button type="button" className="btn btn-vortex-verde w-100" disabled={enviando} onClick={hacerPedido}>
              {enviando ? "Enviando pedido…" : "Hacer pedido"}
            </button>
            <p className="small text-secondary mt-2">Se paga al recogerlo en el local.</p>
            <button type="button" className="btn btn-link btn-sm text-danger p-0" onClick={() => setConfirmarVaciar(true)}>
              Vaciar carrito
            </button>
          </section>
        </aside>
      </div>

      {confirmarVaciar && (
        <ConfirmDialog
          titulo="¿Vaciar el carrito?"
          textoConfirmar="Sí, vaciar"
          alCancelar={() => setConfirmarVaciar(false)}
          alConfirmar={() => {
            vaciar();
            setConfirmarVaciar(false);
          }}
        >
          Se quitarán todos los productos que has añadido.
        </ConfirmDialog>
      )}
    </>
  );
}
