# Documento de pruebas · Vortex Gaming

## 1. Pruebas automáticas

`cd frontend && npm test` (`node --test`, sin librerías extra).

| Archivo | Qué comprueba | Resultado |
|---|---|---|
| `tests/validation.test.js` | Reglas de registro, login, ticket, mensaje, espacio, reserva (pasado, horario 10-23, 1-4 h), perfil, línea de pedido (talla y stock), transiciones de ticket por rol, cancelación de reservas y contadores sin `NaN` | 11 / 11 ✔ |
| `tests/api.test.js` | `POST` envía JSON; un 403 no se toma como éxito y muestra el texto del backend; mensaje propio si el backend devuelve HTML; fallo de conexión; `AbortError` se conserva; respuestas de texto | 6 / 6 ✔ |
| `tests/session.test.js` | Solo se guardan token y datos públicos (nunca la contraseña); sesión corrupta o con rol inventado se descarta; sin `localStorage` no se rompe; tras el login solo se vuelve a rutas internas | 4 / 4 ✔ |
| **Total** | | **21 / 21 ✔** (01/12/2026) |

## 2. Pruebas manuales

Columna **Obtenido**: ✔ si coincide con lo esperado, ✘ si no (y anotar qué pasó). Rellenar con la fecha de la prueba.

| # | Caso | Pasos | Resultado esperado | Obtenido |
|---|---|---|---|---|
| P01 | Registro crea un Cliente | `/registro` con datos válidos | Sesión iniciada; etiqueta **Cliente** en el menú; `rol: "CLIENTE"` en la base de datos | |
| P02 | Validación del registro | `/registro` con contraseña de 5 caracteres y emails distintos | No se envía nada (pestaña Red vacía); errores en rojo bajo cada campo; el foco va al primer campo con error | |
| P03 | Login incorrecto | Rocío con contraseña `mal` | Mensaje *"Email o contraseña incorrectos (error 401)"* | ✔ API (01/12/2026) |
| P04 | Sesión persistente | Iniciar sesión y recargar con F5 | Sigue la sesión (se comprueba con `GET /usuarios/me`) | |
| P05 | Ticket: ciclo completo | Escenarios 02 a 04 del guion de la defensa | Ticket creado → asignado a Agus → respuesta → En curso → Resuelto → Cerrado; todo en el historial | |
| P06 | Propiedad de tickets (403) | Emma abre la URL de un ticket de Rocío | *"Acceso denegado"* + *"No tiene acceso a este ticket (error 403)"* | |
| P07 | Cliente en `/admin` (403 del backend) | Rocío escribe `/admin` | *"Acceso denegado"* + *"NO TIENES PERMISO (error 403)"* | ✔ API: `GET /tickets/metricas` con token de cliente → 403 (01/12/2026) |
| P08 | Ticket cerrado | Con un ticket cerrado, intentar responder | No aparece el cuadro de respuesta; el backend respondería 400 *"El ticket esta cerrado"* | |
| P09 | CRUD de espacios | Escenario 07 del guion | Crear, editar y eliminar persisten tras F5; el eliminado queda inactivo y desaparece del catálogo | |
| P10 | Nombre de espacio repetido | Admin crea un espacio llamado "PC 01" | Error *"Ya existe un registro (error 409)"*; el formulario conserva los datos | |
| P11 | Reserva solapada | Rocío reserva PC 01 mañana 18:00-20:00; Emma intenta 19:00 en el mismo PC | Las 18 y 19 aparecen **ocupadas** (tachadas) para Emma; si forzara la petición, 409 *"Ese espacio ya está reservado en esa franja"* | |
| P12 | Reserva fuera de horario | Elegir 22:00 con 2 horas | Error *"La reserva tiene que terminar como muy tarde a las 23:00"* sin enviar | |
| P13 | Cancelar reserva | Mis reservas → Cancelar → confirmar | Pasa a *Cancelada* y la franja vuelve a estar libre | |
| P14 | Pedido baja el stock | Rocío añade 2 sudaderas talla M en la Tienda → pestaña *Mi carrito* → *Hacer pedido* | La pestaña muestra el contador (2) antes de pedir; *Mis pedidos* muestra el pedido; en la tienda la sudadera tiene 2 unidades menos | |
| P15 | Cancelar pedido devuelve el stock | Cancelar el pedido de P14 | Estado *Cancelado*; el stock vuelve al valor anterior | |
| P16 | Reclamación | Admin → Pedidos: *Listo* → *Recogido*. Rocío → Mis pedidos → *Reclamar* | Se abre *Nuevo ticket* con el pedido elegido; el detalle del ticket muestra el pedido reclamado | |
| P17 | Filtros de tienda en la URL | `/tienda`: Ropa + "vortex" + máx. 20 € | 4 productos (Camiseta Vortex, Camiseta Vortex Morada y los 2 gorros); la URL guarda los filtros y se mantienen al recargar | ✔ API: `GET /productos?q=vortex&categoria=ropa&maxPrecio=20` → esos 4 (01/12/2026) |
| P18 | Responsive y teclado | 390, 768 y 1440 px; recorrer con Tab | Menú ☰ en móvil, sin scroll horizontal; foco visible en verde lima; "Saltar al contenido" aparece con el primer Tab | |

Las marcas "✔ API" se comprobaron llamando a la API a través del proxy del frontend, no desde la interfaz. Conviene repetirlas también desde la web.
