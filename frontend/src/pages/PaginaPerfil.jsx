import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";
import { ErrorCampo } from "../components/Avisos.jsx";
import { ROLES, validarPerfil } from "../services/validation.js";

// Ver y editar mis datos (PUT /api/usuarios/me). La contraseña solo cambia si se escribe una nueva.
export default function PaginaPerfil() {
  const { usuario, actualizarUsuario } = useAuth();
  const [valores, setValores] = useState({
    nombre: usuario.nombre,
    email: usuario.email,
    password: "",
    repetirPassword: "",
  });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);
  const refFormulario = useRef(null);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setValores((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
    setMensaje("");
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (guardando) return;
    const nuevosErrores = validarPerfil(valores);
    setErrores(nuevosErrores);
    setErrorServidor("");
    if (Object.keys(nuevosErrores).length) {
      refFormulario.current.elements.namedItem(Object.keys(nuevosErrores)[0])?.focus();
      return;
    }
    setGuardando(true);
    try {
      const datos = { nombre: valores.nombre.trim(), email: valores.email.trim().toLowerCase() };
      if (valores.password) datos.password = valores.password; // vacía = no se cambia
      const actualizado = await api("/usuarios/me", { method: "PUT", body: datos });
      actualizarUsuario(actualizado); // el menú muestra el nombre nuevo
      setValores((anterior) => ({ ...anterior, password: "", repetirPassword: "" }));
      setMensaje(valores.password ? "Datos y contraseña actualizados." : "Datos actualizados.");
    } catch (err) {
      setErrorServidor(err.message); // p. ej. email repetido (error 409)
    } finally {
      setGuardando(false);
    }
  }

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

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <h1>Mi perfil</h1>
        <p className="text-secondary">
          Tu rol es <span className="badge rounded-pill etiqueta-rol">{ROLES[usuario.rol]}</span>. Solo un
          administrador puede cambiarlo.
        </p>

        {mensaje && (
          <div className="alert alert-success" role="status">
            {mensaje}
          </div>
        )}

        <form ref={refFormulario} className="panel-vortex p-3 p-md-4" onSubmit={enviar} noValidate aria-busy={guardando}>
          {Object.values(errores).some(Boolean) && (
            <p className="text-danger small" role="alert">
              Revisa los campos marcados antes de guardar.
            </p>
          )}
          <div className="mb-3">
            <label htmlFor="nombre" className="form-label">
              Nombre
            </label>
            <input {...propsCampo("nombre")} maxLength={50} autoComplete="name" />
            <ErrorCampo id="nombre-error">{errores.nombre}</ErrorCampo>
          </div>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input {...propsCampo("email")} type="email" autoComplete="email" />
            <ErrorCampo id="email-error">{errores.email}</ErrorCampo>
          </div>

          <fieldset className="border-top pt-3 mt-4">
            <legend className="fs-6 fw-semibold">Cambiar contraseña (opcional)</legend>
            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Nueva contraseña
              </label>
              <input {...propsCampo("password")} type="password" autoComplete="new-password" />
              {!errores.password && <div className="form-text">Déjala vacía para no cambiarla. Mínimo 8 caracteres.</div>}
              <ErrorCampo id="password-error">{errores.password}</ErrorCampo>
            </div>
            <div className="mb-3">
              <label htmlFor="repetirPassword" className="form-label">
                Repite la nueva contraseña
              </label>
              <input {...propsCampo("repetirPassword")} type="password" autoComplete="new-password" />
              <ErrorCampo id="repetirPassword-error">{errores.repetirPassword}</ErrorCampo>
            </div>
          </fieldset>

          {errorServidor && (
            <div className="alert alert-danger" role="alert">
              {errorServidor}
            </div>
          )}
          <button type="submit" className="btn btn-primary w-100" disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar cambios"}
          </button>
        </form>
      </div>
    </div>
  );
}
