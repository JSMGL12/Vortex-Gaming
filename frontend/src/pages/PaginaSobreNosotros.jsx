import { Link } from "react-router";
import Icono from "../components/Icono.jsx";

const datos = [
  ["pc", "15 PCs gaming", "Puestos individuales para jugar, entrenar o hacer streaming."],
  ["sala", "3 salas privadas", "Para jugar en equipo con amigos, de 3 a 6 personas."],
  ["reloj", "De 10:00 a 23:00", "Abierto todos los días. Reserva por horas, de 1 a 4 seguidas."],
];

export default function PaginaSobreNosotros() {
  return (
    <>
      <section className="row align-items-center g-4 mb-4">
        <div className="col-12 col-md-8">
          <h1>Sobre Vortex Gaming</h1>
          <p className="lead text-secondary">
            Vortex es un PC bang: un local donde alquilar ordenadores gaming y salas privadas por horas,
            comprar merchandising y periféricos, y contar con un equipo de soporte que resuelve cualquier
            incidencia.
          </p>
          <p className="text-secondary">
            Nuestro objetivo es que solo tengas que preocuparte de jugar: reserva tu sitio desde la web, llega
            y siéntate. Si algo falla, abre un ticket y lo seguimos contigo hasta que esté resuelto.
          </p>
        </div>
        <div className="col-12 col-md-4 text-center">
          <img src="/logo.png" alt="Vortex" className="img-fluid logo-portada" />
        </div>
      </section>

      <div className="row g-3 mb-4">
        {datos.map(([icono, titulo, texto]) => (
          <div className="col-12 col-md-4" key={titulo}>
            <article className="panel-vortex p-3 h-100">
              <span className="texto-verde">
                <Icono nombre={icono} tamano={28} />
              </span>
              <h2 className="h5 mt-2">{titulo}</h2>
              <p className="text-secondary mb-0">{texto}</p>
            </article>
          </div>
        ))}
      </div>

      <div className="d-flex flex-wrap gap-2">
        <Link to="/espacios" className="btn btn-primary">
          Ver espacios
        </Link>
        <Link to="/ayuda" className="btn btn-outline-light">
          Preguntas frecuentes
        </Link>
      </div>
    </>
  );
}
