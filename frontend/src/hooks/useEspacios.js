import { useDatos } from "./useDatos.js";

// Catálogo de espacios. consulta: texto con los filtros, p. ej. "tipo=sala&page=2".
// GET /api/espacios responde { datos, total, page, paginas }.
export function useEspacios(consulta = "") {
  const { datos, cargando, error, recargar } = useDatos(
    `/espacios${consulta ? `?${consulta}` : ""}`,
  );
  return {
    espacios: datos?.datos ?? [],
    total: datos?.total ?? 0,
    paginas: datos?.paginas ?? 0,
    cargando,
    error,
    recargar,
  };
}
