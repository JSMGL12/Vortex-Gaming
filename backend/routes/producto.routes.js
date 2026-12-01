const express = require('express');
const ruta = express.Router();
const productoController = require('../controller/producto.controller');
const { validarProducto } = require('../middleware/validar.middleware');
const { verificarToken, permitirRoles } = require("../middleware/permisos.middleware")

/**
 * @swagger
 * /api/productos/carga-inicial:
 *   get:
 *     tags:
 *     - Productos
 *     summary: Carga los productos de ejemplo de la tienda
 *     description: Solo ADMIN. Si el producto ya existe lo actualiza.
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       '201':
 *         description: Carga de productos completa
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 */
ruta.get("/carga-inicial", verificarToken, permitirRoles("ADMIN"), productoController.cargaInicial);

/**
 * @swagger
 * /api/productos:
 *   get:
 *     tags:
 *     - Productos
 *     summary: Catálogo de productos activos
 *     description: Pública (sin token).
 *     parameters:
 *     - in: query
 *       name: categoria
 *       schema:
 *         type: string
 *       description: ropa, perifericos o accesorios
 *     - in: query
 *       name: q
 *       schema:
 *         type: string
 *       description: Texto a buscar en el nombre
 *     - in: query
 *       name: maxPrecio
 *       schema:
 *         type: number
 *       description: Precio máximo
 *     responses:
 *       '200':
 *         description: Lista de productos
 *   post:
 *     tags:
 *     - Productos
 *     summary: Crear un producto
 *     description: Solo ADMIN.
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre: Gorra Vortex
 *             categoria: ropa
 *             descripcion: Gorra negra con logo bordado
 *             precio: 15
 *             tallas: []
 *             stock: 25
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
 *         description: Ya existe un producto con ese nombre
 */
ruta.get("/", productoController.getProductos);

/**
 * @swagger
 * /api/productos/{id}:
 *   get:
 *     tags:
 *     - Productos
 *     summary: Ficha de un producto activo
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
 *     - Productos
 *     summary: Editar un producto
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
 *             precio: 32
 *             stock: 40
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
 *         description: Ya existe un producto con ese nombre
 *   delete:
 *     tags:
 *     - Productos
 *     summary: Borrar un producto (lo marca como inactivo)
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
 *         description: Producto desactivado
 *       '400':
 *         description: Id no válido
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: No encontrado
 */
ruta.get("/:id", productoController.getProductoById);

ruta.post("/", verificarToken, permitirRoles("ADMIN"), validarProducto, productoController.createProducto);
ruta.put("/:id", verificarToken, permitirRoles("ADMIN"), productoController.updateProducto);
ruta.delete("/:id", verificarToken, permitirRoles("ADMIN"), productoController.deleteProducto);

module.exports = ruta;
