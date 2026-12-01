import { Link, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useTickets } from "../hooks/useTickets.js";
import { useDatos } from "../hooks/useDatos.js";
import { Cargando, PanelError } from "../components/Avisos.jsx";
import ListaTickets from "../components/ListaTickets.jsx";
import ResumenTickets from "../components/ResumenTickets.jsx";
import Icono from "../components/Icono.jsx";
import { ESTADOS_TICKET, PRIORIDADES, contarPorEstado } from "../services/validation.js";

// Lista de tickets. El backend devuelve a cada rol solo lo que puede ver.
// Filtros en la URL: estado (todos) y, solo el ADMIN, prioridad, cliente y agente.
export default function PaginaTickets() {
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === "ADMIN";
  const [parametros, setParametros] = useSearchParams();
  const filtros = {
    estado: parametros.get("estado") || "",
    prioridad: parametros.get("prioridad") || "",
    cliente: parametros.get("cliente") || "",
    agente: parametros.get("agente") || "",
  };

  const consulta = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) if (valor) consulta.set(clave, valor);
  const { tickets, cargando, error, recargar } = useTickets(consulta.toString());

  // Listas para los desplegables del admin (si no es admin, ruta null = no se pide nada)
  const { datos: agentes } = useDatos(esAdmin ? "/usuarios?rol=AGENTE" : null);
  const { datos: clientes } = useDatos(esAdmin ? "/usuarios?rol=CLIENTE" : null);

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

  const titulo =
    usuario.rol === "CLIENTE" ? "Mis tickets" : usuario.rol === "AGENTE" ? "Tickets asignados" : "Todos los tickets";

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="mb-0">{titulo}</h1>
        {(usuario.rol === "CLIENTE" || esAdmin) && (
          <Link to="/tickets/nuevo" className="btn btn-primary">
            <Icono nombre="mas" tamano={18} /> Nuevo ticket
          </Link>
        )}
      </div>

      <form className="panel-vortex p-3 mb-3" onSubmit={(e) => e.preventDefault()} aria-label="Filtros de tickets">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md">
            <label htmlFor="filtro-estado" className="form-label small">
              Estado
            </label>
            <select
              id="filtro-estado"
              className="form-select"
              value={filtros.estado}
              onChange={(e) => cambiarFiltro("estado", e.target.value)}
            >
              <option value="">Todos</option>
              {Object.entries(ESTADOS_TICKET).map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </div>
          {esAdmin && (
            <>
              <div className="col-12 col-md">
                <label htmlFor="filtro-prioridad" className="form-label small">
                  Prioridad
                </label>
                <select
                  id="filtro-prioridad"
                  className="form-select"
                  value={filtros.prioridad}
                  onChange={(e) => cambiarFiltro("prioridad", e.target.value)}
                >
                  <option value="">Todas</option>
                  {Object.entries(PRIORIDADES).map(([valor, texto]) => (
                    <option key={valor} value={valor}>
                      {texto}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md">
                <label htmlFor="filtro-cliente" className="form-label small">
                  Cliente
                </label>
                <select
                  id="filtro-cliente"
                  className="form-select"
                  value={filtros.cliente}
                  onChange={(e) => cambiarFiltro("cliente", e.target.value)}
                >
                  <option value="">Todos</option>
                  {(clientes ?? []).map((cliente) => (
                    <option key={cliente._id} value={cliente._id}>
                      {cliente.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md">
                <label htmlFor="filtro-agente" className="form-label small">
                  Agente
                </label>
                <select
                  id="filtro-agente"
                  className="form-select"
                  value={filtros.agente}
                  onChange={(e) => cambiarFiltro("agente", e.target.value)}
                >
                  <option value="">Todos</option>
                  <option value="sin_asignar">Sin asignar</option>
                  {(agentes ?? []).map((agente) => (
                    <option key={agente._id} value={agente._id}>
                      {agente.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="col-12 col-md-auto d-flex gap-2">
            <button type="button" className="btn btn-outline-light" onClick={() => setParametros({}, { replace: true })}>
              Limpiar
            </button>
            <button type="button" className="btn btn-outline-light" onClick={recargar} disabled={cargando}>
              Actualizar
            </button>
          </div>
        </div>
      </form>

      {cargando && !tickets.length ? (
        <Cargando>Cargando tickets…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : (
        <>
          {/* Contadores derivados de la lista que se está viendo */}
          <ResumenTickets total={tickets.length} porEstado={contarPorEstado(tickets)} />
          <ListaTickets tickets={tickets} mostrarCliente={usuario.rol !== "CLIENTE"} />
        </>
      )}
    </>
  );
}
