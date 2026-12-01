import { ESTADOS_TICKET } from "../services/validation.js";
import { EtiquetaEstado } from "./ListaTickets.jsx";

// Contadores de tickets. Recibe los números ya hechos:
// - en PaginaAdmin vienen de GET /api/tickets/metricas ({ total, porEstado, sinAsignar });
// - en PaginaTickets se calculan con contarPorEstado(tickets).
// Todo lo demás (porcentaje, "en curso") son DATOS DERIVADOS: se calculan, no se guardan en estado.
export default function ResumenTickets({ total, porEstado, sinAsignar }) {
  const contar = (estado) => porEstado[estado] ?? 0;
  const terminados = contar("resuelto") + contar("cerrado");
  // Si no hay tickets no se divide entre 0 (evita que salga NaN)
  const porcentaje = total ? Math.round((terminados / total) * 100) : 0;

  const tarjetas = [
    ["Total", total],
    ["Abiertos", contar("abierto")],
    ["En curso", contar("en_curso") + contar("pendiente_cliente")],
    ["Resueltos o cerrados", terminados],
  ];
  if (sinAsignar !== undefined) tarjetas.push(["Sin asignar", sinAsignar]);

  return (
    <section aria-label="Resumen de tickets" className="mb-4">
      <div className="row g-3 mb-3">
        {tarjetas.map(([texto, numero]) => (
          <div className="col-6 col-lg" key={texto}>
            <article className="panel-vortex p-3 h-100">
              <p className="small text-secondary mb-1">{texto}</p>
              <strong className="fs-2 texto-verde">{numero}</strong>
            </article>
          </div>
        ))}
      </div>

      <div className="panel-vortex p-3">
        <div className="d-flex justify-content-between small mb-1">
          <span>
            {terminados} de {total} tickets resueltos o cerrados
          </span>
          <strong>{porcentaje}%</strong>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label="Porcentaje de tickets resueltos o cerrados"
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-bar barra-vortex" style={{ width: `${porcentaje}%` }} />
        </div>
        <div className="d-flex flex-wrap gap-2 mt-3">
          {Object.keys(ESTADOS_TICKET).map((estado) => (
            <span key={estado} className="small">
              <EtiquetaEstado estado={estado} /> {contar(estado)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
