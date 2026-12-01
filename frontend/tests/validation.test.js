import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validarAcceso,
  validarTicket,
  validarEspacio,
  validarReserva,
  validarPerfil,
  validarMensaje,
  validarLineaPedido,
  estadosPosibles,
  puedeCancelarReserva,
  contarPorEstado,
} from "../src/services/validation.js";

// "Ahora" fijo para que las pruebas de fechas den siempre lo mismo: 1 dic 2026, 12:30
const AHORA = new Date(2026, 11, 1, 12, 30);

test("registro: exige nombre, email válido, contraseña de 8 y que coincidan", () => {
  const errores = validarAcceso({ nombre: "A", email: "malo", password: "1234567", repetirPassword: "x" }, true);
  assert.deepEqual(Object.keys(errores), ["nombre", "email", "password", "repetirPassword"]);
  assert.deepEqual(
    validarAcceso({ nombre: "Ana", email: "ana@correo.com", password: "secreta123", repetirPassword: "secreta123" }, true),
    {},
  );
});

test("login: solo pide email válido y contraseña (no comprueba la longitud)", () => {
  assert.deepEqual(validarAcceso({ email: "rocio@vortex.pe", password: "x" }), {});
  assert.ok(validarAcceso({ email: "rocio@vortex.pe", password: "" }).password);
});

test("ticket: campos obligatorios, recorta espacios y limita el asunto a 120", () => {
  assert.deepEqual(Object.keys(validarTicket({ categoria: "", asunto: "   ", descripcion: " " })), [
    "categoria",
    "asunto",
    "descripcion",
  ]);
  assert.ok(validarTicket({ categoria: "c", asunto: "a".repeat(121), descripcion: "d" }).asunto);
  assert.deepEqual(validarTicket({ categoria: "c", asunto: "a".repeat(120), descripcion: "d" }), {});
});

test("mensaje: no se puede enviar vacío ni solo con espacios", () => {
  assert.ok(validarMensaje({ texto: "   " }).texto);
  assert.deepEqual(validarMensaje({ texto: "Hola" }), {});
});

test("espacio: tipo pc/sala, capacidad entera >= 1 y precio >= 0", () => {
  const errores = validarEspacio({ nombre: "", tipo: "moto", capacidad: "1.5", precioHora: "-1" });
  assert.deepEqual(Object.keys(errores), ["nombre", "tipo", "capacidad", "precioHora"]);
  assert.deepEqual(validarEspacio({ nombre: "Sala", tipo: "sala", capacidad: "4", precioHora: "0" }), {});
});

test("reserva: no en el pasado, horario 10-23 y de 1 a 4 horas", () => {
  assert.ok(validarReserva({ fecha: "2026-11-30", horaInicio: "12", horas: "1" }, AHORA).fecha);
  assert.ok(validarReserva({ fecha: "2026-12-01", horaInicio: "12", horas: "1" }, AHORA).horaInicio);
  assert.ok(validarReserva({ fecha: "2026-12-02", horaInicio: "9", horas: "1" }, AHORA).horaInicio);
  assert.ok(validarReserva({ fecha: "2026-12-02", horaInicio: "22", horas: "2" }, AHORA).horas);
  assert.ok(validarReserva({ fecha: "2026-12-02", horaInicio: "12", horas: "5" }, AHORA).horas);
  assert.deepEqual(validarReserva({ fecha: "2026-12-01", horaInicio: "13", horas: "4" }, AHORA), {});
});

test("perfil: la contraseña es opcional, pero si se escribe tiene que tener 8", () => {
  const base = { nombre: "Rocío", email: "rocio@vortex.pe" };
  assert.deepEqual(validarPerfil({ ...base, password: "", repetirPassword: "" }), {});
  assert.ok(validarPerfil({ ...base, password: "123", repetirPassword: "123" }).password);
  assert.ok(validarPerfil({ ...base, password: "12345678", repetirPassword: "otra" }).repetirPassword);
});

test("tienda: talla obligatoria si el producto tiene tallas y sin pasar del stock", () => {
  const sudadera = { tallas: ["S", "M"], stock: 2 };
  assert.ok(validarLineaPedido(sudadera, { talla: "", cantidad: 1 }).talla);
  assert.ok(validarLineaPedido(sudadera, { talla: "M", cantidad: 3 }).cantidad);
  assert.deepEqual(validarLineaPedido(sudadera, { talla: "M", cantidad: 2 }), {});
  assert.deepEqual(validarLineaPedido({ tallas: [], stock: 5 }, { talla: "", cantidad: 1 }), {});
});

test("transiciones de ticket iguales que en el backend", () => {
  assert.deepEqual(estadosPosibles("AGENTE", "abierto"), ["en_curso"]);
  assert.deepEqual(estadosPosibles("CLIENTE", "resuelto"), ["cerrado", "en_curso"]);
  assert.deepEqual(estadosPosibles("CLIENTE", "abierto"), []); // el cliente no cambia un ticket abierto
  assert.equal(estadosPosibles("ADMIN", "cerrado").length, 4); // el admin puede ir a cualquier otro
});

test("solo se cancelan reservas confirmadas que aún no han empezado", () => {
  assert.equal(puedeCancelarReserva({ estado: "confirmada", fecha: "2026-12-01", horaInicio: 13 }, AHORA), true);
  assert.equal(puedeCancelarReserva({ estado: "confirmada", fecha: "2026-12-01", horaInicio: 12 }, AHORA), false);
  assert.equal(puedeCancelarReserva({ estado: "cancelada", fecha: "2026-12-05", horaInicio: 18 }, AHORA), false);
});

test("contarPorEstado devuelve todos los estados aunque no haya tickets (sin NaN)", () => {
  assert.deepEqual(contarPorEstado([]), { abierto: 0, en_curso: 0, pendiente_cliente: 0, resuelto: 0, cerrado: 0 });
  assert.equal(contarPorEstado([{ estado: "abierto" }, { estado: "abierto" }]).abierto, 2);
});
