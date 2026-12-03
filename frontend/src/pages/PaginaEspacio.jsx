import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useEspacio } from "../hooks/useEspacio.js";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, ErrorCampo, PanelError } from "../components/Avisos.jsx";
import { EtiquetaTipo } from "../components/TarjetaEspacio.jsx";
import { CIERRE, formatearEuros, hoyTexto, validarReserva } from "../services/validation.js";

// Ficha de un espacio (/espacios/:id): datos, franjas libres del día y reserva (solo CLIENTE).
export default function PaginaEspacio() {
  const { id } = useParams();
  const { espacio, cargando, error, codigoError, recargar } = useEspacio(id);

  if (cargando) return <Cargando>Cargando el espacio…</Cargando>;
  if (error)
    return (
      <>
        <PanelError
          titulo={codigoError === 404 ? "Espacio no encontrado" : undefined}
          mensaje={error}
          alReintentar={codigoError === 404 ? undefined : recargar}
        />
        <Link to="/espacios">← Volver al catálogo</Link>
      </>
    );
  if (!espacio) return null;

  return (
    <>
      <Link to="/espacios" className="d-inline-block mb-3">
        ← Volver al catálogo
      </Link>
      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <article className="card tarjeta-vortex h-100">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <h1 className="mb-0">{espacio.nombre}</h1>
                <EtiquetaTipo tipo={espacio.tipo} />
              </div>
              {espacio.descripcion && <p className="lead text-secondary">{espacio.descripcion}</p>}
              <dl className="row mb-0">
                <dt className="col-5 text-secondary fw-normal">Capacidad</dt>
                <dd className="col-7">
                  {espacio.capacidad} {espacio.capacidad === 1 ? "persona" : "personas"}
                </dd>
                <dt className="col-5 text-secondary fw-normal">Precio</dt>
                <dd className="col-7 precio-vortex">
                  {formatearEuros(espacio.precioHora)}
                  <small>/hora</small>
                </dd>
                <dt className="col-5 text-secondary fw-normal">Horario</dt>
                <dd className="col-7 mb-0">De 10:00 a 23:00, reservas de 1 a 4 horas</dd>
              </dl>
            </div>
          </article>
        </div>
        <div className="col-12 col-lg-7">
          <Reserva espacio={espacio} />
        </div>
      </div>
    </>
  );
}

