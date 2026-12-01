import { useState } from "react";
import { Link } from "react-router";
import { ErrorCampo } from "./Avisos.jsx";
import Icono from "./Icono.jsx";
import { CATEGORIAS_PRODUCTO, formatearEuros, validarLineaPedido } from "../services/validation.js";

// Tarjeta de un producto de la tienda.
// puedeComprar: solo el CLIENTE puede hacer pedidos (el backend usa permitirRoles("CLIENTE")).
// alAnadir(producto, talla, cantidad): la página la añade al pedido.
export default function TarjetaProducto({ producto, puedeComprar, sinSesion, alAnadir }) {
  const [valores, setValores] = useState({ talla: "", cantidad: 1 });
  const [errores, setErrores] = useState({});
  const agotado = producto.stock === 0;
  const id = producto._id;

  function cambiar(evento) {
    const { name, value } = evento.target;
    setValores((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  function anadir(evento) {
    evento.preventDefault();
    const nuevosErrores = validarLineaPedido(producto, valores);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length) return;
    alAnadir(producto, valores.talla || null, Number(valores.cantidad));
    setValores({ talla: "", cantidad: 1 });
  }

  return (
    <article className="card tarjeta-vortex h-100">
      {/* Foto 4:3 (campo "imagen", p. ej. "/productos/sudadera.jpg" en frontend/public/productos/) */}
      <div className="ratio ratio-4x3 imagen-espacio">
        {producto.imagen ? (
          <img
            src={producto.imagen}
            alt={`Foto de ${producto.nombre}`}
            loading="lazy"
            className={agotado ? "imagen-agotada" : ""}
          />
        ) : (
          <div className="d-flex align-items-center justify-content-center sin-imagen" aria-hidden="true">
            <Icono nombre="tienda" tamano={56} />
          </div>
        )}
      </div>
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <h3 className="h5 card-title mb-0">{producto.nombre}</h3>
          <span className="badge rounded-pill etiqueta-tipo tipo-sala">
            {CATEGORIAS_PRODUCTO[producto.categoria] ?? producto.categoria}
          </span>
        </div>
        {producto.descripcion && <p className="card-text text-secondary small">{producto.descripcion}</p>}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="precio-vortex">{formatearEuros(producto.precio)}</span>
          <span className={`small ${agotado ? "text-danger" : producto.stock <= 5 ? "texto-amarillo" : "text-secondary"}`}>
            {agotado ? "Agotado" : `Quedan ${producto.stock}`}
          </span>
        </div>

        {puedeComprar && !agotado && (
          <form className="mt-auto" onSubmit={anadir} noValidate aria-label={`Añadir ${producto.nombre}`}>
            <div className="row g-2">
              {producto.tallas?.length > 0 && (
                <div className="col-6">
                  <label htmlFor={`talla-${id}`} className="form-label small mb-1">
                    Talla
                  </label>
                  <select
                    id={`talla-${id}`}
                    name="talla"
                    className={`form-select form-select-sm ${errores.talla ? "is-invalid" : ""}`}
                    value={valores.talla}
                    onChange={cambiar}
                    aria-invalid={Boolean(errores.talla)}
                    aria-describedby={errores.talla ? `talla-${id}-error` : undefined}
                  >
                    <option value="">Elige…</option>
                    {producto.tallas.map((talla) => (
                      <option key={talla} value={talla}>
                        {talla}
                      </option>
                    ))}
                  </select>
                  <ErrorCampo id={`talla-${id}-error`}>{errores.talla}</ErrorCampo>
                </div>
              )}
              <div className="col-6">
                <label htmlFor={`cantidad-${id}`} className="form-label small mb-1">
                  Cantidad
                </label>
                <input
                  id={`cantidad-${id}`}
                  name="cantidad"
                  type="number"
                  min={1}
                  max={producto.stock}
                  className={`form-control form-control-sm ${errores.cantidad ? "is-invalid" : ""}`}
                  value={valores.cantidad}
                  onChange={cambiar}
                  aria-invalid={Boolean(errores.cantidad)}
                  aria-describedby={errores.cantidad ? `cantidad-${id}-error` : undefined}
                />
                <ErrorCampo id={`cantidad-${id}-error`}>{errores.cantidad}</ErrorCampo>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm w-100 mt-2">
              <Icono nombre="tienda" tamano={16} /> Añadir al pedido
            </button>
          </form>
        )}

        {sinSesion && !agotado && (
          <Link to="/login" state={{ from: "/tienda" }} className="btn btn-outline-light btn-sm mt-auto">
            Inicia sesión para comprar
          </Link>
        )}
      </div>
    </article>
  );
}
