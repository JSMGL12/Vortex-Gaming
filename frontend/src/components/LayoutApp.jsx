import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useTituloDocumento } from "../hooks/useTituloDocumento.js";
import { ROLES } from "../services/validation.js";

// Título de la pestaña según la ruta
function tituloDeRuta(ruta) {
  if (ruta === "/") return "Inicio";
  if (ruta.startsWith("/espacios")) return "Espacios";
  if (ruta.startsWith("/tienda")) return "Tienda";
  if (ruta.startsWith("/tickets")) return "Tickets";
  if (ruta.startsWith("/admin")) return "Administración";
  if (ruta.startsWith("/mis-reservas")) return "Mis reservas";
  if (ruta.startsWith("/mis-pedidos")) return "Mis pedidos";
  if (ruta.startsWith("/perfil")) return "Mi perfil";
  if (ruta.startsWith("/ayuda")) return "Ayuda";
  if (ruta.startsWith("/sobre-nosotros")) return "Sobre nosotros";
  if (ruta.startsWith("/login")) return "Iniciar sesión";
  if (ruta.startsWith("/registro")) return "Crear cuenta";
  return "Página no encontrada";
}

// Pestañas de cada rol: [ruta, texto]
const PESTANAS = {
  CLIENTE: [
    ["/mis-reservas", "Mis reservas"],
    ["/carrito", "Mi carrito"],
    ["/mis-pedidos", "Mis pedidos"],
    ["/tickets", "Mis tickets"],
    ["/perfil", "Mi perfil"],
  ],
  AGENTE: [
    ["/tickets", "Tickets asignados"],
    ["/perfil", "Mi perfil"],
  ],
  ADMIN: [
    ["/admin", "Panel"],
    ["/tickets", "Tickets"],
    ["/admin/usuarios", "Usuarios"],
    ["/admin/espacios", "Espacios"],
    ["/admin/categorias", "Categorías"],
    ["/admin/pedidos", "Pedidos"],
    ["/perfil", "Mi perfil"],
  ],
};

// Estructura común: menú arriba, la página actual en <Outlet /> y el pie abajo.
export default function LayoutApp() {
  const { usuario, aviso, logout } = useAuth();
  const { unidades } = useCarrito();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const refContenido = useRef(null);
  useTituloDocumento(`${tituloDeRuta(location.pathname)} · Vortex Gaming`);

  // Al cambiar de página: foco al contenido (lectores de pantalla) y scroll arriba
  useEffect(() => {
    refContenido.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  function cerrarSesion() {
    logout();
    navigate("/", { replace: true });
  }

  // En el móvil, al pulsar cualquier enlace del menú, este se cierra
  function cerrarMenuSiEsEnlace(evento) {
    if (evento.target.closest("a")) setMenuAbierto(false);
  }

  const rol = usuario?.rol;

  return (
    <div className="d-flex flex-column min-vh-100">
      <a className="visually-hidden-focusable salto-contenido" href="#contenido">
        Saltar al contenido
      </a>

      <header>
        <nav className="navbar navbar-expand-lg navbar-vortex" aria-label="Navegación principal">
          <div className="container">
            {/* El logo lleva al inicio (por eso no hay enlace "Inicio" en el menú) */}
            <Link to="/" className="navbar-brand d-flex align-items-center gap-2" aria-label="Vortex Gaming, ir al inicio">
              <img src="/logo.png" alt="Vortex" className="logo-navbar" />
              <span className="fw-bold">Vortex Gaming</span>
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              aria-controls="menu-principal"
              aria-expanded={menuAbierto}
              aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setMenuAbierto((abierto) => !abierto)}
            >
              <span className="navbar-toggler-icon" />
            </button>

            <div
              id="menu-principal"
              className={`collapse navbar-collapse ${menuAbierto ? "show" : ""}`}
              onClick={cerrarMenuSiEsEnlace}
            >
              <ul className="navbar-nav me-auto">
                <li className="nav-item">
                  <NavLink className="nav-link" to="/espacios">
                    Espacios
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/tienda">
                    Tienda
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/ayuda">
                    Ayuda
                  </NavLink>
                </li>
              </ul>

              <div className="d-flex flex-wrap align-items-center gap-2 py-2 py-lg-0">
                {usuario ? (
                  <>
                    <NavLink to="/perfil" className="nav-link enlace-usuario">
                      {usuario.nombre}{" "}
                      <span className="badge rounded-pill etiqueta-rol">{ROLES[rol]}</span>
                    </NavLink>
                    <button type="button" className="btn btn-outline-light btn-sm" onClick={cerrarSesion}>
                      Cerrar sesión
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn btn-outline-light btn-sm">
                      Iniciar sesión
                    </Link>
                    <Link to="/registro" className="btn btn-primary btn-sm">
                      Crear cuenta
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Pestañas de la cuenta, debajo del navbar. Cambian según el rol.
            Esto solo adapta la interfaz: quien protege de verdad los datos es el backend. */}
        {usuario && (
          <nav className="pestanas-vortex" aria-label="Mi cuenta">
            <div className="container">
              <ul className="nav nav-underline flex-nowrap overflow-auto">
                {(PESTANAS[rol] ?? []).map(([ruta, texto]) => (
                  <li className="nav-item" key={ruta}>
                    {/* end: "Panel" (/admin) no se marca al estar en /admin/usuarios */}
                    <NavLink className="nav-link text-nowrap" to={ruta} end={ruta === "/admin"}>
                      {texto}
                      {/* Contador de productos en la pestaña del carrito */}
                      {ruta === "/carrito" && unidades > 0 && (
                        <span className="badge rounded-pill contador-carrito ms-1">
                          {unidades}
                          <span className="visually-hidden"> productos</span>
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        )}
      </header>

      <main id="contenido" ref={refContenido} tabIndex={-1} className="container py-4 flex-grow-1">
        {aviso && (
          <div className="alert alert-warning" role="status">
            {aviso}
          </div>
        )}
        {/* Mensajes de éxito que llegan al navegar, p. ej. "Ticket creado" */}
        {location.state?.mensaje && (
          <div className="alert alert-success" role="status">
            {location.state.mensaje}
          </div>
        )}
        <Outlet />
      </main>

      <footer className="pie-vortex py-4 mt-auto">
        <div className="container d-flex flex-column flex-md-row justify-content-between gap-2 small">
          <span>© {new Date().getFullYear()} Vortex Gaming · Abierto de 10:00 a 23:00</span>
          <nav aria-label="Enlaces del pie" className="d-flex gap-3">
            <Link to="/ayuda">Ayuda</Link>
            <Link to="/sobre-nosotros">Sobre nosotros</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
