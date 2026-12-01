import { almacenNavegador, guardarSesion, leerSesion } from "./session.js";

// Error con el código HTTP, para que las páginas sepan si fue un 403, un 404…
export class ApiError extends Error {
  constructor(mensaje, estado = 0) {
    super(mensaje);
    this.name = "ApiError";
    this.estado = estado;
  }
}

// Solo se usan si el backend no envía texto (normalmente sí lo envía).
const mensajesError = {
  400: "Los datos enviados no son válidos.",
  401: "Tu sesión ha caducado. Vuelve a iniciar sesión.",
  403: "No tienes permiso para hacer esto.",
  404: "No se ha encontrado lo que buscas.",
  409: "Ya existe un registro con esos datos.",
  500: "El servidor ha tenido un problema. Inténtalo más tarde.",
};

// AuthContext registra aquí qué hacer cuando la sesión caduca (401).
let alCerrarSesion = () => {};
export function alCaducarSesion(funcion) {
  alCerrarSesion = funcion;
}

// fetchImpl permite probar el cliente sin un servidor real (como en clase).
export function crearClienteApi(urlBase = "/api", fetchImpl = (...args) => fetch(...args)) {
  return async function api(ruta, { body, headers, ...opciones } = {}) {
    const sesion = leerSesion(almacenNavegador());
    let respuesta;
    try {
      respuesta = await fetchImpl(`${urlBase.replace(/\/$/, "")}${ruta}`, {
        ...opciones,
        headers: {
          Accept: "application/json",
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          // Si hay sesión, se envía el token en cada petición
          ...(sesion ? { Authorization: `Bearer ${sesion.token}` } : {}),
          ...headers,
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
    } catch (error) {
      if (error.name === "AbortError") throw error; // cancelada a propósito
      throw new ApiError(
        "No se puede conectar con el servidor. Comprueba que el backend está arrancado.",
      );
    }

    const texto = await respuesta.text();

    if (!respuesta.ok) {
      // 401 con sesión = token caducado o inválido: se cierra la sesión
      if (respuesta.status === 401 && sesion) {
        guardarSesion(almacenNavegador(), null);
        alCerrarSesion();
      }
      // El backend responde los errores como texto plano: res.status(403).send("...")
      const esTextoDelBackend = texto.trim() && !texto.trim().startsWith("<");
      const mensaje = esTextoDelBackend
        ? texto.trim()
        : (mensajesError[respuesta.status] ?? "El servidor ha respondido con un error.");
      throw new ApiError(`${mensaje} (error ${respuesta.status})`, respuesta.status);
    }

    if (!texto.trim()) return null;
    try {
      return JSON.parse(texto);
    } catch {
      return texto; // algunas rutas responden texto, p. ej. "Carga de espacios completa"
    }
  };
}

// VITE_API_URL es configuración pública (en producción, la URL de Render). Nunca secretos.
export const api = crearClienteApi(import.meta.env?.VITE_API_URL || "/api");
