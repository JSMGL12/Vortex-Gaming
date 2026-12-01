import { test } from "node:test";
import assert from "node:assert/strict";
import { CLAVE_SESION, guardarSesion, leerSesion, rutaRetornoSegura } from "../src/services/session.js";

// Almacenamiento falso con la misma forma que localStorage
function almacenFalso(inicial = {}) {
  const datos = { ...inicial };
  return {
    getItem: (clave) => datos[clave] ?? null,
    setItem: (clave, valor) => {
      datos[clave] = String(valor);
    },
    removeItem: (clave) => {
      delete datos[clave];
    },
    datos,
  };
}

test("guarda solo token y datos públicos (nunca la contraseña)", () => {
  const almacen = almacenFalso();
  guardarSesion(almacen, {
    token: "abc",
    usuario: { _id: "1", nombre: "Rocío", email: "rocio@vortex.pe", rol: "CLIENTE", password: "secreta" },
  });
  const guardado = JSON.parse(almacen.datos[CLAVE_SESION]);
  assert.deepEqual(guardado, {
    token: "abc",
    usuario: { id: "1", nombre: "Rocío", email: "rocio@vortex.pe", rol: "CLIENTE" },
  });
});

test("una sesión con JSON roto o un rol inventado se descarta", () => {
  assert.equal(leerSesion(almacenFalso({ [CLAVE_SESION]: "{roto" })), null);
  const rolFalso = JSON.stringify({ token: "abc", usuario: { id: "1", rol: "SUPERADMIN" } });
  assert.equal(leerSesion(almacenFalso({ [CLAVE_SESION]: rolFalso })), null);
});

test("sin localStorage disponible no se rompe la aplicación", () => {
  assert.equal(leerSesion(null), null);
  assert.equal(guardarSesion(null, { token: "x", usuario: { rol: "CLIENTE" } }), false);
});

test("tras el login solo se vuelve a rutas internas", () => {
  assert.equal(rutaRetornoSegura("/tickets/123"), "/tickets/123");
  assert.equal(rutaRetornoSegura("//web-maliciosa.com"), "/");
  assert.equal(rutaRetornoSegura("https://otra.web"), "/");
  assert.equal(rutaRetornoSegura("/login"), "/");
});
