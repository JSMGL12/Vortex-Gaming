import { ESTADOS_PEDIDO, ESTADOS_RESERVA } from "../services/validation.js";

// Reutiliza los colores de los estados de ticket (styles.css)
const CLASE_PEDIDO = {
  pendiente: "estado-pendiente_cliente",
  listo: "estado-en_curso",
  recogido: "estado-resuelto",
  cancelado: "estado-cerrado",
};

const CLASE_RESERVA = {
  confirmada: "estado-resuelto",
  completada: "estado-en_curso",
  cancelada: "estado-cerrado",
};

export function EtiquetaPedido({ estado }) {
  return (
    <span className={`badge rounded-pill etiqueta-estado ${CLASE_PEDIDO[estado] ?? ""}`}>
      {ESTADOS_PEDIDO[estado] ?? estado}
    </span>
  );
}

export function EtiquetaReserva({ estado }) {
  return (
    <span className={`badge rounded-pill etiqueta-estado ${CLASE_RESERVA[estado] ?? ""}`}>
      {ESTADOS_RESERVA[estado] ?? estado}
    </span>
  );
}
