import { createContext } from "react";
// El provider y los componentes que lo usan deben compartir exactamente el mismo objeto.
// En desarrollo, Vite conserva esta referencia al guardar cambios en este archivo.
// En producción no existe import.meta.hot: se crea un Context normal de React.
export const AuthContext = import.meta.hot?.data.authContext ?? createContext(null);

if (import.meta.hot) {
  import.meta.hot.data.authContext = AuthContext;
}
