import { Link } from "react-router";
import { ESTADOS_TICKET, PRIORIDADES } from "../services/validation.js";
import { SinResultados } from "./Avisos.jsx";
import Icono from "./Icono.jsx";

// Etiqueta de color según el estado del ticket (los colores están en styles.css).
export function EtiquetaEstado({ estado }) {
  return (
    <span className={`badge rounded-pill etiqueta-estado estado-${estado}`}>
      <span className="punto-estado" aria-hidden="true" />
      {ESTADOS_TICKET[estado] ?? estado}
    </span>
  );
}

// Prioridad con una flecha: ↑ alta, → media, ↓ baja.
export function EtiquetaPrioridad({ prioridad }) {
  return (
    <span className={`etiqueta-prioridad prioridad-${prioridad}`}>
      <span aria-hidden="true">
        {prioridad === "alta" ? "↑" : prioridad === "baja" ? "↓" : "→"}
      </span>{" "}
      {PRIORIDADES[prioridad] ?? prioridad}
    </span>
  );
}

// Tabla de tickets. El padre decide qué tickets pasar; este componente no los modifica.
// mostrarCliente: el AGENTE y el ADMIN ven la columna Cliente; el CLIENTE no la necesita.
export default function ListaTickets({ tickets, mostrarCliente = false }) {
  if (!tickets.length) {
    return (
      <SinResultados titulo="No hay tickets">
        <p className="mb-0">Prueba con otros filtros o abre un ticket nuevo.</p>
      </SinResultados>
    );
  }
  return (
    <div
      className="table-responsive panel-vortex"
      tabIndex={0}
      role="region"
      aria-label="Listado de tickets; desplaza horizontalmente para ver todas las columnas"
    >
      <table className="table table-hover align-middle mb-0">
        <caption className="visually-hidden">Tickets de soporte</caption>
        <thead>
          <tr>
            <th scope="col">Ticket</th>
            <th scope="col">Estado</th>
            <th scope="col">Prioridad</th>
            {mostrarCliente && <th scope="col">Cliente</th>}
            <th scope="col">Agente</th>
            <th scope="col">Actualizado</th>
            <th scope="col">
              <span className="visually-hidden">Abrir detalle</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket._id}>
              <td>
                <Link className="fw-semibold" to={`/tickets/${ticket._id}`}>
                  {ticket.asunto}
                </Link>
                <div className="small text-secondary">
                  {ticket.codigo} · {ticket.categoria?.nombre ?? "Sin categoría"}
                </div>
              </td>
              <td>
                <EtiquetaEstado estado={ticket.estado} />
              </td>
              <td>
                <EtiquetaPrioridad prioridad={ticket.prioridad} />
              </td>
              {mostrarCliente && <td>{ticket.cliente?.nombre ?? "—"}</td>}
              <td>
                {ticket.agente?.nombre ?? (
                  <span className="text-secondary fst-italic">Sin asignar</span>
                )}
              </td>
              <td className="small text-secondary text-nowrap">
                {new Date(ticket.updatedAt).toLocaleDateString("es-ES")}
              </td>
              <td>
                <Link
                  to={`/tickets/${ticket._id}`}
                  className="btn btn-outline-secondary btn-sm"
                  aria-label={`Ver ticket ${ticket.asunto}`}
                >
                  <Icono nombre="flecha" tamano={16} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
