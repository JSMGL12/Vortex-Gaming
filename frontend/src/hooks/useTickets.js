import { useDatos } from "./useDatos.js";

// Lista de tickets. El backend ya decide qué ve cada rol
// (el cliente los suyos, el agente los asignados, el admin todos).
// consulta: filtros, p. ej. "estado=abierto&agente=sin_asignar".
export function useTickets(consulta = "") {
  const { datos, cargando, error, recargar } = useDatos(
    `/tickets${consulta ? `?${consulta}` : ""}`,
  );
  return { tickets: datos ?? [], cargando, error, recargar };
}
