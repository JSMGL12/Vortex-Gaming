// Constantes del dominio de Vortex. Coinciden con los enum de los modelos del backend.
// La clave es el valor que guarda la API y el valor es el texto que ve el usuario.
// (En la Fase 6 se añadirán aquí las funciones de validación de los formularios.)

export const ESTADOS_TICKET = {
  abierto: "Abierto",
  en_curso: "En curso",
  pendiente_cliente: "Pendiente del cliente",
  resuelto: "Resuelto",
  cerrado: "Cerrado",
};

export const PRIORIDADES = { baja: "Baja", media: "Media", alta: "Alta" };

export const TIPOS_ESPACIO = { pc: "PC", sala: "Sala" };

export const ROLES = { CLIENTE: "Cliente", AGENTE: "Agente", ADMIN: "Administrador" };

// Tienda (enum de producto.model.js y pedido.model.js)
export const CATEGORIAS_PRODUCTO = { ropa: "Ropa", perifericos: "Periféricos", accesorios: "Accesorios" };
export const ESTADOS_PEDIDO = {
  pendiente: "Pendiente",
  listo: "Listo para recoger",
  recogido: "Recogido",
  cancelado: "Cancelado",
};

// Cambios de estado de un pedido que hace el personal: copia de SIGUIENTE en pedido.controller.js
export const SIGUIENTE_PEDIDO = {
  pendiente: ["listo", "cancelado"],
  listo: ["recogido", "cancelado"],
};

// Reservas (enum de reserva.model.js)
export const ESTADOS_RESERVA = {
  confirmada: "Confirmada",
  cancelada: "Cancelada",
  completada: "Completada",
};

// El cliente solo puede cancelar reservas confirmadas que aún no han empezado
// (misma regla que cancelarReserva del backend).
export function puedeCancelarReserva(reserva, ahora = new Date()) {
  if (reserva.estado !== "confirmada") return false;
  const hoy = hoyTexto(ahora);
  return reserva.fecha > hoy || (reserva.fecha === hoy && reserva.horaInicio > ahora.getHours());
}

// Precio en formato español: 18 → "18,00 €"
export function formatearEuros(precio) {
  return Number(precio).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
}

// Añadir un producto al pedido: mismas reglas que createPedido del backend
export function validarLineaPedido(producto, valores) {
  const errores = {};
  if (producto.tallas?.length && !producto.tallas.includes(valores.talla))
    errores.talla = "Elige una talla.";
  const cantidad = Number(valores.cantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1) errores.cantidad = "La cantidad mínima es 1.";
  else if (cantidad > producto.stock) errores.cantidad = `Solo quedan ${producto.stock} unidades.`;
  return errores;
}

// Cambios de estado que puede hacer cada rol: copia de TRANSICIONES en ticket.controller.js.
// El ADMIN puede pasar a cualquier estado. El backend vuelve a comprobarlo siempre.
export const TRANSICIONES = {
  AGENTE: {
    abierto: ["en_curso"],
    en_curso: ["pendiente_cliente", "resuelto"],
    pendiente_cliente: ["en_curso", "resuelto"],
    resuelto: ["en_curso"],
  },
  CLIENTE: {
    resuelto: ["cerrado", "en_curso"],
  },
};

// Estados a los que puede pasar un ticket según quién lo mire
export function estadosPosibles(rol, estadoActual) {
  if (rol === "ADMIN")
    return Object.keys(ESTADOS_TICKET).filter((estado) => estado !== estadoActual);
  return TRANSICIONES[rol]?.[estadoActual] ?? [];
}

// Fecha y hora en formato español: "01/12/26, 18:30"
export function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
}

// Misma expresión que usa el modelo de usuario del backend.
const PATRON_EMAIL = /^\S+@\S+\.\S+$/;

// Reglas de login y registro (las mismas que comprueba el backend).
// Devuelve un objeto { campo: "mensaje" }; vacío si todo está bien.
// El orden de los campos importa: el formulario pone el foco en el primero con error.
export function validarAcceso(valores, registro = false) {
  const errores = {};
  const password = String(valores.password ?? "");
  if (registro) {
    const nombre = String(valores.nombre ?? "").trim();
    if (nombre.length < 2 || nombre.length > 50)
      errores.nombre = "Escribe un nombre de entre 2 y 50 caracteres.";
  }
  if (!PATRON_EMAIL.test(String(valores.email ?? "").trim()))
    errores.email = "Escribe un email válido, por ejemplo nombre@correo.com.";
  if (registro) {
    if (password.length < 8)
      errores.password = "La contraseña debe tener al menos 8 caracteres.";
    if (valores.repetirPassword !== password)
      errores.repetirPassword = "Las contraseñas no coinciden.";
  } else if (!password) {
    errores.password = "Escribe tu contraseña.";
  }
  return errores;
}

