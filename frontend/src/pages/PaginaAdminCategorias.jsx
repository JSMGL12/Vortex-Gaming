import { useRef, useState } from "react";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, ErrorCampo, PanelError, SinResultados } from "../components/Avisos.jsx";
import { EtiquetaPrioridad } from "../components/ListaTickets.jsx";
import { PRIORIDADES, validarCategoria } from "../services/validation.js";

// Categorías de los tickets (solo ADMIN): crear, editar y activar/desactivar.
// Una categoría desactivada ya no aparece al abrir un ticket, pero los tickets antiguos la conservan.
export default function PaginaAdminCategorias() {
  const { datos, cargando, error, recargar } = useDatos("/categorias");
  const categorias = datos ?? [];
  const [editando, setEditando] = useState(null); // categoría que se está editando, o null
  const [mensaje, setMensaje] = useState("");
  const [errorAccion, setErrorAccion] = useState("");

  async function guardar(valores) {
    if (editando) await api(`/categorias/${editando._id}`, { method: "PUT", body: valores });
    else await api("/categorias", { method: "POST", body: valores });
    setMensaje(editando ? `Categoría «${valores.nombre}» guardada.` : `Categoría «${valores.nombre}» creada.`);
    setEditando(null);
    recargar();
  }

  async function cambiarActiva(categoria) {
    setErrorAccion("");
    try {
      await api(`/categorias/${categoria._id}`, { method: "PUT", body: { activa: !categoria.activa } });
      setMensaje(`Categoría «${categoria.nombre}» ${categoria.activa ? "desactivada" : "activada"}.`);
      recargar();
    } catch (err) {
      setErrorAccion(err.message);
    }
  }

  return (
    <>
      <h1>Categorías de tickets</h1>
      <p className="text-secondary">
        Cada categoría tiene una prioridad por defecto, que es la que recibe un ticket nuevo.
      </p>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}
      {errorAccion && (
        <div className="alert alert-danger" role="alert">
          {errorAccion}
        </div>
      )}

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <h2 className="h5">{editando ? `Editar «${editando.nombre}»` : "Nueva categoría"}</h2>
          {/* key: al elegir otra categoría, el formulario se rellena con sus datos */}
          <FormularioCategoria
            key={editando?._id ?? "nueva"}
            categoria={editando}
            alGuardar={guardar}
            alCancelar={editando ? () => setEditando(null) : undefined}
          />
        </div>

        <div className="col-12 col-lg-7">
          {cargando && !categorias.length ? (
            <Cargando>Cargando categorías…</Cargando>
          ) : error ? (
            <PanelError mensaje={error} alReintentar={recargar} />
          ) : !categorias.length ? (
            <SinResultados titulo="Todavía no hay categorías" />
          ) : (
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              {categorias.map((categoria) => (
                <li
                  key={categoria._id}
                  className={`panel-vortex p-3 d-flex flex-wrap justify-content-between align-items-center gap-2 ${categoria.activa ? "" : "fila-inactiva"}`}
                >
                  <div>
                    <strong>{categoria.nombre}</strong>{" "}
                    {!categoria.activa && <span className="badge rounded-pill estado-cerrado">Inactiva</span>}
                    <div className="small">
                      Prioridad por defecto: <EtiquetaPrioridad prioridad={categoria.prioridadPorDefecto} />
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm"
                      aria-label={`Editar ${categoria.nombre}`}
                      onClick={() => {
                        setEditando(categoria);
                        setMensaje("");
                      }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${categoria.activa ? "btn-outline-danger" : "btn-outline-success"}`}
                      onClick={() => cambiarActiva(categoria)}
                    >
                      {categoria.activa ? "Desactivar" : "Activar"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

// Formulario controlado para crear o editar una categoría
function FormularioCategoria({ categoria, alGuardar, alCancelar }) {
  const [valores, setValores] = useState({
    nombre: categoria?.nombre ?? "",
    prioridadPorDefecto: categoria?.prioridadPorDefecto ?? "media",
  });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [guardando, setGuardando] = useState(false);
  const refFormulario = useRef(null);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setValores((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (guardando) return;
    const nuevosErrores = validarCategoria(valores);
    setErrores(nuevosErrores);
    setErrorServidor("");
    if (Object.keys(nuevosErrores).length) {
      refFormulario.current.elements.namedItem(Object.keys(nuevosErrores)[0])?.focus();
      return;
    }
    setGuardando(true);
    try {
      await alGuardar({ nombre: valores.nombre.trim(), prioridadPorDefecto: valores.prioridadPorDefecto });
      if (!categoria) setValores({ nombre: "", prioridadPorDefecto: "media" }); // al crear, se vacía
    } catch (err) {
      setErrorServidor(err.message); // p. ej. "Ya existe un registro con esos datos (error 409)"
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form ref={refFormulario} className="panel-vortex p-3" onSubmit={enviar} noValidate aria-busy={guardando}>
      <div className="mb-3">
        <label htmlFor="categoria-nombre" className="form-label">
          Nombre
        </label>
        <input
          id="categoria-nombre"
          name="nombre"
          className={`form-control ${errores.nombre ? "is-invalid" : ""}`}
          value={valores.nombre}
          onChange={cambiar}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={errores.nombre ? "categoria-nombre-error" : undefined}
          placeholder="Ej.: Torneos"
        />
        <ErrorCampo id="categoria-nombre-error">{errores.nombre}</ErrorCampo>
      </div>
      <div className="mb-3">
        <label htmlFor="categoria-prioridad" className="form-label">
          Prioridad por defecto
        </label>
        <select
          id="categoria-prioridad"
          name="prioridadPorDefecto"
          className={`form-select ${errores.prioridadPorDefecto ? "is-invalid" : ""}`}
          value={valores.prioridadPorDefecto}
          onChange={cambiar}
        >
          {Object.entries(PRIORIDADES).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
        <ErrorCampo id="categoria-prioridad-error">{errores.prioridadPorDefecto}</ErrorCampo>
      </div>
      {errorServidor && (
        <div className="alert alert-danger" role="alert">
          {errorServidor}
        </div>
      )}
      <div className="d-flex justify-content-end gap-2">
        {alCancelar && !guardando && (
          <button type="button" className="btn btn-outline-secondary" onClick={alCancelar}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando ? "Guardando…" : categoria ? "Guardar cambios" : "Crear categoría"}
        </button>
      </div>
    </form>
  );
}
