import { Link } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

// Preguntas frecuentes. <details> y <summary> se abren y cierran sin JavaScript
// y funcionan con teclado (Tab + Intro).
const preguntas = [
  {
    pregunta: "¿Cómo reservo un PC o una sala?",
    respuesta:
      "Crea una cuenta, entra en Espacios, abre el PC o la sala que quieras, elige el día y una hora libre (en verde) y la duración. Puedes reservar de 1 a 4 horas seguidas.",
  },
  {
    pregunta: "¿Cuál es el horario?",
    respuesta: "Abrimos todos los días de 10:00 a 23:00. Las reservas tienen que terminar como muy tarde a las 23:00.",
  },
  {
    pregunta: "¿Puedo cancelar una reserva?",
    respuesta: "Sí, desde Mis reservas, siempre que todavía no haya empezado. La franja queda libre para otros clientes.",
  },
  {
    pregunta: "¿Cómo funciona la tienda?",
    respuesta:
      "Añade productos a tu pedido y confírmalo. Lo preparamos y, cuando esté listo, lo recoges y pagas en el local. Mientras esté pendiente puedes cancelarlo desde Mis pedidos.",
  },
  {
    pregunta: "Tengo un problema con un pedido que ya recogí",
    respuesta:
      "En Mis pedidos pulsa «Reclamar» en ese pedido: se abrirá un ticket con el pedido ya seleccionado.",
  },
  {
    pregunta: "¿Cómo funcionan los tickets de soporte?",
    respuesta:
      "Abres un ticket con una categoría, un asunto y una descripción. Un administrador lo asigna a un agente, que te responde y va cambiando su estado: abierto, en curso, pendiente de tu respuesta y resuelto. Cuando esté resuelto, tú confirmas el cierre o lo reabres si sigue el problema.",
  },
  {
    pregunta: "¿Quién puede ver mis tickets?",
    respuesta:
      "Solo tú, el agente que tenga asignado el ticket y los administradores. Ningún otro cliente puede verlo, aunque escriba su dirección.",
  },
];

export default function PaginaAyuda() {
  const { usuario } = useAuth();
  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <h1>Ayuda</h1>
        <p className="text-secondary">Preguntas frecuentes sobre reservas, tienda y soporte.</p>
        <div className="d-flex flex-column gap-2 mb-4">
          {preguntas.map(({ pregunta, respuesta }) => (
            <details key={pregunta} className="panel-vortex pregunta-vortex">
              <summary className="fw-semibold">{pregunta}</summary>
              <p className="text-secondary mb-0 mt-2">{respuesta}</p>
            </details>
          ))}
        </div>
        <section className="panel-vortex borde-superior-morado p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h2 className="h5 mb-1">¿No encuentras tu respuesta?</h2>
            <p className="text-secondary mb-0">Abre un ticket y te responderá nuestro equipo de soporte.</p>
          </div>
          <Link to={usuario ? "/tickets/nuevo" : "/login"} state={usuario ? undefined : { from: "/tickets/nuevo" }} className="btn btn-primary">
            Abrir un ticket
          </Link>
        </section>
      </div>
    </div>
  );
}
