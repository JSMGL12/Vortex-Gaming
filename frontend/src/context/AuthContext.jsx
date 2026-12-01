import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./auth-context.js";
import { api, alCaducarSesion } from "../services/api.js";
import { servicioAuth } from "../services/auth.js";
import {
  almacenNavegador,
  datosPublicos,
  guardarSesion,
  leerSesion,
} from "../services/session.js";

// Comparte el usuario conectado con toda la aplicación.
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  // Mientras se comprueba la sesión guardada no se redirige a /login.
  // Solo hay algo que comprobar si hay una sesión guardada.
  const [comprobando, setComprobando] = useState(() => Boolean(leerSesion(almacenNavegador())));
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    // Si cualquier petición devuelve 401, api.js llama a esta función
    alCaducarSesion(() => {
      setUsuario(null);
      setAviso("Tu sesión ha caducado. Vuelve a iniciar sesión.");
    });

    const controlador = new AbortController();
    let activo = true;
    const guardada = leerSesion(almacenNavegador());
    if (!guardada) return () => controlador.abort();
    // Al recargar la página se pregunta al backend si el token sigue siendo válido
    api("/usuarios/me", { signal: controlador.signal })
      .then((datos) => {
        if (!activo) return;
        const usuarioActual = datosPublicos(datos);
        setUsuario(usuarioActual);
        guardarSesion(almacenNavegador(), { token: guardada.token, usuario: usuarioActual });
      })
      .catch((error) => {
        if (!activo || error.name === "AbortError") return;
        guardarSesion(almacenNavegador(), null);
        setAviso("No se ha podido recuperar tu sesión. Vuelve a iniciar sesión.");
      })
      .finally(() => {
        if (activo) setComprobando(false);
      });
    return () => {
      activo = false;
      controlador.abort();
    };
  }, []);

  function adoptar(sesion) {
    setUsuario(sesion.usuario);
    setAviso(
      guardarSesion(almacenNavegador(), sesion)
        ? ""
        : "El navegador no permite guardar la sesión: se cerrará al recargar la página.",
    );
    return sesion.usuario;
  }

  async function login(valores) {
    return adoptar(await servicioAuth.login(valores));
  }

  async function registrar(valores) {
    return adoptar(await servicioAuth.registrar(valores));
  }

  // Tras editar el perfil: se actualiza el usuario (el token sigue siendo el mismo)
  function actualizarUsuario(datos) {
    const usuarioActual = datosPublicos(datos);
    setUsuario(usuarioActual);
    const guardada = leerSesion(almacenNavegador());
    if (guardada) guardarSesion(almacenNavegador(), { token: guardada.token, usuario: usuarioActual });
  }

  function logout() {
    setUsuario(null);
    guardarSesion(almacenNavegador(), null);
    setAviso("");
  }

  return (
    <AuthContext.Provider
      value={{ usuario, comprobando, aviso, login, registrar, logout, actualizarUsuario }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Se deja aquí, junto al provider, como en el proyecto de clase (import desde AuthContext.jsx).
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const valor = useContext(AuthContext);
  if (!valor) throw new Error("useAuth debe usarse dentro de AuthProvider.");
  return valor;
}
