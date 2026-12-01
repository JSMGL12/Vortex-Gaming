import { useDatos } from "./useDatos.js";

// Un ticket con sus mensajes e historial.
// Si no es tuyo, el backend responde 403 y "error" trae su mensaje.
export function useTicket(id) {
  const { datos, cargando, error, codigoError, recargar } = useDatos(
    id ? `/tickets/${encodeURIComponent(id)}` : null,
  );
  return { ticket: datos, cargando, error, codigoError, recargar };
}
