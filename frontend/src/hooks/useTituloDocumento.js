import { useEffect } from "react";

// Cambia el título de la pestaña del navegador y lo restaura al salir.
export function useTituloDocumento(titulo) {
  useEffect(() => {
    const anterior = document.title;
    document.title = titulo;
    return () => {
      document.title = anterior;
    };
  }, [titulo]);
}
