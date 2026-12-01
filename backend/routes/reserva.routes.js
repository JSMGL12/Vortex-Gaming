const express = require('express');
const ruta = express.Router();
const reservaController = require('../controller/reserva.controller');
const { validarReserva } = require('../middleware/validar.middleware');
const { verificarToken, permitirRoles } = require("../middleware/permisos.middleware")

/**
 * @swagger
 * /api/reservas/disponibilidad:
 *   get:
 *     tags:
 *     - Reservas
 *     summary: Franjas horarias libres y ocupadas de un espacio en un día
 *     description: Pública (sin token). Horario de 10:00 a 23:00.
 *     parameters:
 *     - in: query
 *       name: espacio
 *       required: true
 *       schema:
 *         type: string
 *       description: Id del espacio
 *     - in: query
 *       name: fecha
 *       required: true
 *       schema:
 *         type: string
 *       description: Fecha en formato AAAA-MM-DD
 *     responses:
 *       '200':
 *         description: OK
 *         content:
 *           application/json:
 *             example:
 *               espacio: 665f1c2a9b1e8a0012345678
 *               fecha: '2026-12-05'
 *               franjas:
 *               - hora: 10
 *                 libre: true
 *               - hora: 11
 *                 libre: false
 *       '400':
 *         description: Falta el espacio o la fecha no es válida
 */
ruta.get("/disponibilidad", reservaController.getDisponibilidad);

/**
 * @swagger
 * /api/reservas:
 *   post:
 *     tags:
 *     - Reservas
 *     summary: Reservar un PC o sala
 *     description: Solo CLIENTE. Entre 1 y 4 horas, dentro del horario 10-23, sin solaparse y nunca en el pasado.
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             espacio: 665f1c2a9b1e8a0012345678
 *             fecha: '2026-12-05'
 *             horaInicio: 18
 *             horas: 2
 *     responses:
 *       '201':
 *         description: Reserva confirmada
 *       '400':
 *         description: Datos no válidos, fuera de horario o en el pasado
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: Espacio no encontrado
 *       '409':
 *         description: El espacio ya está reservado en esa franja
 *   get:
 *     tags:
 *     - Reservas
 *     summary: Lista de reservas
 *     description: Requiere token. El CLIENTE solo ve las suyas.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: query
 *       name: fecha
 *       schema:
 *         type: string
 *       description: AAAA-MM-DD
 *     - in: query
 *       name: estado
 *       schema:
 *         type: string
 *       description: confirmada, cancelada o completada
 *     - in: query
 *       name: espacio
 *       schema:
 *         type: string
 *       description: Id del espacio
 *     responses:
 *       '200':
 *         description: Lista de reservas
 *       '401':
 *         description: Sin token o token inválido
 */
ruta.post("/", verificarToken, permitirRoles("CLIENTE"), validarReserva, reservaController.createReserva);

ruta.get("/", verificarToken, reservaController.getReservas);

/**
 * @swagger
 * /api/reservas/{id}/cancelar:
 *   patch:
 *     tags:
 *     - Reservas
 *     summary: Cancelar una reserva
 *     description: Requiere token. El CLIENTE solo cancela las suyas y antes de que empiecen; el ADMIN cualquiera.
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
 *         description: Reserva cancelada
 *       '400':
 *         description: La reserva ya estaba cancelada o ya ha empezado
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrada
 */
ruta.patch("/:id/cancelar", verificarToken, reservaController.cancelarReserva);

module.exports = ruta;
