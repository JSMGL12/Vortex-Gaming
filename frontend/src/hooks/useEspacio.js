import { useDatos } from "./useDatos.js";

// Un espacio concreto. Se vuelve a pedir cuando cambia el id de la URL.
export function useEspacio(id) {
  const { datos, cargando, error, recargar } = useDatos(
    id ? `/espacios/${encodeURIComponent(id)}` : null,
  );
  return { espacio: datos, cargando, error, recargar };
}
