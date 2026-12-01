import { useRef, useState } from "react";
import { ErrorCampo } from "./Avisos.jsx";
import { TIPOS_ESPACIO, validarEspacio } from "../services/validation.js";

const espacioVacio = {
  nombre: "",
  tipo: "pc",
  descripcion: "",
  capacidad: 1,
  precioHora: "",
  imagen: "",
  activo: true,
};

// El MISMO formulario sirve para crear y para editar un espacio (panel de admin).
// valoresIniciales: vacío al crear; el espacio de la API al editar.
// alGuardar: función del padre que hace el POST o el PUT.
export default function FormularioEspacio({
  valoresIniciales = espacioVacio,
  alGuardar,
  alCancelar,
  editando = false,
}) {
  const [valores, setValores] = useState(() => ({ ...espacioVacio, ...valoresIniciales }));
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [guardando, setGuardando] = useState(false);
  const refFormulario = useRef(null);

  function cambiar(evento) {
    const { name, value, type, checked } = evento.target;
    // En un checkbox el valor está en "checked", no en "value"
    setValores((anterior) => ({ ...anterior, [name]: type === "checkbox" ? checked : value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (guardando) return;
    const nuevosErrores = validarEspacio(valores);
    setErrores(nuevosErrores);
    setErrorServidor("");
    if (Object.keys(nuevosErrores).length) {
      refFormulario.current.elements.namedItem(Object.keys(nuevosErrores)[0])?.focus();
      return;
    }
    setGuardando(true);
    try {
      await alGuardar({
        nombre: valores.nombre.trim(),
        tipo: valores.tipo,
        descripcion: valores.descripcion.trim(),
        capacidad: Number(valores.capacidad), // los inputs siempre devuelven texto
        precioHora: Number(valores.precioHora),
        imagen: valores.imagen.trim(),
        activo: valores.activo,
      });
    } catch (error) {
      setErrorServidor(error.message); // p. ej. "Ya existe un registro (error 409)"
    } finally {
      setGuardando(false);
    }
  }

  // id distinto del nombre para no chocar con otros formularios de la misma página
  function propsCampo(nombre) {
    return {
      id: `espacio-${nombre}`,
      name: nombre,
      value: valores[nombre],
      onChange: cambiar,
      "aria-invalid": Boolean(errores[nombre]),
      "aria-describedby": errores[nombre] ? `espacio-${nombre}-error` : undefined,
    };
  }
  const claseError = (nombre) => (errores[nombre] ? "is-invalid" : "");

  return (
    <form
      ref={refFormulario}
      className="panel-vortex p-3 p-md-4"
      onSubmit={enviar}
      noValidate
      aria-busy={guardando}
    >
      {Object.values(errores).some(Boolean) && (
        <p className="text-danger small" role="alert">
          Revisa los campos marcados antes de guardar.
        </p>
      )}
      <div className="row g-3">
        <div className="col-12 col-md-8">
          <label htmlFor="espacio-nombre" className="form-label">
            Nombre
          </label>
          <input
            {...propsCampo("nombre")}
            className={`form-control ${claseError("nombre")}`}
            required
            placeholder="Ej.: Sala Tokio"
          />
          <ErrorCampo id="espacio-nombre-error">{errores.nombre}</ErrorCampo>
        </div>
        <div className="col-12 col-md-4">
          <label htmlFor="espacio-tipo" className="form-label">
            Tipo
          </label>
          <select {...propsCampo("tipo")} className={`form-select ${claseError("tipo")}`}>
            {Object.entries(TIPOS_ESPACIO).map(([valor, texto]) => (
              <option key={valor} value={valor}>
                {texto}
              </option>
            ))}
          </select>
          <ErrorCampo id="espacio-tipo-error">{errores.tipo}</ErrorCampo>
        </div>
        <div className="col-12">
          <label htmlFor="espacio-descripcion" className="form-label">
            Descripción <span className="text-secondary">(opcional)</span>
          </label>
          <textarea {...propsCampo("descripcion")} className="form-control" rows={3} />
        </div>
        <div className="col-6">
          <label htmlFor="espacio-capacidad" className="form-label">
            Capacidad (personas)
          </label>
          <input
            {...propsCampo("capacidad")}
            type="number"
            min={1}
            step={1}
            className={`form-control ${claseError("capacidad")}`}
            required
          />
          <ErrorCampo id="espacio-capacidad-error">{errores.capacidad}</ErrorCampo>
        </div>
        <div className="col-6">
          <label htmlFor="espacio-precioHora" className="form-label">
            Precio por hora (€)
          </label>
          <input
            {...propsCampo("precioHora")}
            type="number"
            min={0}
            step="0.5"
            className={`form-control ${claseError("precioHora")}`}
            required
          />
          <ErrorCampo id="espacio-precioHora-error">{errores.precioHora}</ErrorCampo>
        </div>
        <div className="col-12">
          <label htmlFor="espacio-imagen" className="form-label">
            Imagen <span className="text-secondary">(opcional)</span>
          </label>
          <input
            {...propsCampo("imagen")}
            className="form-control"
            placeholder="/espacios/pc-01.jpg"
            aria-describedby="espacio-imagen-ayuda"
          />
          <div id="espacio-imagen-ayuda" className="form-text">
            Guarda la foto en <code>frontend/public/espacios/</code> y escribe aquí su ruta. Mejor en
            proporción 16:9.
          </div>
        </div>
        {editando && (
          <div className="col-12">
            <div className="form-check form-switch">
              <input
                id="espacio-activo"
                name="activo"
                type="checkbox"
                role="switch"
                className="form-check-input"
                checked={valores.activo}
                onChange={cambiar}
              />
              <label htmlFor="espacio-activo" className="form-check-label">
                Activo (visible en el catálogo)
              </label>
            </div>
          </div>
        )}
      </div>

      {errorServidor && (
        <div className="alert alert-danger mt-3 mb-0" role="alert">
          {errorServidor}
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-end gap-2 mt-3">
        {alCancelar && !guardando && (
          <button type="button" className="btn btn-outline-secondary" onClick={alCancelar}>
            Cancelar
          </button>
        )}
        <button className="btn btn-primary" type="submit" disabled={guardando}>
          {guardando ? "Guardando…" : editando ? "Guardar cambios" : "Crear espacio"}
        </button>
      </div>
    </form>
  );
}
