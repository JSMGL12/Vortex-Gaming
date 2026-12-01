import { useSearchParams } from "react-router";
import { useEspacios } from "../hooks/useEspacios.js";
import { Cargando, PanelError, SinResultados } from "../components/Avisos.jsx";
import TarjetaEspacio from "../components/TarjetaEspacio.jsx";
import { TIPOS_ESPACIO } from "../services/validation.js";

// El local tiene pocos espacios (unos 20), así que se piden todos de una vez y se
// muestran seguidos, sin páginas. El backend admite paginación (page y limit) por si
// algún día hubiera cientos.
const MAXIMO = 100;

// Catálogo público. El tipo se guarda en la URL (/espacios?tipo=sala):
// así se puede recargar, compartir y usar Atrás/Adelante.
export default function PaginaEspacios() {
  const [parametros, setParametros] = useSearchParams();
  const tipo = parametros.get("tipo") || "";

  // La consulta a la API se construye con lo que hay en la URL
  const consulta = new URLSearchParams({ limit: MAXIMO });
  if (tipo) consulta.set("tipo", tipo);
  const { espacios, total, cargando, error, recargar } = useEspacios(consulta.toString());
  // Las salas van primero. sort es estable: dentro de cada grupo se mantiene
  // el orden por precio que manda el backend. Es un dato derivado (no se guarda).
  const ordenados = [...espacios].sort((a, b) => (a.tipo === "sala" ? 0 : 1) - (b.tipo === "sala" ? 0 : 1));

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

  // Botones: Todos, PCs y Salas (salen de TIPOS_ESPACIO)
  const botonesTipo = [["", "Todos"], ...Object.entries(TIPOS_ESPACIO).map(([valor, texto]) => [valor, `${texto}s`])];

  return (
    <>
      <div className="mb-3">
        <h1>Espacios</h1>
        <p className="text-secondary mb-0">PCs individuales y salas privadas para jugar por horas.</p>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        {/* Solo hay dos tipos: se elige con un clic. aria-pressed indica cuál está activo. */}
        <div className="btn-group" role="group" aria-label="Tipo de espacio">
          {botonesTipo.map(([valor, texto]) => (
            <button
              key={valor || "todos"}
              type="button"
              className={`btn ${tipo === valor ? "btn-vortex-verde" : "btn-outline-light"}`}
              aria-pressed={tipo === valor}
              onClick={() => cambiarFiltro("tipo", valor)}
            >
              {texto}
            </button>
          ))}
        </div>
        <span className="small text-secondary" role="status">
          {cargando ? "Cargando…" : error ? "" : `${total} ${total === 1 ? "espacio" : "espacios"}`}
        </span>
      </div>

      {cargando && !espacios.length ? (
        <Cargando>Cargando espacios…</Cargando>
      ) : error ? (
        <PanelError mensaje={error} alReintentar={recargar} />
      ) : !espacios.length ? (
        <SinResultados titulo="No hay espacios de este tipo">
          <p className="mb-0">Prueba con «Todos».</p>
        </SinResultados>
      ) : (
        <div className="row g-3">
          {ordenados.map((espacio) => (
            // Sala: fila entera (ancho de 3 PCs). PC: 1 por fila en móvil, 2 en tablet, 3 en ordenador.
            <div className={espacio.tipo === "sala" ? "col-12 columna-sala" : "col-12 col-sm-6 col-lg-4"} key={espacio._id}>
              <TarjetaEspacio espacio={espacio} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
