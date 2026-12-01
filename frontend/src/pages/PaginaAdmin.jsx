import { Link } from "react-router";
import { useDatos } from "../hooks/useDatos.js";
import { useTickets } from "../hooks/useTickets.js";
import { Cargando, PanelError } from "../components/Avisos.jsx";
import ResumenTickets from "../components/ResumenTickets.jsx";
import ListaTickets from "../components/ListaTickets.jsx";

// Panel del administrador. Los datos salen de GET /api/tickets/metricas, que es solo para ADMIN:
// si entra otro rol escribiendo /admin en la URL, el BACKEND responde 403 y se muestra su mensaje.
export default function PaginaAdmin() {
  const metricas = useDatos("/tickets/metricas");
  // Tickets que nadie atiende todavía (los cerrados no cuentan)
  const pendientes = useTickets(metricas.error ? "" : "agente=sin_asignar");

  if (metricas.cargando && !metricas.datos) return <Cargando>Cargando el panel…</Cargando>;
  if (metricas.error)
    return (
      <PanelError
        titulo={metricas.codigoError === 403 ? "Acceso denegado" : undefined}
        mensaje={metricas.error}
        alReintentar={metricas.codigoError === 403 ? undefined : metricas.recargar}
      />
    );

  const sinAsignar = pendientes.tickets.filter((ticket) => ticket.estado !== "cerrado");

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="mb-0">Panel de administración</h1>
        <button
          type="button"
          className="btn btn-outline-light"
          onClick={() => {
            metricas.recargar();
            pendientes.recargar();
          }}
        >
          Actualizar
        </button>
      </div>

      <ResumenTickets
        total={metricas.datos.total}
        porEstado={metricas.datos.porEstado}
        sinAsignar={metricas.datos.sinAsignar}
      />

      <section aria-labelledby="titulo-pendientes">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <h2 id="titulo-pendientes" className="h4 mb-0">
            Tickets sin asignar
          </h2>
          <Link to="/tickets?agente=sin_asignar">Ver con filtros</Link>
        </div>
        {pendientes.cargando && !pendientes.tickets.length ? (
          <Cargando>Cargando tickets…</Cargando>
        ) : pendientes.error ? (
          <PanelError mensaje={pendientes.error} alReintentar={pendientes.recargar} />
        ) : (
          <ListaTickets tickets={sinAsignar} mostrarCliente />
        )}
      </section>
    </>
  );
}
