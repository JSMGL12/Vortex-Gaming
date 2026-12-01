import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLES } from "../services/validation.js";
import { Cargando } from "./Avisos.jsx";

// Protege un grupo de rutas en la interfaz.
// - Sin sesión: lleva a /login y recuerda a dónde querías ir.
// - roles (opcional): por ejemplo ["ADMIN"]. Si tu rol no está, muestra un aviso.
// OJO: esto solo adapta la interfaz. Quien protege los datos de verdad es el backend.
export default function RequireAuth({ roles }) {
  const { usuario, comprobando } = useAuth();
  const location = useLocation();

  if (comprobando) return <Cargando>Comprobando tu sesión…</Cargando>;

  if (!usuario)
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;

  if (roles && !roles.includes(usuario.rol))
    return (
      <div className="alert alert-danger" role="alert">
        <h1 className="h4">Acceso denegado</h1>
        <p className="mb-2">
          Esta página es solo para: {roles.map((rol) => ROLES[rol]).join(", ")}. Has entrado como{" "}
          {ROLES[usuario.rol]}.
        </p>
        <Link to="/" className="btn btn-outline-danger btn-sm">
          Volver al inicio
        </Link>
      </div>
    );

  return <Outlet />;
}
