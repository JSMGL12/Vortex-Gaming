import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";

// Hook base para LEER datos de la API (mismo patrón que useTask de clase).
// ruta: por ejemplo "/espacios?tipo=pc". Si es null no se pide nada.
// Devuelve { datos, cargando, error, codigoError, recargar }.
// codigoError es el código HTTP (403, 404…) para que la página sepa qué ha pasado.
export function useDatos(ruta) {
  // Se guarda también a qué ruta pertenecen los datos, para no enseñar
  // datos de una petición anterior cuando la ruta cambia.
  const [estado, setEstado] = useState({
    ruta,
    datos: null,
    cargando: Boolean(ruta),
    error: "",
    codigoError: 0,
  });
  const [revision, setRevision] = useState(0);
  // recargar no recarga la página: cambia "revision" y eso vuelve a ejecutar el efecto.
  // Marca "cargando" pero conserva los datos anteriores mientras llegan los nuevos.
  const recargar = useCallback(() => {
    setEstado((anterior) => ({ ...anterior, cargando: true, error: "" }));
    setRevision((valor) => valor + 1);
  }, []);

  useEffect(() => {
    if (!ruta) return; // sin ruta no se pide nada ("visible" ya devuelve datos vacíos)
    const controlador = new AbortController();
    let activo = true;
    // No hace falta poner aquí "cargando": si la ruta es nueva, "visible" ya lo indica
    api(ruta, { signal: controlador.signal })
      .then((datos) => {
        if (activo) setEstado({ ruta, datos, cargando: false, error: "", codigoError: 0 });
      })
      .catch((error) => {
        if (activo && error.name !== "AbortError")
          setEstado({
            ruta,
            datos: null,
            cargando: false,
            error: error.message,
            codigoError: error.estado ?? 0,
          });
      });
    // Limpieza: si cambia la ruta o se sale de la página, se cancela la petición
    return () => {
      activo = false;
      controlador.abort();
    };
  }, [ruta, revision]);

  const visible =
    estado.ruta === ruta
      ? estado
      : { ruta, datos: null, cargando: Boolean(ruta), error: "", codigoError: 0 };
  return {
    datos: visible.datos,
    cargando: visible.cargando,
    error: visible.error,
    codigoError: visible.codigoError,
    recargar,
  };
}
