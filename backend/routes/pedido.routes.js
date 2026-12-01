const express = require('express');
const ruta = express.Router();
const pedidoController = require('../controller/pedido.controller');
const { validarPedido } = require('../middleware/validar.middleware');
const { verificarToken, permitirRoles } = require("../middleware/permisos.middleware")

/**
 * @swagger
 * /api/pedidos:
 *   post:
 *     tags:
 *     - Pedidos
 *     summary: Hacer un pedido en la tienda (descuenta el stock)
 *     description: Solo CLIENTE. La talla es obligatoria en los productos que tienen tallas. Si una línea falla, no se descuenta nada.
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             lineas:
 *             - producto: 665f1c2a9b1e8a0012345678
 *               talla: M
 *               cantidad: 1
 *             - producto: 665f1c2a9b1e8a0012345679
 *               cantidad: 2
 *     responses:
 *       '201':
 *         description: Pedido creado en estado pendiente
 *       '400':
 *         description: Pedido vacío, cantidad o talla no válida
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: Producto no encontrado
 *       '409':
 *         description: No hay stock suficiente
 *   get:
 *     tags:
 *     - Pedidos
 *     summary: Lista de pedidos
 *     description: Requiere token. El CLIENTE solo ve los suyos.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: query
 *       name: estado
 *       schema:
 *         type: string
 *       description: pendiente, listo, recogido o cancelado
 *     responses:
 *       '200':
 *         description: Lista de pedidos
 *       '401':
 *         description: Sin token o token inválido
 */
ruta.post("/", verificarToken, permitirRoles("CLIENTE"), validarPedido, pedidoController.createPedido);

ruta.get("/", verificarToken, pedidoController.getPedidos);

/**
 * @swagger
 * /api/pedidos/{id}:
 *   get:
 *     tags:
 *     - Pedidos
 *     summary: Detalle de un pedido
 *     description: Requiere token. El CLIENTE solo puede ver los suyos.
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
 *         description: Id no válido
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.get("/:id", verificarToken, pedidoController.getPedidoById);

/**
 * @swagger
 * /api/pedidos/{id}/estado:
 *   patch:
 *     tags:
 *     - Pedidos
 *     summary: Cambiar el estado de un pedido
 *     description: Requiere token. El CLIENTE solo puede cancelar sus pedidos pendientes. El personal sigue el flujo pendiente → listo → recogido (o cancelado). Al cancelar se devuelve el stock.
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
 *             estado: cancelado
 *     responses:
 *       '200':
 *         description: Estado actualizado
 *       '400':
 *         description: Cambio de estado no permitido
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.patch("/:id/estado", verificarToken, pedidoController.updateEstado);

module.exports = ruta;
