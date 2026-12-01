const express = require('express');
const ruta = express.Router();
const categoriaController = require('../controller/categoria.controller');
const { validarCategoria} = require('../middleware/validar.middleware');
const { verificarToken, permitirRoles} = require("../middleware/permisos.middleware")

/**
 * @swagger
 * /api/categorias/carga-inicial:
 *   get:
 *     tags:
 *     - Categorías
 *     summary: Carga las categorías de ticket de ejemplo
 *     description: Solo ADMIN. Si la categoría ya existe la actualiza.
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       '201':
 *         description: Carga de categorias completa
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 */
ruta.get("/carga-inicial", verificarToken, permitirRoles("ADMIN"), categoriaController.cargaInicial);

/**
 * @swagger
 * /api/categorias:
 *   get:
 *     tags:
 *     - Categorías
 *     summary: Categorías de ticket
 *     description: Requiere token. El ADMIN ve también las inactivas; el resto solo las activas.
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Lista de categorías
 *       '401':
 *         description: Sin token o token inválido
 *   post:
 *     tags:
 *     - Categorías
 *     summary: Crear una categoría
 *     description: Solo ADMIN.
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre: Torneos
 *             prioridadPorDefecto: media
 *     responses:
 *       '201':
 *         description: Creada
 *       '400':
 *         description: Datos no válidos
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '409':
 *         description: Ya existe una categoría con ese nombre
 */
ruta.get("/", verificarToken, categoriaController.getCategorias);

ruta.post("/", verificarToken, permitirRoles("ADMIN"), validarCategoria, categoriaController.createCategoria);

/**
 * @swagger
 * /api/categorias/{id}:
 *   put:
 *     tags:
 *     - Categorías
 *     summary: Editar, activar o desactivar una categoría
 *     description: Solo ADMIN.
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
 *             nombre: Torneos
 *             prioridadPorDefecto: alta
 *             activa: false
 *     responses:
 *       '200':
 *         description: Actualizada
 *       '400':
 *         description: Datos no válidos
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrada
 *       '409':
 *         description: Ya existe una categoría con ese nombre
 */
ruta.put("/:id", verificarToken, permitirRoles("ADMIN"), categoriaController.updateCategoria);

module.exports = ruta;
