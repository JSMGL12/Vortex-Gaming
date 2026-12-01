import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { Cargando, ErrorCampo } from "../components/Avisos.jsx";
import { validarAcceso } from "../services/validation.js";
import { rutaRetornoSegura } from "../services/session.js";

// Usuarios de prueba que carga el backend (GET /api/usuarios/carga-inicial)
const usuariosPrueba = [
  { texto: "Cliente (Rocío)", email: "rocio@vortex.pe", password: "de canela" },
  { texto: "Agente (Agus)", email: "agus@vortex.pe", password: "chocolate" },
  { texto: "Admin (Chelo)", email: "chelo@vortex.pe", password: "chocolate" },
];

// La misma página sirve para /login (modo="login") y /registro (modo="registro").
export default function PaginaAcceso({ modo }) {
  const registro = modo === "registro";
  const { usuario, comprobando, login, registrar } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [valores, setValores] = useState({ nombre: "", email: "", password: "", repetirPassword: "" });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [enviando, setEnviando] = useState(false);
  const refFormulario = useRef(null);
  const volverA = rutaRetornoSegura(location.state?.from);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setValores((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" })); // al escribir se quita su error
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    const nuevosErrores = validarAcceso(valores, registro);
    setErrores(nuevosErrores);
    setErrorServidor("");
    if (Object.keys(nuevosErrores).length) {
      // Foco en el primer campo con error
      refFormulario.current.elements.namedItem(Object.keys(nuevosErrores)[0])?.focus();
      return;
    }
    setEnviando(true);
    try {
      if (registro) {
        await registrar(valores);
        navigate("/", { replace: true, state: { mensaje: "Cuenta creada. Ya puedes reservar, comprar y abrir tickets." } });
      } else {
        await login(valores);
        navigate(volverA, { replace: true });
      }
    } catch (error) {
      setErrorServidor(error.message); // p. ej. "Email o contraseña incorrectos (error 401)"
    } finally {
      setEnviando(false);
    }
  }

  // Propiedades de accesibilidad comunes de cada campo
  function propsCampo(nombre) {
    return {
      id: nombre,
      name: nombre,
      value: valores[nombre],
      onChange: cambiar,
      className: `form-control ${errores[nombre] ? "is-invalid" : ""}`,
      "aria-invalid": Boolean(errores[nombre]),
      "aria-describedby": errores[nombre] ? `${nombre}-error` : undefined,
    };
  }

  if (comprobando) return <Cargando>Comprobando tu sesión…</Cargando>;
  if (usuario) return <Navigate to={volverA} replace />;

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-5">
        <section className="panel-vortex borde-superior-morado p-4">
          <h1 className="h3">{registro ? "Crear cuenta" : "Iniciar sesión"}</h1>
          <p className="text-secondary">
            {registro
              ? "Tu cuenta se crea como Cliente: podrás reservar, comprar y abrir tickets."
              : "Entra con tu email y tu contraseña."}
          </p>

          {!registro && (
            <div className="mb-3">
              <p className="small text-secondary mb-1">Usuarios de prueba:</p>
              <div className="d-flex flex-wrap gap-2">
                {usuariosPrueba.map((prueba) => (
                  <button
                    key={prueba.email}
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    disabled={enviando}
                    onClick={() => {
                      setValores((anterior) => ({ ...anterior, email: prueba.email, password: prueba.password }));
                      setErrores({});
                    }}
                  >
                    {prueba.texto}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form ref={refFormulario} onSubmit={enviar} noValidate aria-busy={enviando}>
            {Object.values(errores).some(Boolean) && (
              <p className="text-danger small" role="alert">
                Revisa los campos marcados antes de continuar.
              </p>
            )}

            {registro && (
              <div className="mb-3">
                <label htmlFor="nombre" className="form-label">
                  Nombre
                </label>
                <input {...propsCampo("nombre")} maxLength={50} autoComplete="name" />
                <ErrorCampo id="nombre-error">{errores.nombre}</ErrorCampo>
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input {...propsCampo("email")} type="email" autoComplete="email" />
              <ErrorCampo id="email-error">{errores.email}</ErrorCampo>
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Contraseña
              </label>
              <input
                {...propsCampo("password")}
                type="password"
                autoComplete={registro ? "new-password" : "current-password"}
              />
              {registro && !errores.password && (
                <div className="form-text">Mínimo 8 caracteres.</div>
              )}
              <ErrorCampo id="password-error">{errores.password}</ErrorCampo>
            </div>

            {registro && (
              <div className="mb-3">
                <label htmlFor="repetirPassword" className="form-label">
                  Repite la contraseña
                </label>
                <input {...propsCampo("repetirPassword")} type="password" autoComplete="new-password" />
                <ErrorCampo id="repetirPassword-error">{errores.repetirPassword}</ErrorCampo>
              </div>
            )}

            {errorServidor && (
              <div className="alert alert-danger" role="alert">
                {errorServidor}
              </div>
            )}

            <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
              {enviando ? "Conectando…" : registro ? "Crear cuenta" : "Entrar"}
            </button>
          </form>

          <p className="small text-center mt-3 mb-0">
            {registro ? "¿Ya tienes cuenta?" : "¿Todavía no tienes cuenta?"}{" "}
            <Link to={registro ? "/login" : "/registro"} state={{ from: volverA }}>
              {registro ? "Inicia sesión" : "Créala gratis"}
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