// Disponibilidad del día elegido y formulario de reserva
function Reserva({ espacio }) {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const esCliente = usuario?.rol === "CLIENTE";
  const [valores, setValores] = useState({ fecha: hoyTexto(), horaInicio: "", horas: "1" });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [enviando, setEnviando] = useState(false);
  const refFormulario = useRef(null);

  // Franjas libres/ocupadas: GET /api/reservas/disponibilidad (pública)
  const disponibilidad = useDatos(
    valores.fecha ? `/reservas/disponibilidad?espacio=${espacio._id}&fecha=${valores.fecha}` : null,
  );
  const franjas = disponibilidad.datos?.franjas ?? [];
  const ahora = new Date();
  const esHoy = valores.fecha === hoyTexto(ahora);
  const yaPaso = (hora) => esHoy && hora <= ahora.getHours();

  // Datos derivados: precio total y si las horas elegidas están libres
  const inicio = Number(valores.horaInicio);
  const horas = Number(valores.horas);
  // Duración máxima: 4 h, o lo que quede hasta el cierre (a las 22:00 solo cabe 1 h)
  const maxHoras = valores.horaInicio === "" ? 4 : Math.min(4, CIERRE - inicio);
  const total = valores.horaInicio === "" ? 0 : espacio.precioHora * horas;
  const horasElegidas = valores.horaInicio === "" ? [] : Array.from({ length: horas }, (_, i) => inicio + i);
  const hayChoque = horasElegidas.some((hora) => franjas.find((f) => f.hora === hora)?.libre === false);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setValores((anterior) => ({ ...anterior, [name]: value, ...(name === "fecha" ? { horaInicio: "" } : {}) }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
    setErrorServidor("");
  }

  function elegirHora(hora) {
    // Si la duración elegida no cabe antes del cierre, se recorta (p. ej. 4 h a las 21:00 → 2 h)
    setValores((anterior) => ({
      ...anterior,
      horaInicio: String(hora),
      horas: String(Math.min(Number(anterior.horas), CIERRE - hora)),
    }));
    setErrores((anterior) => ({ ...anterior, horaInicio: "" }));
    setErrorServidor("");
  }

  async function reservar(evento) {
    evento.preventDefault();
    if (enviando) return;
    const nuevosErrores = validarReserva(valores);
    if (!nuevosErrores.horas && !nuevosErrores.horaInicio && hayChoque)
      nuevosErrores.horas = "Alguna de esas horas ya está ocupada. Elige otra franja.";
    setErrores(nuevosErrores);
    setErrorServidor("");
    if (Object.keys(nuevosErrores).length) {
      const primero = Object.keys(nuevosErrores)[0];
      // La hora se elige con botones: el foco va al primer botón de hora libre
      const campo =
        primero === "horaInicio"
          ? refFormulario.current.querySelector(".franja:not(:disabled)")
          : refFormulario.current.elements.namedItem(primero);
      campo?.focus();
      return;
    }
    setEnviando(true);
    try {
      const reserva = await api("/reservas", {
        method: "POST",
        body: { espacio: espacio._id, fecha: valores.fecha, horaInicio: inicio, horas },
      });
      navigate("/mis-reservas", {
        state: {
          mensaje: `Reserva confirmada: ${espacio.nombre}, ${reserva.fecha} de ${reserva.horaInicio}:00 a ${reserva.horaFin}:00.`,
        },
      });
    } catch (err) {
      setErrorServidor(err.message); // p. ej. "Ese espacio ya está reservado en esa franja (error 409)"
      disponibilidad.recargar();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="panel-vortex p-3 p-md-4 h-100" aria-labelledby="titulo-reserva">
      <h2 id="titulo-reserva" className="h4">
        {esCliente ? "Reservar" : "Disponibilidad"}
      </h2>
      <form ref={refFormulario} onSubmit={reservar} noValidate aria-busy={enviando}>
        <div className="mb-3">
          <label htmlFor="fecha" className="form-label">
            Día
          </label>
          <input
            id="fecha"
            name="fecha"
            type="date"
            min={hoyTexto()}
            className={`form-control ${errores.fecha ? "is-invalid" : ""}`}
            value={valores.fecha}
            onChange={cambiar}
            aria-invalid={Boolean(errores.fecha)}
            aria-describedby={errores.fecha ? "fecha-error" : undefined}
          />
          <ErrorCampo id="fecha-error">{errores.fecha}</ErrorCampo>
        </div>

        <fieldset className="mb-3">
          <legend className="form-label fs-6">
            {esCliente ? "Hora de inicio" : "Franjas del día"}{" "}
            <span className="small text-secondary">(verde = libre)</span>
          </legend>
          {disponibilidad.cargando && !franjas.length ? (
            <Cargando>Consultando disponibilidad…</Cargando>
          ) : disponibilidad.error ? (
            <PanelError mensaje={disponibilidad.error} alReintentar={disponibilidad.recargar} />
          ) : (
            <div className="rejilla-franjas" role="group" aria-label="Franjas horarias">
              {franjas.map((franja) => {
                const disponible = franja.libre && !yaPaso(franja.hora);
                const elegida = horasElegidas.includes(franja.hora);
                return (
                  <button
                    key={franja.hora}
                    type="button"
                    className={`btn btn-sm franja ${elegida ? "franja-elegida" : disponible ? "franja-libre" : "franja-ocupada"}`}
                    disabled={!esCliente || !disponible}
                    aria-pressed={esCliente ? elegida : undefined}
                    aria-label={`${franja.hora}:00, ${disponible ? "libre" : yaPaso(franja.hora) ? "ya ha pasado" : "ocupada"}`}
                    onClick={() => elegirHora(franja.hora)}
                  >
                    {franja.hora}:00
                  </button>
                );
              })}
            </div>
          )}
          <ErrorCampo id="horaInicio-error">{errores.horaInicio}</ErrorCampo>
        </fieldset>

        {esCliente ? (
          <>
            <div className="mb-3">
              <label htmlFor="horas" className="form-label">
                Duración
              </label>
              <select
                id="horas"
                name="horas"
                className={`form-select ${errores.horas ? "is-invalid" : ""}`}
                value={valores.horas}
                onChange={cambiar}
                aria-invalid={Boolean(errores.horas)}
                aria-describedby={errores.horas ? "horas-error" : undefined}
              >
                {Array.from({ length: maxHoras }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "hora" : "horas"}
                  </option>
                ))}
              </select>
              <ErrorCampo id="horas-error">{errores.horas}</ErrorCampo>
            </div>

            <p className="d-flex justify-content-between">
              <span>
                {valores.horaInicio === ""
                  ? "Elige una hora libre"
                  : `De ${inicio}:00 a ${inicio + horas}:00`}
              </span>
              <strong className="texto-verde">{formatearEuros(total)}</strong>
            </p>

            {errorServidor && (
              <div className="alert alert-danger" role="alert">
                {errorServidor}
              </div>
            )}
            <button type="submit" className="btn btn-vortex-verde w-100" disabled={enviando}>
              {enviando ? "Reservando…" : "Confirmar reserva"}
            </button>
          </>
        ) : !usuario ? (
          <Link to="/login" state={{ from: `/espacios/${espacio._id}` }} className="btn btn-primary w-100">
            Inicia sesión para reservar
          </Link>
        ) : (
          <p className="small text-secondary mb-0">Solo los clientes pueden hacer reservas.</p>
        )}
      </form>
    </section>
  );
}
