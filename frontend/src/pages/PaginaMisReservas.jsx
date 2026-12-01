import { useState } from "react";
import { Link } from "react-router";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, PanelError, SinResultados } from "../components/Avisos.jsx";
import { EtiquetaReserva } from "../components/EtiquetaPedido.jsx";
import { EtiquetaTipo } from "../components/TarjetaEspacio.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { formatearEuros, puedeCancelarReserva } from "../services/validation.js";

// "2026-12-05" → "sáb, 5 dic 2026"
const formatearDia = (fecha) =>
  new Date(`${fecha}T00:00:00`).toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Una reserva de la lista. alCancelar solo se pasa en las que se pueden cancelar.
function FilaReserva({ reserva, alCancelar }) {
  return (
    <li className="panel-vortex p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
      <div>
        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
          <strong>{reserva.espacio?.nombre ?? "Espacio eliminado"}</strong>
          {reserva.espacio?.tipo && <EtiquetaTipo tipo={reserva.espacio.tipo} />}
          <EtiquetaReserva estado={reserva.estado} />
        </div>
        <span className="small text-secondary">
          {formatearDia(reserva.fecha)} · {reserva.horaInicio}:00 – {reserva.horaFin}:00 ·{" "}
          {formatearEuros(reserva.precioTotal)}
        </span>
      </div>
      {alCancelar && (
        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => alCancelar(reserva)}>
          Cancelar
        </button>
      )}
    </li>
  );
}

// Reservas del cliente (el backend solo le devuelve las suyas). Puede cancelar las que no han empezado.
export default function PaginaMisReservas() {
  const { datos, cargando, error, recargar } = useDatos("/reservas");
  const reservas = datos ?? [];
  const [aCancelar, setACancelar] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [errorCancelar, setErrorCancelar] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Datos derivados: próximas (se pueden cancelar) y el resto (historial)
  const proximas = reservas.filter((reserva) => puedeCancelarReserva(reserva));
  const anteriores = reservas.filter((reserva) => !puedeCancelarReserva(reserva)).reverse();

  async function cancelar() {
    setOcupado(true);
    setErrorCancelar("");
    try {
      await api(`/reservas/${aCancelar._id}/cancelar`, { method: "PATCH" });
      setMensaje(`Reserva de ${aCancelar.espacio?.nombre} cancelada.`);
      setACancelar(null);
      recargar();
    } catch (err) {
      setErrorCancelar(err.message);
    } finally {
      setOcupado(false);
    }
  }

  function pedirCancelar(reserva) {
    setACancelar(reserva);
    setErrorCancelar("");
    setMensaje("");
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="mb-0">Mis reservas</h1>
        <Link to="/espacios" className="btn btn-primary">
          Nueva reserva
        </Link>
      </div>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}

      {cargando && !reservas.length ? (
        <Cargando>Cargando tus reservas…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : !reservas.length ? (
        <SinResultados titulo="Todavía no tienes reservas">
          <Link to="/espacios">Elige un PC o una sala</Link>
        </SinResultados>
      ) : (
        <>
          <section className="mb-4" aria-labelledby="titulo-proximas">
            <h2 id="titulo-proximas" className="h4">
              Próximas
            </h2>
            {proximas.length ? (
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {proximas.map((reserva) => (
                  <FilaReserva key={reserva._id} reserva={reserva} alCancelar={pedirCancelar} />
                ))}
              </ul>
            ) : (
              <p className="text-secondary">No tienes reservas próximas.</p>
            )}
          </section>
          {anteriores.length > 0 && (
            <section aria-labelledby="titulo-anteriores">
              <h2 id="titulo-anteriores" className="h4">
                Anteriores y canceladas
              </h2>
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {anteriores.map((reserva) => (
                  <FilaReserva key={reserva._id} reserva={reserva} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {aCancelar && (
        <ConfirmDialog
          titulo="¿Cancelar la reserva?"
          textoConfirmar="Sí, cancelar"
          ocupado={ocupado}
          error={errorCancelar}
          alCancelar={() => setACancelar(null)}
          alConfirmar={cancelar}
        >
          {aCancelar.espacio?.nombre}, {formatearDia(aCancelar.fecha)} de {aCancelar.horaInicio}:00 a{" "}
          {aCancelar.horaFin}:00. La franja quedará libre para otros clientes.
        </ConfirmDialog>
      )}
    </>
  );
}
