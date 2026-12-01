import { api } from "./api.js";
import { validarAcceso } from "./validation.js";
import { datosPublicos } from "./session.js";

// Login y registro reales contra el backend (JWT).
export function crearServicioAuth(cliente = api) {
  async function login(valores) {
    const errores = validarAcceso(valores);
    if (Object.keys(errores).length) throw new Error(Object.values(errores)[0]);
    const respuesta = await cliente("/usuarios/login", {
      method: "POST",
      body: { email: valores.email.trim().toLowerCase(), password: valores.password },
    });
    // respuesta = { mensaje, token, usuario: { id, nombre, email, rol } }
    return { token: respuesta.token, usuario: datosPublicos(respuesta.usuario) };
  }

  async function registrar(valores) {
    const errores = validarAcceso(valores, true);
    if (Object.keys(errores).length) throw new Error(Object.values(errores)[0]);
    // El backend crea SIEMPRE un CLIENTE, aunque alguien intente enviar otro rol
    await cliente("/usuarios/signup", {
      method: "POST",
      body: {
        nombre: valores.nombre.trim(),
        email: valores.email.trim().toLowerCase(),
        password: valores.password,
      },
    });
    // El registro no devuelve token: se inicia sesión a continuación
    return login(valores);
  }

  return { login, registrar };
}

export const servicioAuth = crearServicioAuth();
