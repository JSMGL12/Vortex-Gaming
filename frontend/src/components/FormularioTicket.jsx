import { useRef, useState } from "react";
import { Link } from "react-router";
import { ErrorCampo } from "./Avisos.jsx";
import { validarTicket } from "../services/validation.js";

const ticketVacio = { categoria: "", asunto: "", descripcion: "", pedido: "" };

// Formulario controlado para abrir un ticket.
// categorias: las de GET /api/categorias. pedidos: los pedidos recogidos del cliente (para reclamar).
// alGuardar: función del padre que hace el POST; si falla, lanza un error con el mensaje del backend.
// pedidoInicial: id del pedido si se llega desde "Reclamar" en Mis pedidos.
export default function FormularioTicket({ categorias = [], pedidos = [], pedidoInicial = "", alGuardar }) {
  // Un solo objeto de estado con todos los campos
  const [valores, setValores] = useState({ ...ticketVacio, pedido: pedidoInicial });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [guardando, setGuardando] = useState(false);
  const refFormulario = useRef(null);

  function cambiar(evento) {
    const { name, value } = evento.target;
    // Copia el objeto anterior y cambia SOLO el campo editado (no se muta el estado)
    setValores((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" })); // al corregir, se quita su error
  }

  async function enviar(evento) {
    evento.preventDefault(); // sin esto el navegador recargaría la página
    if (guardando) return; // evita enviar dos veces con doble clic
    const nuevosErrores = validarTicket(valores);
    setErrores(nuevosErrores);
    setErrorServidor("");
    if (Object.keys(nuevosErrores).length) {
      // Si hay errores no se envía nada: el foco va al primer campo incorrecto
      refFormulario.current.elements.namedItem(Object.keys(nuevosErrores)[0])?.focus();
      return;
    }
    setGuardando(true);
    try {
      await alGuardar({
        categoria: valores.categoria,
        asunto: valores.asunto.trim(),
        descripcion: valores.descripcion.trim(),
        pedido: valores.pedido || null,
      });
    } catch (error) {
      setErrorServidor(error.message); // los datos escritos se conservan
    } finally {
      setGuardando(false);
    }
  }

  // Atributos comunes: valor, onChange, estilo rojo y accesibilidad del error
  function propsCampo(nombre, ayuda) {
    return {
      id: nombre,
      name: nombre,
      value: valores[nombre],
      onChange: cambiar,
      "aria-invalid": Boolean(errores[nombre]),
      "aria-describedby": errores[nombre] ? `${nombre}-error` : ayuda,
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
          Revisa los campos marcados antes de enviar.
        </p>
      )}

      <div className="mb-3">
        <label htmlFor="categoria" className="form-label">
          Categoría
        </label>
        <select {...propsCampo("categoria")} className={`form-select ${claseError("categoria")}`} required>
          <option value="">Elige una categoría…</option>
          {categorias.map((categoria) => (
            <option key={categoria._id} value={categoria._id}>
              {categoria.nombre}
            </option>
          ))}
        </select>
        <ErrorCampo id="categoria-error">{errores.categoria}</ErrorCampo>
      </div>

      <div className="mb-3">
        <label htmlFor="asunto" className="form-label">
          Asunto
        </label>
        <input
          {...propsCampo("asunto", "asunto-ayuda")}
          className={`form-control ${claseError("asunto")}`}
          maxLength={120}
          required
          placeholder="Ej.: El PC 03 no enciende"
        />
        {/* Dato derivado: se calcula en cada render, no se guarda en otro estado */}
        <div id="asunto-ayuda" className="form-text">
          {valores.asunto.length}/120 caracteres
        </div>
        <ErrorCampo id="asunto-error">{errores.asunto}</ErrorCampo>
      </div>

      <div className="mb-3">
        <label htmlFor="descripcion" className="form-label">
          Descripción
        </label>
        <textarea
          {...propsCampo("descripcion")}
          className={`form-control ${claseError("descripcion")}`}
          rows={5}
          required
          placeholder="Cuéntanos qué ha pasado, cuándo y en qué espacio o pedido…"
        />
        <ErrorCampo id="descripcion-error">{errores.descripcion}</ErrorCampo>
      </div>

      {pedidos.length > 0 && (
        <div className="mb-3">
          <label htmlFor="pedido" className="form-label">
            Pedido a reclamar <span className="text-secondary">(opcional)</span>
          </label>
          <select {...propsCampo("pedido")} className="form-select">
            <option value="">Ninguno</option>
            {pedidos.map((pedido) => (
              <option key={pedido._id} value={pedido._id}>
                {pedido.codigo} · {pedido.total} €
              </option>
            ))}
          </select>
        </div>
      )}

      {errorServidor && (
        <div className="alert alert-danger" role="alert">
          {errorServidor}
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-end gap-2">
        {!guardando && (
          <Link className="btn btn-outline-secondary" to="/tickets">
            Cancelar
          </Link>
        )}
        <button className="btn btn-primary" type="submit" disabled={guardando}>
          {guardando ? "Enviando…" : "Abrir ticket"}
        </button>
      </div>
    </form>
  );
}
