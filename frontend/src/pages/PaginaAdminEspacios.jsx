import { useState } from "react";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, PanelError, SinResultados } from "../components/Avisos.jsx";
import { EtiquetaTipo } from "../components/TarjetaEspacio.jsx";
import FormularioEspacio from "../components/FormularioEspacio.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Icono from "../components/Icono.jsx";

const euros = (precio) => Number(precio).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

// CRUD de espacios (solo ADMIN). Usa GET /espacios/todos para ver también los inactivos.
// "Eliminar" en el backend NO borra el documento: pone activo = false (no se pierden las reservas).
export default function PaginaAdminEspacios() {
  const { datos, cargando, error, recargar } = useDatos("/espacios/todos");
  const espacios = datos ?? [];
  // modo: null (solo la lista), "nuevo" o el espacio que se está editando
  const [modo, setModo] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [errorAccion, setErrorAccion] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function guardar(valores) {
    if (modo === "nuevo") {
      const creado = await api("/espacios", { method: "POST", body: valores });
      setMensaje(`Espacio «${creado.nombre}» creado.`);
    } else {
      const editado = await api(`/espacios/${modo._id}`, { method: "PUT", body: valores });
      setMensaje(`Espacio «${editado.nombre}» guardado.`);
    }
    // Si falla, api lanza el error y FormularioEspacio lo muestra sin cerrar el formulario
    setModo(null);
    recargar();
  }

  async function eliminar() {
    setOcupado(true);
    setErrorAccion("");
    try {
      await api(`/espacios/${aEliminar._id}`, { method: "DELETE" });
      setMensaje(`Espacio «${aEliminar.nombre}» eliminado del catálogo.`);
      setAEliminar(null);
      recargar();
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setOcupado(false);
    }
  }

  async function reactivar(espacio) {
    setErrorAccion("");
    try {
      await api(`/espacios/${espacio._id}`, { method: "PUT", body: { activo: true } });
      setMensaje(`Espacio «${espacio.nombre}» vuelve a estar en el catálogo.`);
      recargar();
    } catch (err) {
      setErrorAccion(err.message);
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="mb-0">Gestión de espacios</h1>
        {!modo && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setModo("nuevo");
              setMensaje("");
            }}
          >
            <Icono nombre="mas" tamano={18} /> Nuevo espacio
          </button>
        )}
      </div>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}
      {errorAccion && !aEliminar && (
        <div className="alert alert-danger" role="alert">
          {errorAccion}
        </div>
      )}

      {modo && (
        <section className="mb-4" aria-labelledby="titulo-formulario">
          <h2 id="titulo-formulario" className="h4">
            {modo === "nuevo" ? "Nuevo espacio" : `Editar «${modo.nombre}»`}
          </h2>
          {/* key: al cambiar de espacio, el formulario empieza de cero con sus datos */}
          <FormularioEspacio
            key={modo === "nuevo" ? "nuevo" : modo._id}
            valoresIniciales={modo === "nuevo" ? undefined : modo}
            editando={modo !== "nuevo"}
            alGuardar={guardar}
            alCancelar={() => setModo(null)}
          />
        </section>
      )}

      {cargando && !espacios.length ? (
        <Cargando>Cargando espacios…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : !espacios.length ? (
        <SinResultados titulo="Todavía no hay espacios">
          <p className="mb-0">Pulsa «Nuevo espacio» para crear el primero.</p>
        </SinResultados>
      ) : (
        <div
          className="table-responsive panel-vortex"
          tabIndex={0}
          role="region"
          aria-label="Espacios; desplaza horizontalmente para ver todas las columnas"
        >
          <table className="table align-middle mb-0">
            <caption className="visually-hidden">Todos los espacios, activos e inactivos</caption>
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Tipo</th>
                <th scope="col">Capacidad</th>
                <th scope="col">Precio/hora</th>
                <th scope="col">Estado</th>
                <th scope="col">
                  <span className="visually-hidden">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {espacios.map((espacio) => (
                <tr key={espacio._id} className={espacio.activo ? "" : "fila-inactiva"}>
                  <td className="fw-semibold">{espacio.nombre}</td>
                  <td>
                    <EtiquetaTipo tipo={espacio.tipo} />
                  </td>
                  <td>{espacio.capacidad}</td>
                  <td className="text-nowrap">{euros(espacio.precioHora)}</td>
                  <td>
                    {espacio.activo ? (
                      <span className="badge rounded-pill estado-resuelto">Activo</span>
                    ) : (
                      <span className="badge rounded-pill estado-cerrado">Inactivo</span>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-2 justify-content-end">
                      <button
                        type="button"
                        className="btn btn-outline-light btn-sm"
                        aria-label={`Editar ${espacio.nombre}`}
                        onClick={() => {
                          setModo(espacio);
                          setMensaje("");
                          window.scrollTo({ top: 0 });
                        }}
                      >
                        Editar
                      </button>
                      {espacio.activo ? (
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          aria-label={`Eliminar ${espacio.nombre}`}
                          onClick={() => {
                            setAEliminar(espacio);
                            setErrorAccion("");
                          }}
                        >
                          Eliminar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-success btn-sm"
                          aria-label={`Reactivar ${espacio.nombre}`}
                          onClick={() => reactivar(espacio)}
                        >
                          Reactivar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {aEliminar && (
        <ConfirmDialog
          titulo={`¿Eliminar «${aEliminar.nombre}»?`}
          textoConfirmar="Sí, eliminar"
          ocupado={ocupado}
          error={errorAccion}
          alCancelar={() => setAEliminar(null)}
          alConfirmar={eliminar}
        >
          Dejará de aparecer en el catálogo y no se podrá reservar. Sus reservas anteriores se conservan y
          podrás reactivarlo más tarde.
        </ConfirmDialog>
      )}
    </>
  );
}