// ---------------------------------------------------------------
// Todas las funciones validarX devuelven { campo: "mensaje" }.
// Si el objeto está vacío, el formulario es válido y se puede enviar.
// Las reglas son las mismas que comprueba el backend: la validación del
// navegador avisa antes, pero el backend vuelve a comprobarlo todo.
// ---------------------------------------------------------------

const texto = (valor) => String(valor ?? "").trim();

// Ticket nuevo: modelo ticket.model.js + validarTicket del backend
export function validarTicket(valores) {
  const errores = {};
  if (!valores.categoria) errores.categoria = "Elige una categoría.";
  const asunto = texto(valores.asunto);
  if (!asunto) errores.asunto = "Escribe un asunto.";
  else if (asunto.length > 120) errores.asunto = "El asunto no puede pasar de 120 caracteres.";
  if (!texto(valores.descripcion)) errores.descripcion = "Describe el problema.";
  return errores;
}

// Respuesta en un ticket: validarMensaje del backend
export function validarMensaje(valores) {
  return texto(valores.texto) ? {} : { texto: "El mensaje no puede estar vacío." };
}

// Espacio (PC o sala): modelo espacio.model.js
export function validarEspacio(valores) {
  const errores = {};
  if (!texto(valores.nombre)) errores.nombre = "Escribe el nombre del espacio.";
  if (!Object.hasOwn(TIPOS_ESPACIO, valores.tipo)) errores.tipo = "Elige PC o sala.";
  const capacidad = Number(valores.capacidad);
  if (valores.capacidad === "" || !Number.isInteger(capacidad) || capacidad < 1)
    errores.capacidad = "La capacidad debe ser un número entero de 1 o más.";
  const precio = Number(valores.precioHora);
  if (valores.precioHora === "" || Number.isNaN(precio) || precio < 0)
    errores.precioHora = "El precio debe ser un número de 0 o más.";
  return errores;
}

// Categoría de ticket: modelo categoria.model.js
export function validarCategoria(valores) {
  const errores = {};
  if (!texto(valores.nombre)) errores.nombre = "Escribe el nombre de la categoría.";
  if (!Object.hasOwn(PRIORIDADES, valores.prioridadPorDefecto))
    errores.prioridadPorDefecto = "Elige una prioridad.";
  return errores;
}

// Horario del local (igual que APERTURA y CIERRE en reserva.controller.js)
export const APERTURA = 10;
export const CIERRE = 23;

// Fecha de hoy en formato AAAA-MM-DD (la que usa el backend)
export function hoyTexto(fecha = new Date()) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// Reserva: mismas comprobaciones que createReserva del backend
export function validarReserva(valores, ahora = new Date()) {
  const errores = {};
  const hoy = hoyTexto(ahora);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valores.fecha ?? "")) errores.fecha = "Elige una fecha.";
  else if (valores.fecha < hoy) errores.fecha = "No se puede reservar en una fecha pasada.";

  const horaInicio = Number(valores.horaInicio);
  const horas = Number(valores.horas);
  if (valores.horaInicio === "" || !Number.isInteger(horaInicio))
    errores.horaInicio = "Elige la hora de inicio.";
  else if (horaInicio < APERTURA || horaInicio >= CIERRE)
    errores.horaInicio = `El horario es de ${APERTURA}:00 a ${CIERRE}:00.`;
  else if (valores.fecha === hoy && horaInicio <= ahora.getHours())
    errores.horaInicio = "Esa hora ya ha pasado. Elige una hora posterior.";

  if (!Number.isInteger(horas) || horas < 1 || horas > 4)
    errores.horas = "Puedes reservar de 1 a 4 horas.";
  else if (!errores.horaInicio && horaInicio + horas > CIERRE)
    errores.horas = `La reserva tiene que terminar como muy tarde a las ${CIERRE}:00.`;
  return errores;
}

// Editar mi perfil: la contraseña es opcional (vacía = no se cambia)
export function validarPerfil(valores) {
  const errores = {};
  const nombre = texto(valores.nombre);
  if (nombre.length < 2 || nombre.length > 50)
    errores.nombre = "Escribe un nombre de entre 2 y 50 caracteres.";
  if (!PATRON_EMAIL.test(texto(valores.email)))
    errores.email = "Escribe un email válido, por ejemplo nombre@correo.com.";
  const password = String(valores.password ?? "");
  if (password && password.length < 8)
    errores.password = "La nueva contraseña debe tener al menos 8 caracteres.";
  if (password && valores.repetirPassword !== password)
    errores.repetirPassword = "Las contraseñas no coinciden.";
  return errores;
}

// Cuenta cuántos tickets hay de cada estado.
// Devuelve lo mismo que "porEstado" de GET /api/tickets/metricas,
// así ResumenTickets funciona igual con la lista del cliente o con las métricas del admin.
export function contarPorEstado(tickets) {
  const porEstado = {};
  for (const estado of Object.keys(ESTADOS_TICKET)) {
    porEstado[estado] = tickets.filter((ticket) => ticket.estado === estado).length;
  }
  return porEstado;
}
