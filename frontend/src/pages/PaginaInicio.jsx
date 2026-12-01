import { Link } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useEspacios } from "../hooks/useEspacios.js";
import { Cargando, PanelError } from "../components/Avisos.jsx";
import TarjetaEspacio from "../components/TarjetaEspacio.jsx";
import Icono from "../components/Icono.jsx";

const servicios = [
  {
    icono: "reloj",
    titulo: "Reserva por horas",
    texto: "Elige PC o sala, mira las franjas libres del día y reserva de 1 a 4 horas, de 10:00 a 23:00.",
  },
  {
    icono: "tienda",
    titulo: "Tienda Vortex",
    texto: "Ropa, periféricos y accesorios. Haz tu pedido online y recógelo en el local.",
  },
];

export default function PaginaInicio() {
  const { usuario } = useAuth();
  // Destacados: los 3 espacios más caros (las salas grandes), sacados de la API
  const { espacios, cargando, error, recargar } = useEspacios("ord=desc&limit=3");
  return (
    <>
      <section className="portada-vortex row align-items-center g-4 py-4">
        <div className="col-12 col-md-7">
          <p className="text-uppercase small fw-semibold texto-verde mb-2">
            PC bang · Gaming · Comunidad
          </p>
          <h1 className="display-5 fw-bold">
            Entra en el <span className="texto-morado">Vortex</span>
          </h1>
          <p className="lead text-secondary">
            Alquila PCs gaming y salas privadas por horas, compra en nuestra
            tienda y resuelve cualquier incidencia con nuestro equipo de soporte.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/espacios" className="btn btn-primary btn-lg">
              Ver espacios
            </Link>
            {usuario ? (
              <Link to="/tickets" className="btn btn-outline-light btn-lg">
                Mis tickets
              </Link>
            ) : (
              <Link to="/registro" className="btn btn-outline-light btn-lg">
                Crear cuenta
              </Link>
            )}
          </div>
        </div>
        <div className="col-12 col-md-5 text-center">
          <img src="/logo.png" alt="Vortex" className="logo-portada img-fluid" />
        </div>
      </section>

      <section className="py-4" aria-labelledby="titulo-servicios">
        <h2 id="titulo-servicios" className="h3 mb-3">
          Qué puedes hacer
        </h2>
        <div className="row g-3">
          {servicios.map((servicio) => (
            <div className="col-12 col-md-6" key={servicio.titulo}>
              <article className="panel-vortex h-100 p-3">
                <span className="texto-verde">
                  <Icono nombre={servicio.icono} tamano={28} />
                </span>
                <h3 className="h5 mt-2">{servicio.titulo}</h3>
                <p className="text-secondary mb-0">{servicio.texto}</p>
              </article>
            </div>
          ))}
        </div>
      </section>

      <section className="py-4" aria-labelledby="titulo-destacados">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 id="titulo-destacados" className="h3 mb-0">
            Espacios destacados
          </h2>
          <Link to="/espacios">Ver todos</Link>
        </div>
        {cargando ? (
          <Cargando>Cargando espacios…</Cargando>
        ) : error ? (
          <PanelError mensaje={error} alReintentar={recargar} />
        ) : (
          <div className="row g-3">
            {espacios.map((espacio) => (
              <div className="col-12 col-sm-6 col-lg-4" key={espacio._id}>
                <TarjetaEspacio espacio={espacio} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
        