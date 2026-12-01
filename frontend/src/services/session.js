// Guarda y lee la sesión ({ token, usuario }) en localStorage.
// Solo se guardan los datos públicos del usuario, nunca la contraseña.
export const CLAVE_SESION = "vortex.sesion.v1";
const ROLES_VALIDOS = ["CLIENTE", "AGENTE", "ADMIN"];

// localStorage puede no existir o estar bloqueado (modo privado): no debe romper la app.
export function almacenNavegador() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// La API devuelve "id" en el login y "_id" en /usuarios/me: aquí se unifica.
export function datosPublicos(usuario) {
  return {
    id: usuario.id ?? usuario._id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  };
}

export function leerSesion(almacen) {
  try {
    const sesion = JSON.parse(almacen.getItem(CLAVE_SESION));
    if (
      !sesion ||
      typeof sesion.token !== "string" ||
      !sesion.usuario ||
      !ROLES_VALIDOS.includes(sesion.usuario.rol)
    )
      return null;
    return { token: sesion.token, usuario: datosPublicos(sesion.usuario) };
  } catch {
    return null; // JSON roto o almacenamiento no disponible
  }
}

// sesion = null borra la sesión (logout).
export function guardarSesion(almacen, sesion) {
  try {
    if (sesion)
      almacen.setItem(
        CLAVE_SESION,
        JSON.stringify({ token: sesion.token, usuario: datosPublicos(sesion.usuario) }),
      );
    else almacen.removeItem(CLAVE_SESION);
    return true;
  } catch {
    return false;
  }
}

// Tras el login se vuelve a la página que se quería ver, pero solo si es una ruta interna.
export function rutaRetornoSegura(ruta) {
  return typeof ruta === "string" &&
    ruta.startsWith("/") &&
    !ruta.startsWith("//") &&
    !/^\/(login|registro)/.test(ruta)
    ? ruta
    : "/";
}
