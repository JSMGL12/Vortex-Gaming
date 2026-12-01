import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useDatos } from "../hooks/useDatos.js";
import { api } from "../services/api.js";
import { Cargando, PanelError } from "../components/Avisos.jsx";
import FormularioTicket from "../components/FormularioTicket.jsx";

// Abrir un ticket (CLIENTE o ADMIN). El cliente puede reclamar un pedido ya recogido.
export default function PaginaNuevoTicket() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  // Desde "Reclamar" en Mis pedidos se llega con /tickets/nuevo?pedido=ID
  const [parametros] = useSearchParams();
  const pedidoInicial = parametros.get("pedido") || "";
  const categorias = useDatos("/categorias");
  const pedidos = useDatos(usuario.rol === "CLIENTE" ? "/pedidos?estado=recogido" : null);

  async function crearTicket(datos) {
    const ticket = await api("/tickets", { method: "POST", body: datos });
    // Al crearlo se va directamente a su detalle
    navigate(`/tickets/${ticket._id}`, {
      state: { mensaje: `Ticket ${ticket.codigo} creado. Te responderemos lo antes posible.` },
    });
  }

  return (
    <>
      <Link to="/tickets" className="d-inline-block mb-3">
        ← Volver a tickets
      </Link>
      <h1>Nuevo ticket</h1>
      <p className="text-secondary">Cuéntanos tu problema y nuestro equipo de soporte te responderá.</p>
      {categorias.cargando || pedidos.cargando ? (
        <Cargando>Cargando categorías…</Cargando>
      ) : categorias.error ? (
        <PanelError mensaje={categorias.error} alReintentar={categorias.recargar} />
      ) : (
        <FormularioTicket
          categorias={(categorias.datos ?? []).filter((categoria) => categoria.activa)}
          pedidos={pedidos.datos ?? []}
          pedidoInicial={pedidoInicial}
          alGuardar={crearTicket}
        />
      )}
    </>
  );
}
