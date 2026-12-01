import { Link } from "react-router";

export default function PaginaNoEncontrada() {
  return (
    <section className="panel-vortex text-center py-5 px-3">
      <p className="display-3 fw-bold texto-verde mb-0">404</p>
      <h1 className="h3">Esta página no existe</h1>
      <p className="text-secondary">La dirección no coincide con ninguna página de Vortex.</p>
      <Link className="btn btn-primary" to="/">
        Volver al inicio
      </Link>
    </section>
  );
}
