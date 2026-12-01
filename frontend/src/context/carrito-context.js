import { createContext } from "react";
// Igual que auth-context.js: el provider y los componentes comparten el mismo objeto,
// también cuando Vite recarga el archivo en desarrollo.
export const CarritoContext = import.meta.hot?.data.carritoContext ?? createContext(null);

if (import.meta.hot) {
  import.meta.hot.data.carritoContext = CarritoContext;
}
