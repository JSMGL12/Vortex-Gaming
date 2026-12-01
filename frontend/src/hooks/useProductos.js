import { useDatos } from "./useDatos.js";

// Productos activos de la tienda. consulta: filtros, p. ej. "categoria=ropa&q=sudadera&maxPrecio=40".
export function useProductos(consulta = "") {
  const { datos, cargando, error, recargar } = useDatos(`/productos${consulta ? `?${consulta}` : ""}`);
  return { productos: datos ?? [], cargando, error, recargar };
}
