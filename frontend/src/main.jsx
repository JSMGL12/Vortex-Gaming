import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CarritoProvider } from "./context/CarritoContext.jsx";
import App from "./App.jsx";
import "bootstrap/dist/css/bootstrap.min.css"; // primero Bootstrap...
import "./styles.css"; // ...y después nuestros estilos, para poder sobrescribirlo

// BrowserRouter conecta React con la URL; AuthProvider comparte el usuario con toda la app;
// CarritoProvider (dentro, porque necesita saber quién es el usuario) comparte el carrito.
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CarritoProvider>
          <App />
        </CarritoProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
