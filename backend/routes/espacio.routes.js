const express = require('express');
const ruta = express.Router();
const espacioController = require('../controller/espacio.controller');
const { validarEspacio } = require('../middleware/validar.middleware');
const { verificarToken, permitirRoles } = require("../middleware/permisos.middleware")

/**
 * @swagger
 * /api/espacios/carga-inicial:
 *   get:
 *     tags:
 *     - Espacios
 *     summary: Carga los PCs y salas de ejemplo
 *     description: Solo ADMIN. Si el espacio ya existe lo actualiza.
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       '201':
 *         description: Carga de espacios completa
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 */
ruta.get("/carga-inicial", verificarToken, permitirRoles("ADMIN"), espacioController.cargaInicial);

/**
 * @swagger
 * /api/espacios/todos:
 *   get:
 *     tags:
 *     - Espacios
 *     summary: Todos los espacios, también los inactivos (borrados)
 *     description: Solo ADMIN. Lo usa el panel de gestión de espacios.
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Lista completa de espacios
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 */
ruta.get("/todos", verificarToken, permitirRoles("ADMIN"), espacioController.getTodos);

/**
 * @swagger
 * /api/espacios:
 *   get:
 *     tags:
 *     - Espacios
 *     summary: Catálogo de PCs y salas activos, con filtros y paginación
 *     description: Pública (sin token).
 *     parameters:
 *     - in: query
 *       name: tipo
 *       schema:
 *         type: string
 *       description: pc o sala
 *     - in: query
 *       name: q
 *       schema:
 *         type: string
 *       description: Texto a buscar en el nombre
 *     - in: query
 *       name: maxPrecio
 *       schema:
 *         type: number
 *       description: Precio por hora máximo
 *     - in: query
 *       name: minCapacidad
 *       schema:
 *         type: integer
 *       description: Capacidad mínima (personas)
 *     - in: query
 *       name: ord
 *       schema:
 *         type: string
 *       description: asc o desc (por precio)
 *     - in: query
 *       name: page
 *       schema:
 *         type: integer
 *     - in: query
 *       name: limit
 *       schema:
 *         type: integer
 *       description: Resultados por página (10 por defecto)
 *     responses:
 *       '200':
 *         description: Lista de espacios
 *         content:
 *           application/json:
 *             example:
 *               datos: []
 *               total: 7
 *               page: 1
 *               paginas: 1
 *   post:
 *     tags:
 *     - Espacios
 *     summary: Crear un espacio (PC o sala)
 *     description: Solo ADMIN.
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre: Sala Tokio
 *             tipo: sala
 *             descripcion: Sala con 5 PCs y sofá
 *             capacidad: 5
 *             precioHora: 18
 *     responses:
 *       '201':
 *         description: Creado
 *       '400':
 *         description: Datos no válidos
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '409':
 *         description: Ya existe un espacio con ese nombre
 */
ruta.get("/", espacioController.getEspacios);

/**
 * @swagger
 * /api/espacios/{id}:
 *   get:
 *     tags:
 *     - Espacios
 *     summary: Ficha de un espacio activo
 *     description: Pública (sin token).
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
 *       '404':
 *         description: No encontrado
 *   put:
 *     tags:
 *     - Espacios
 *     summary: Editar un espacio
 *     description: Solo ADMIN. Se envían solo los campos que cambian.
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
 *             precioHora: 20
 *             activo: true
 *     responses:
 *       '200':
 *         description: Actualizado
 *       '400':
 *         description: Datos no válidos
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 *       '409':
 *         description: Ya existe un espacio con ese nombre
 *   delete:
 *     tags:
 *     - Espacios
 *     summary: Borrar un espacio (lo marca como inactivo, no se pierden datos)
 *     description: Solo ADMIN.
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
 *         description: Espacio desactivado
 *       '400':
 *         description: Id no válido
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.get("/:id", espacioController.getEspacioById);

ruta.post("/", verificarToken, permitirRoles("ADMIN"), validarEspacio, espacioController.createEspacio);

ruta.put("/:id", verificarToken, permitirRoles("ADMIN"), espacioController.updateEspacio);

ruta.delete("/:id", verificarToken, permitirRoles("ADMIN"), espacioController.deleteEspacio);

module.exports = ruta;
