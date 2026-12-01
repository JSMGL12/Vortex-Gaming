import { useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useTicket } from "../hooks/useTicket.js";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, ErrorCampo, PanelError } from "../components/Avisos.jsx";
import { EtiquetaEstado, EtiquetaPrioridad } from "../components/ListaTickets.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import {
  ESTADOS_TICKET,
  PRIORIDADES,
  ROLES,
  estadosPosibles,
  formatearFecha,
  validarMensaje,
} from "../services/validation.js";

// Texto de cada botón de estado, según quién lo pulse
const TEXTO_ACCION = {
  en_curso: "Pasar a en curso",
  pendiente_cliente: "Esperar respuesta del cliente",
  resuelto: "Marcar como resuelto",
  cerrado: "Cerrar ticket",
  abierto: "Volver a abierto",
};
const TEXTO_ACCION_CLIENTE = {
  cerrado: "Está resuelto: cerrar ticket",
  en_curso: "No está resuelto: reabrir",
};

// Detalle de un ticket: datos, conversación, historial y acciones según el rol.
// Si el ticket no es tuyo, el backend responde 403 y se muestra su mensaje.
export default function PaginaTicket() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const { ticket, cargando, error, codigoError, recargar } = useTicket(id);
  const esAdmin = usuario.rol === "ADMIN";
  const esCliente = usuario.rol === "CLIENTE";
  const { datos: agentes } = useDatos(esAdmin ? "/usuarios?rol=AGENTE" : null);

  const [ocupado, setOcupado] = useState(""); // qué acción se está enviando
  const [errorAccion, setErrorAccion] = useState("");
  const [confirmarCierre, setConfirmarCierre] = useState(false);
  const [agenteElegido, setAgenteElegido] = useState("");

  // Ejecuta una petición de cambio y, si va bien, vuelve a pedir el ticket
  async function ejecutar(nombre, peticion) {
    setOcupado(nombre);
    setErrorAccion("");
    try {
      await peticion();
      recargar();
      return true;
    } catch (error) {
      setErrorAccion(error.message);
      return false;
    } finally {
      setOcupado("");
    }
  }

  const cambiarEstado = (estado) =>
    ejecutar("estado", () => api(`/tickets/${id}/estado`, { method: "PATCH", body: { estado } }));
  const cambiarPrioridad = (prioridad) =>
    ejecutar("prioridad", () => api(`/tickets/${id}/prioridad`, { method: "PATCH", body: { prioridad } }));
  const asignar = (agente) =>
    ejecutar("asignar", () => api(`/tickets/${id}/asignar`, { method: "PATCH", body: { agente } }));

  if (cargando && !ticket) return <Cargando>Cargando el ticket…</Cargando>;
  if (error)
    return (
      <>
        <PanelError
          titulo={codigoError === 403 ? "Acceso denegado" : codigoError === 404 ? "Ticket no encontrado" : undefined}
          mensaje={error}
          alReintentar={codigoError === 403 || codigoError === 404 ? undefined : recargar}
        />
        <Link to="/tickets">← Volver a tickets</Link>
      </>
    );
  if (!ticket) return null;

  const cerrado = ticket.estado === "cerrado";
  const siguientes = estadosPosibles(usuario.rol, ticket.estado);
  // Historial de más antiguo a más reciente (orden cronológico)
  const historial = [...ticket.historial].sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  function pulsarEstado(estado) {
    // Cerrar es definitivo para el cliente: se pide confirmación
    if (estado === "cerrado") setConfirmarCierre(true);
    else cambiarEstado(estado);
  }

  return (
    <>
      <Link to="/tickets" className="d-inline-block mb-3">
        ← Volver a tickets
      </Link>

      <header className="mb-3">
        <p className="small text-secondary mb-1">
          {ticket.codigo} · {ticket.categoria?.nombre}
        </p>
        <h1 className="h2">{ticket.asunto}</h1>
        <div className="d-flex flex-wrap gap-3 align-items-center">
          <EtiquetaEstado estado={ticket.estado} />
          <EtiquetaPrioridad prioridad={ticket.prioridad} />
          {cargando && <span className="small text-secondary">Actualizando…</span>}
        </div>
      </header>

      {errorAccion && (
        <div className="alert alert-danger" role="alert">
          {errorAccion}
        </div>
      )}

      <div className="row g-3">
        {/* Columna principal: descripción y conversación */}
        <div className="col-12 col-lg-8">
          <section className="panel-vortex p-3 mb-3" aria-labelledby="titulo-descripcion">
            <h2 id="titulo-descripcion" className="h6 text-secondary">
              Descripción
            </h2>
            <p className="mb-0 texto-multilinea">{ticket.descripcion}</p>
          </section>

          <section className="panel-vortex p-3 mb-3" aria-labelledby="titulo-conversacion">
            <h2 id="titulo-conversacion" className="h5">
              Conversación
            </h2>
            {ticket.mensajes.length === 0 ? (
              <p className="text-secondary mb-0">Todavía no hay mensajes.</p>
            ) : (
              <ol className="list-unstyled d-flex flex-column gap-2 mb-0">
                {ticket.mensajes.map((mensaje) => (
                  <li
                    key={mensaje._id}
                    className={`mensaje-vortex ${mensaje.autor?.rol === "CLIENTE" ? "" : "mensaje-staff"}`}
                  >
                    <div className="d-flex flex-wrap justify-content-between gap-2 small mb-1">
                      <strong>
                        {mensaje.autor?.nombre ?? "Usuario"}{" "}
                        <span className="text-secondary fw-normal">({ROLES[mensaje.autor?.rol] ?? "—"})</span>
                      </strong>
                      <time className="text-secondary" dateTime={mensaje.fecha}>
                        {formatearFecha(mensaje.fecha)}
                      </time>
                    </div>
                    <p className="mb-0 texto-multilinea">{mensaje.texto}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {cerrado ? (
            <p className="text-secondary">Este ticket está cerrado: ya no se pueden enviar mensajes.</p>
          ) : (
            <FormularioMensaje idTicket={id} alEnviar={recargar} />
          )}
        </div>

        {/* Columna lateral: datos, acciones e historial */}
        <div className="col-12 col-lg-4">
          <section className="panel-vortex p-3 mb-3" aria-labelledby="titulo-datos">
            <h2 id="titulo-datos" className="h5">
              Datos
            </h2>
            <dl className="mb-0 small">
              <dt className="text-secondary fw-normal">Cliente</dt>
              <dd>
                {ticket.cliente?.nombre} <span className="text-secondary">({ticket.cliente?.email})</span>
              </dd>
              <dt className="text-secondary fw-normal">Agente</dt>
              <dd>{ticket.agente?.nombre ?? <span className="fst-italic text-secondary">Sin asignar</span>}</dd>
              <dt className="text-secondary fw-normal">Creado</dt>
              <dd>{formatearFecha(ticket.createdAt)}</dd>
              <dt className="text-secondary fw-normal">Última actualización</dt>
              <dd>{formatearFecha(ticket.updatedAt)}</dd>
              {ticket.pedido && (
                <>
                  <dt className="text-secondary fw-normal">Pedido reclamado</dt>
                  <dd className="mb-0">
                    {ticket.pedido.codigo} · {ticket.pedido.total} € ({ticket.pedido.estado})
                  </dd>
                </>
              )}
            </dl>
          </section>

          {(siguientes.length > 0 || !esCliente) && (
            <section className="panel-vortex p-3 mb-3" aria-labelledby="titulo-acciones">
              <h2 id="titulo-acciones" className="h5">
                Acciones
              </h2>

              {siguientes.length > 0 && (
                <div className="mb-3">
                  <p className="small text-secondary mb-2">
                    {esCliente ? "El equipo ha marcado tu ticket como resuelto. ¿Lo está?" : "Cambiar estado:"}
                  </p>
                  <div className="d-flex flex-column gap-2">
                    {siguientes.map((estado) => (
                      <button
                        key={estado}
                        type="button"
                        className={`btn btn-sm ${estado === "cerrado" || estado === "resuelto" ? "btn-vortex-verde" : "btn-outline-light"}`}
                        disabled={Boolean(ocupado)}
                        onClick={() => pulsarEstado(estado)}
                      >
                        {(esCliente ? TEXTO_ACCION_CLIENTE[estado] : null) ?? TEXTO_ACCION[estado]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Prioridad: solo AGENTE o ADMIN (el backend lo comprueba con permitirRoles) */}
              {!esCliente && (
                <div className="mb-3">
                  <label htmlFor="cambiar-prioridad" className="form-label small text-secondary">
                    Prioridad
                  </label>
                  <select
                    id="cambiar-prioridad"
                    className="form-select form-select-sm"
                    value={ticket.prioridad}
                    disabled={Boolean(ocupado)}
                    onChange={(e) => cambiarPrioridad(e.target.value)}
                  >
                    {Object.entries(PRIORIDADES).map(([valor, texto]) => (
                      <option key={valor} value={valor}>
                        {texto}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Asignar agente: solo ADMIN */}
              {esAdmin && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (agenteElegido) asignar(agenteElegido).then((ok) => ok && setAgenteElegido(""));
                  }}
                >
                  <label htmlFor="asignar-agente" className="form-label small text-secondary">
                    {ticket.agente ? "Reasignar a otro agente" : "Asignar a un agente"}
                  </label>
                  <div className="d-flex gap-2">
                    <select
                      id="asignar-agente"
                      className="form-select form-select-sm"
                      value={agenteElegido}
                      disabled={cerrado || Boolean(ocupado)}
                      onChange={(e) => setAgenteElegido(e.target.value)}
                    >
                      <option value="">Elige un agente…</option>
                      {(agentes ?? []).map((agente) => (
                        <option key={agente._id} value={agente._id}>
                          {agente.nombre}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={!agenteElegido || cerrado || Boolean(ocupado)}
                    >
                      Asignar
                    </button>
                  </div>
                  {cerrado && <p className="small text-secondary mt-1 mb-0">Un ticket cerrado no se puede asignar.</p>}
                </form>
              )}
            </section>
          )}

          <section className="panel-vortex p-3" aria-labelledby="titulo-historial">
            <h2 id="titulo-historial" className="h5">
              Historial
            </h2>
            <ol className="historial-vortex list-unstyled mb-0 small">
              {historial.map((cambio, indice) => (
                <li key={indice}>
                  <time className="text-secondary d-block" dateTime={cambio.fecha}>
                    {formatearFecha(cambio.fecha)}
                  </time>
                  {cambio.de ? (
                    <>
                      {ESTADOS_TICKET[cambio.de]} → <strong>{ESTADOS_TICKET[cambio.a]}</strong>
                    </>
                  ) : (
                    <strong>Ticket abierto</strong>
                  )}
                  <span className="text-secondary"> · {cambio.usuario?.nombre ?? "—"}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {confirmarCierre && (
        <ConfirmDialog
          titulo="¿Cerrar el ticket?"
          textoConfirmar="Sí, cerrar"
          variante="primary"
          ocupado={ocupado === "estado"}
          error={errorAccion}
          alCancelar={() => setConfirmarCierre(false)}
          alConfirmar={async () => {
            if (await cambiarEstado("cerrado")) setConfirmarCierre(false);
          }}
        >
          Un ticket cerrado ya no admite mensajes. {esCliente && "Si vuelves a tener el problema, abre uno nuevo."}
        </ConfirmDialog>
      )}
    </>
  );
}

// Formulario para responder en el ticket
function FormularioMensaje({ idTicket, alEnviar }) {
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const refTexto = useRef(null);

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    const errores = validarMensaje({ texto });
    if (errores.texto) {
      setError(errores.texto);
      refTexto.current.focus();
      return;
    }
    setEnviando(true);
    setError("");
    try {
      await api(`/tickets/${idTicket}/mensajes`, { method: "POST", body: { texto: texto.trim() } });
      setTexto("");
      alEnviar();
    } catch (err) {
      setError(err.message); // el texto escrito se conserva
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="panel-vortex p-3" onSubmit={enviar} noValidate aria-busy={enviando}>
      <label htmlFor="nuevo-mensaje" className="form-label">
        Responder
      </label>
      <textarea
        ref={refTexto}
        id="nuevo-mensaje"
        className={`form-control ${error ? "is-invalid" : ""}`}
        rows={3}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setError("");
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "nuevo-mensaje-error" : undefined}
        placeholder="Escribe tu mensaje…"
      />
      <ErrorCampo id="nuevo-mensaje-error">{error}</ErrorCampo>
      <div className="d-flex justify-content-end mt-2">
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Enviando…" : "Enviar mensaje"}
        </button>
      </div>
    </form>
  );
}
