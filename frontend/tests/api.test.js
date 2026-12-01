import { test } from "node:test";
import assert from "node:assert/strict";
import { ApiError, crearClienteApi } from "../src/services/api.js";

// Se pasa un "fetch" falso: así se prueba el cliente sin arrancar el backend (como en clase).

test("POST convierte el cuerpo a JSON y devuelve la respuesta", async () => {
  let llamada;
  const api = crearClienteApi("/api/", async (...args) => {
    llamada = args;
    return new Response('{"_id":"7"}', { status: 201 });
  });
  assert.deepEqual(await api("/tickets", { method: "POST", body: { asunto: "PC roto" } }), { _id: "7" });
  assert.equal(llamada[0], "/api/tickets");
  assert.equal(llamada[1].headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(llamada[1].body), { asunto: "PC roto" });
});

test("un 403 no se trata como éxito y muestra el texto que envía el backend", async () => {
  const api = crearClienteApi("/api", async () => new Response("No tiene acceso a este ticket", { status: 403 }));
  await assert.rejects(
    api("/tickets/123"),
    (error) =>
      error instanceof ApiError && error.estado === 403 && error.message === "No tiene acceso a este ticket (error 403)",
  );
});

test("si el backend no manda texto (o manda HTML) se usa un mensaje propio", async () => {
  const api = crearClienteApi("/api", async () => new Response("<html>Cannot GET</html>", { status: 404 }));
  await assert.rejects(api("/no-existe"), /No se ha encontrado/);
});

test("un fallo de conexión explica que el backend no está arrancado", async () => {
  const api = crearClienteApi("/api", async () => {
    throw new TypeError("Failed to fetch");
  });
  await assert.rejects(api("/espacios"), /backend está arrancado/);
});

test("AbortError se conserva para que el hook ignore las cancelaciones", async () => {
  const cancelada = new DOMException("Cancelada", "AbortError");
  const api = crearClienteApi("/api", async () => {
    throw cancelada;
  });
  await assert.rejects(api("/espacios"), (error) => error === cancelada);
});

test("respuestas de texto (p. ej. carga inicial) se devuelven como texto", async () => {
  const api = crearClienteApi("/api", async () => new Response("Carga de espacios completa", { status: 201 }));
  assert.equal(await api("/espacios/carga-inicial"), "Carga de espacios completa");
});
