const express = require('express');
const ruta = express.Router();
const ticketController = require('../controller/ticket.controller');
const { validarTicket, validarMensaje } = require('../middleware/validar.middleware');
const { verificarToken, permitirRoles} = require("../middleware/permisos.middleware")

/**
 * @swagger
 * /api/tickets:
 *   post:
 *     tags:
 *     - Tickets
 *     summary: Abrir un ticket de soporte
 *     description: Solo CLIENTE o ADMIN. El campo pedido es opcional y sirve para reclamar un pedido ya recogido. La prioridad la pone la categoría.
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             categoria: 665f1c2a9b1e8a0012345678
 *             asunto: El PC 03 no enciende
 *             descripcion: Al llegar a mi reserva el PC no daba imagen.
 *             pedido: null
 *     responses:
 *       '201':
 *         description: Ticket creado en estado abierto
 *       '400':
 *         description: Faltan datos, categoría inactiva o pedido no recogido
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: Pedido no encontrado
 *   get:
 *     tags:
 *     - Tickets
 *     summary: Lista de tickets (cada rol ve lo suyo)
 *     description: Requiere token. El CLIENTE ve sus tickets, el AGENTE los que tiene asignados y el ADMIN todos. Los filtros cliente y agente solo los usa el ADMIN.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: query
 *       name: estado
 *       schema:
 *         type: string
 *       description: abierto, en_curso, pendiente_cliente, resuelto o cerrado
 *     - in: query
 *       name: prioridad
 *       schema:
 *         type: string
 *       description: baja, media o alta
 *     - in: query
 *       name: cliente
 *       schema:
 *         type: string
 *       description: Id del cliente (solo ADMIN)
 *     - in: query
 *       name: agente
 *       schema:
 *         type: string
 *       description: Id del agente o sin_asignar (solo ADMIN)
 *     responses:
 *       '200':
 *         description: Lista de tickets (sin mensajes ni historial)
 *       '400':
 *         description: Id no válido en un filtro
 *       '401':
 *         description: Sin token o token inválido
 */
ruta.post("/", verificarToken, permitirRoles("CLIENTE","ADMIN"), validarTicket, ticketController.createTicket);
ruta.get("/", verificarToken, ticketController.getTickets);

/**
 * @swagger
 * /api/tickets/metricas:
 *   get:
 *     tags:
 *     - Tickets
 *     summary: Métricas para el panel de administración
 *     description: Solo ADMIN.
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             example:
 *               total: 12
 *               porEstado:
 *                 abierto: 3
 *                 en_curso: 4
 *                 pendiente_cliente: 1
 *                 resuelto: 2
 *                 cerrado: 2
 *               sinAsignar: 2
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 */
ruta.get("/metricas", verificarToken, permitirRoles("ADMIN"), ticketController.getMetricas);
/**
 * @swagger
 * /api/tickets/{id}:
 *   get:
 *     tags:
 *     - Tickets
 *     summary: Detalle con mensajes e historial (solo si tienes acceso)
 *     description: Requiere token.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *     responses:
 *       '200':
 *         description: OK
 *       '400':
 *         description: Datos no válidos
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.get("/:id", verificarToken, ticketController.getTicketById);

/**
 * @swagger
 * /api/tickets/{id}/mensajes:
 *   post:
 *     tags:
 *     - Tickets
 *     summary: Responder en un ticket
 *     description: Requiere token y acceso al ticket. No se puede escribir en un ticket cerrado. Si responde el CLIENTE y el ticket estaba en pendiente_cliente, vuelve a en_curso.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             texto: Ya lo hemos revisado, prueba ahora por favor.
 *     responses:
 *       '201':
 *         description: Mensaje añadido
 *       '400':
 *         description: Mensaje vacío o ticket cerrado
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.post("/:id/mensajes", verificarToken, validarMensaje, ticketController.addMensaje);

/**
 * @swagger
 * /api/tickets/{id}/estado:
 *   patch:
 *     tags:
 *     - Tickets
 *     summary: Cambiar el estado de un ticket (queda en el historial)
 *     description: Requiere token y acceso al ticket. El AGENTE sigue el flujo abierto → en_curso → pendiente_cliente/resuelto. El CLIENTE, con el ticket resuelto, puede cerrarlo o reabrirlo (en_curso). El ADMIN puede cualquier cambio.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             estado: en_curso
 *     responses:
 *       '200':
 *         description: Estado actualizado
 *       '400':
 *         description: Estado no válido o transición no permitida
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.patch("/:id/estado", verificarToken, ticketController.updateEstado);

/**
 * @swagger
 * /api/tickets/{id}/prioridad:
 *   patch:
 *     tags:
 *     - Tickets
 *     summary: Cambiar la prioridad de un ticket
 *     description: Solo AGENTE (de sus tickets) o ADMIN.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             prioridad: alta
 *     responses:
 *       '200':
 *         description: Prioridad actualizada
 *       '400':
 *         description: Prioridad no válida (baja, media, alta)
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.patch("/:id/prioridad", verificarToken, permitirRoles("AGENTE", "ADMIN"), ticketController.updatePrioridad);

/**
 * @swagger
 * /api/tickets/{id}/asignar:
 *   patch:
 *     tags:
 *     - Tickets
 *     summary: Asignar un ticket a un agente
 *     description: Solo ADMIN. No se puede asignar un ticket cerrado.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             agente: 665f1c2a9b1e8a0012345679
 *     responses:
 *       '200':
 *         description: Ticket asignado
 *       '400':
 *         description: El usuario no es un agente o el ticket está cerrado
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.patch("/:id/asignar", verificarToken, permitirRoles("ADMIN"), ticketController.asignarAgente);

module.exports = ruta;
