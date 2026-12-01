import { Route, Routes } from "react-router";
import LayoutApp from "./components/LayoutApp.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import PaginaInicio from "./pages/PaginaInicio.jsx";
import PaginaEspacios from "./pages/PaginaEspacios.jsx";
import PaginaEspacio from "./pages/PaginaEspacio.jsx";
import PaginaTienda from "./pages/PaginaTienda.jsx";
import PaginaAyuda from "./pages/PaginaAyuda.jsx";
import PaginaSobreNosotros from "./pages/PaginaSobreNosotros.jsx";
import PaginaAcceso from "./pages/PaginaAcceso.jsx";
import PaginaPerfil from "./pages/PaginaPerfil.jsx";
import PaginaMisReservas from "./pages/PaginaMisReservas.jsx";
import PaginaMisPedidos from "./pages/PaginaMisPedidos.jsx";
import PaginaCarrito from "./pages/PaginaCarrito.jsx";
import PaginaTickets from "./pages/PaginaTickets.jsx";
import PaginaNuevoTicket from "./pages/PaginaNuevoTicket.jsx";
import PaginaTicket from "./pages/PaginaTicket.jsx";
import PaginaAdmin from "./pages/PaginaAdmin.jsx";
import PaginaAdminUsuarios from "./pages/PaginaAdminUsuarios.jsx";
import PaginaAdminEspacios from "./pages/PaginaAdminEspacios.jsx";
import PaginaAdminCategorias from "./pages/PaginaAdminCategorias.jsx";
import PaginaAdminPedidos from "./pages/PaginaAdminPedidos.jsx";
import PaginaNoEncontrada from "./pages/PaginaNoEncontrada.jsx";

// Árbol de rutas. LayoutApp pone el menú, las pestañas y el pie; cada página se pinta en su <Outlet />.
// RequireAuth solo adapta la interfaz: quien protege los datos de verdad es el backend.
export default function App() {
  return (
    <Routes>
      <Route element={<LayoutApp />}>
        {/* Públicas */}
        <Route index element={<PaginaInicio />} />
        <Route path="espacios" element={<PaginaEspacios />} />
        <Route path="espacios/:id" element={<PaginaEspacio />} />
        <Route path="tienda" element={<PaginaTienda />} />
        <Route path="ayuda" element={<PaginaAyuda />} />
        <Route path="sobre-nosotros" element={<PaginaSobreNosotros />} />
        <Route path="login" element={<PaginaAcceso modo="login" key="login" />} />
        <Route path="registro" element={<PaginaAcceso modo="registro" key="registro" />} />

        {/* Con sesión (cualquier rol) */}
        <Route element={<RequireAuth />}>
          <Route path="perfil" element={<PaginaPerfil />} />
          <Route path="tickets" element={<PaginaTickets />} />
          <Route path="tickets/:id" element={<PaginaTicket />} />
          {/* /admin sin "roles" a propósito: si entra un cliente, es el BACKEND quien
              responde 403 al pedir las métricas, y la página muestra ese error. */}
          <Route path="admin" element={<PaginaAdmin />} />
        </Route>

        {/* Solo CLIENTE */}
        <Route element={<RequireAuth roles={["CLIENTE"]} />}>
          <Route path="mis-reservas" element={<PaginaMisReservas />} />
          <Route path="mis-pedidos" element={<PaginaMisPedidos />} />
          <Route path="carrito" element={<PaginaCarrito />} />
        </Route>

        {/* CLIENTE o ADMIN */}
        <Route element={<RequireAuth roles={["CLIENTE", "ADMIN"]} />}>
          <Route path="tickets/nuevo" element={<PaginaNuevoTicket />} />
        </Route>

        {/* Solo ADMIN */}
        <Route element={<RequireAuth roles={["ADMIN"]} />}>
          <Route path="admin/usuarios" element={<PaginaAdminUsuarios />} />
          <Route path="admin/espacios" element={<PaginaAdminEspacios />} />
          <Route path="admin/categorias" element={<PaginaAdminCategorias />} />
          <Route path="admin/pedidos" element={<PaginaAdminPedidos />} />
        </Route>

        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
    </Routes>
  );
}
