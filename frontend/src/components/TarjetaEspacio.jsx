import { Link } from "react-router";
import { TIPOS_ESPACIO } from "../services/validation.js";
import Icono from "./Icono.jsx";

// Etiqueta pequeña que indica si el espacio es un PC o una sala.
export function EtiquetaTipo({ tipo }) {
  return (
    <span className={`badge rounded-pill etiqueta-tipo tipo-${tipo}`}>
      <Icono nombre={tipo} tamano={14} /> {TIPOS_ESPACIO[tipo] ?? tipo}
    </span>
  );
}

// Tarjeta de un espacio del catálogo. Recibe el objeto tal y como lo devuelve la API.
// Arriba lleva un hueco 16:9 para la foto (campo "imagen" del espacio,
// p. ej. "/espacios/pc-01.jpg", guardada en frontend/public/espacios/).
// En el catálogo la sala ocupa la fila entera (3 PCs de ancho): como su foto también es 16:9,
// sale 3 veces más alta y la tarjeta mide lo mismo que 2 filas de PCs (3×2 = 6 PCs).
export default function TarjetaEspacio({ espacio }) {
  const esSala = espacio.tipo === "sala";
  return (
    <article className={`card tarjeta-vortex tarjeta-espacio h-100 ${esSala ? "tarjeta-sala" : ""}`}>
      <div className="ratio ratio-16x9 imagen-espacio">
        {espacio.imagen ? (
          <img src={espacio.imagen} alt={`Foto de ${espacio.nombre}`} loading="lazy" />
        ) : (
          // Sin foto todavía: recuadro con el icono (decorativo, no lo lee el lector de pantalla)
          <div className="d-flex align-items-center justify-content-center sin-imagen" aria-hidden="true">
            <Icono nombre={espacio.tipo} tamano={esSala ? 96 : 56} />
          </div>
        )}
      </div>
      <div className="card-body d-flex flex-column p-4">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <h3 className="h5 card-title mb-0">{espacio.nombre}</h3>
          <EtiquetaTipo tipo={espacio.tipo} />
        </div>
        {espacio.descripcion && (
          <p className="card-text text-secondary small">{espacio.descripcion}</p>
        )}
        <ul className="list-unstyled small text-secondary mb-3">
          <li>
            Capacidad: {espacio.capacidad}{" "}
            {Number(espacio.capacidad) === 1 ? "persona" : "personas"}
          </li>
        </ul>
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <span className="precio-vortex">
            {Number(espacio.precioHora).toLocaleString("es-ES", {
              style: "currency",
              currency: "EUR",
            })}
            <small>/hora</small>
          </span>
          <Link
            to={`/espacios/${espacio._id}`}
            className="btn btn-primary btn-sm"
            aria-label={`Ver ${espacio.nombre}`}
          >
            Ver <Icono nombre="flecha" tamano={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
