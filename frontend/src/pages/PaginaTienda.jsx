import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useProductos } from "../hooks/useProductos.js";
import { Cargando, PanelError, SinResultados } from "../components/Avisos.jsx";
import TarjetaProducto from "../components/TarjetaProducto.jsx";
import Icono from "../components/Icono.jsx";
import { CATEGORIAS_PRODUCTO, formatearEuros } from "../services/validation.js";

// Tienda pública con filtros en la URL (categoría, búsqueda y precio máximo).
// El CLIENTE añade productos al carrito; el pedido se hace desde la pestaña "Mi carrito".
export default function PaginaTienda() {
  const { usuario } = useAuth();
  const { unidades, total, anadir } = useCarrito();
  const esCliente = usuario?.rol === "CLIENTE";
  const [aviso, setAviso] = useState("");
  const [parametros, setParametros] = useSearchParams();
  const filtros = {
    categoria: parametros.get("categoria") || "",
    q: parametros.get("q") || "",
    maxPrecio: parametros.get("maxPrecio") || "",
  };

  const consulta = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) if (valor) consulta.set(clave, valor);
  const { productos, cargando, error, recargar } = useProductos(consulta.toString());

  function cambiarFiltro(nombre, valor) {
    setParametros(
      (anterior) => {
        const siguiente = new URLSearchParams(anterior);
        if (valor) siguiente.set(nombre, valor);
        else siguiente.delete(nombre);
        return siguiente;
      },
      { replace: true },
    );
  }

  function anadirAlCarrito(producto, talla, cantidad) {
    anadir(producto, talla, cantidad);
    setAviso(`${cantidad} × ${producto.nombre}${talla ? ` (talla ${talla})` : ""} añadido al carrito.`);
  }

  const botonesCategoria = [["", "Todo"], ...Object.entries(CATEGORIAS_PRODUCTO)];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1>Tienda Vortex</h1>
          <p className="text-secondary mb-0">Ropa, periféricos y accesorios. Pide online y recoge en el local.</p>
        </div>
        {esCliente && (
          <Link to="/carrito" className="btn btn-vortex-verde">
            <Icono nombre="tienda" tamano={18} /> Mi carrito
            {unidades > 0 && ` (${unidades}) · ${formatearEuros(total)}`}
          </Link>
        )}
      </div>

      {aviso && (
        <div className="alert alert-success d-flex flex-wrap justify-content-between align-items-center gap-2" role="status">
          <span>{aviso}</span>
          <Link to="/carrito" className="alert-link">
            Ver carrito
          </Link>
        </div>
      )}

      <form className="panel-vortex p-3 mb-3" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="btn-group flex-wrap mb-3" role="group" aria-label="Categoría">
          {botonesCategoria.map(([valor, texto]) => (
            <button
              key={valor || "todo"}
              type="button"
              className={`btn ${filtros.categoria === valor ? "btn-vortex-verde" : "btn-outline-light"}`}
              aria-pressed={filtros.categoria === valor}
              onClick={() => cambiarFiltro("categoria", valor)}
            >
              {texto}
            </button>
          ))}
        </div>
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-8">
            <label htmlFor="buscar-producto" className="form-label small">
              Buscar por nombre
            </label>
            <input
              id="buscar-producto"
              type="search"
              className="form-control"
              placeholder="Ej.: sudadera"
              value={filtros.q}
              onChange={(e) => cambiarFiltro("q", e.target.value)}
            />
          </div>
          <div className="col-7 col-md-2">
            <label htmlFor="precio-maximo" className="form-label small">
              Precio máx. (€)
            </label>
            <input
              id="precio-maximo"
              type="number"
              min={0}
              className="form-control"
              value={filtros.maxPrecio}
              onChange={(e) => cambiarFiltro("maxPrecio", e.target.value)}
            />
          </div>
          <div className="col-5 col-md-2">
            <button type="button" className="btn btn-outline-light w-100" onClick={() => setParametros({}, { replace: true })}>
              Limpiar
            </button>
          </div>
        </div>
        <p className="small text-secondary mt-2 mb-0" role="status">
          {cargando ? "Buscando…" : error ? "" : `${productos.length} ${productos.length === 1 ? "producto" : "productos"}`}
        </p>
      </form>

      {cargando && !productos.length ? (
        <Cargando>Cargando productos…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : !productos.length ? (
        <SinResultados titulo="No hay productos con esos filtros">
          <p className="mb-0">Prueba a quitar algún filtro o pulsa «Limpiar».</p>
        </SinResultados>
      ) : (
        <div className="row g-3">
          {productos.map((producto) => (
            <div className="col-12 col-sm-6 col-lg-4" key={producto._id}>
              <TarjetaProducto
                producto={producto}
                puedeComprar={esCliente}
                sinSesion={!usuario}
                alAnadir={anadirAlCarrito}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
