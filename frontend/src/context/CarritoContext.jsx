import { useContext, useEffect, useState } from "react";
import { CarritoContext } from "./carrito-context.js";
import { useAuth } from "./AuthContext.jsx";
import { almacenNavegador } from "../services/session.js";

// Carrito de la tienda, compartido entre la Tienda (añadir) y la pestaña "Mi carrito" (pedir).
// Cada cliente tiene el suyo en localStorage: así no se pierde al recargar la página.
// Es solo una comodidad: el precio y el stock reales los comprueba el backend al hacer el pedido.
export function CarritoProvider({ children }) {
  const { usuario } = useAuth();
  // key: al cambiar de usuario (o cerrar sesión) el carrito empieza de cero con el del nuevo usuario
  return (
    <CarritoDeUsuario key={usuario?.id ?? "sin-sesion"} idUsuario={usuario?.rol === "CLIENTE" ? usuario.id : null}>
      {children}
    </CarritoDeUsuario>
  );
}

function leerCarrito(clave) {
  try {
    const lineas = JSON.parse(almacenNavegador().getItem(clave));
    return Array.isArray(lineas) ? lineas : [];
  } catch {
    return []; // JSON roto o almacenamiento no disponible
  }
}

function CarritoDeUsuario({ idUsuario, children }) {
  const clave = idUsuario ? `vortex.carrito.${idUsuario}` : null;
  // lineas: [{ producto: { _id, nombre, precio, stock, imagen }, talla, cantidad }]
  const [lineas, setLineas] = useState(() => (clave ? leerCarrito(clave) : []));

  // Cada vez que cambia el carrito se guarda en el navegador
  useEffect(() => {
    if (!clave) return;
    try {
      almacenNavegador().setItem(clave, JSON.stringify(lineas));
    } catch {
      /* si no se puede guardar, el carrito sigue funcionando mientras no se recargue */
    }
  }, [clave, lineas]);

  function anadir(producto, talla, cantidad) {
    const datos = {
      _id: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock,
      imagen: producto.imagen,
    };
    setLineas((anteriores) => {
      const existe = anteriores.find((l) => l.producto._id === producto._id && l.talla === talla);
      // Si ya estaba (mismo producto y talla) se suma la cantidad, sin pasar del stock
      if (existe)
        return anteriores.map((l) =>
          l === existe ? { ...l, producto: datos, cantidad: Math.min(l.cantidad + cantidad, producto.stock) } : l,
        );
      return [...anteriores, { producto: datos, talla, cantidad }];
    });
  }

  function cambiarCantidad(indice, cantidad) {
    setLineas((anteriores) =>
      anteriores.map((l, i) => (i === indice ? { ...l, cantidad: Math.max(1, Math.min(cantidad, l.producto.stock)) } : l)),
    );
  }

  function quitar(indice) {
    setLineas((anteriores) => anteriores.filter((_, i) => i !== indice));
  }

  function vaciar() {
    setLineas([]);
  }

  // Datos derivados: se calculan, no se guardan aparte
  const unidades = lineas.reduce((suma, l) => suma + l.cantidad, 0);
  const total = lineas.reduce((suma, l) => suma + l.producto.precio * l.cantidad, 0);

  return (
    <CarritoContext.Provider value={{ lineas, unidades, total, anadir, cambiarCantidad, quitar, vaciar }}>
      {children}
    </CarritoContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCarrito() {
  const valor = useContext(CarritoContext);
  if (!valor) throw new Error("useCarrito debe usarse dentro de CarritoProvider.");
  return valor;
}
