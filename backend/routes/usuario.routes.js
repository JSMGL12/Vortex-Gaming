const express = require('express');
const ruta = express.Router();
const usuarioController = require('../controller/usuario.controller');
const {validarSignup, validarLogin} = require('../middleware/validar.middleware');
const { verificarToken, permitirRoles } = require("../middleware/permisos.middleware")

/**
 * @swagger
 * /api/usuarios/carga-inicial:
 *   get:
 *     tags:
 *     - Usuarios
 *     summary: Carga los usuarios de prueba (admin, agentes y clientes)
 *     description: Pública (sin token). Si el usuario ya existe lo actualiza.
 *     responses:
 *       '201':
 *         description: Carga de usuarios completada
 *       '500':
 *         description: Error interno
 */
ruta.get("/carga-inicial", usuarioController.cargaInicial) // ruta para cargar usuarios (las rutas fijas van primero)

/**
 * @swagger
 * /api/usuarios/signup:
 *   post:
 *     tags:
 *     - Usuarios
 *     summary: 'Registro: crea SIEMPRE un usuario CLIENTE'
 *     description: Pública (sin token).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre: Ana
 *             email: ana@ejemplo.com
 *             password: secreta123
 *     responses:
 *       '201':
 *         description: Creado
 *       '400':
 *         description: Datos no válidos
 *       '409':
 *         description: Email ya registrado
 */
ruta.post("/signup", validarSignup, usuarioController.signUp);

/**
 * @swagger
 * /api/usuarios/login:
 *   post:
 *     tags:
 *     - Usuarios
 *     summary: Inicio de sesión, devuelve el token JWT (dura 2 horas)
 *     description: Pública (sin token).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: chelo@vortex.pe
 *             password: chocolate
 *     responses:
 *       '200':
 *         description: Sesión iniciada
 *         content:
 *           application/json:
 *             example:
 *               mensaje: Inicio de sesion correcto
 *               token: (aquí llega el token real; cópialo de "Server response", no de este ejemplo)
 *               usuario:
 *                 id: 665f1c2a9b1e8a0012345678
 *                 nombre: Admin Chelo
 *                 email: chelo@vortex.pe
 *                 rol: ADMIN
 *       '400':
 *         description: Faltan email o password
 *       '401':
 *         description: Email o contraseña incorrectos
 */
ruta.post("/login", validarLogin, usuarioController.logIn);

/**
 * @swagger
 * /api/usuarios/me:
 *   get:
 *     tags:
 *     - Usuarios
 *     summary: Datos del usuario que ha iniciado sesión
 *     description: Requiere token. Sirve para recuperar la sesión al recargar la página.
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       '200':
 *         description: OK
 *       '401':
 *         description: Sin token o token inválido
 *       '404':
 *         description: Usuario no encontrado
 *   put:
 *     tags:
 *     - Usuarios
 *     summary: Editar mi perfil (nombre, email y/o contraseña)
 *     description: Requiere token. Todos los campos son opcionales; la contraseña debe tener 8 caracteres o más.
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre: Rocio García
 *             email: rocio@vortex.pe
 *             password: nuevaClave123
 *     responses:
 *       '200':
 *         description: Perfil actualizado (sin la contraseña)
 *       '400':
 *         description: Datos no válidos
 *       '401':
 *         description: Sin token o token inválido
 *       '404':
 *         description: Usuario no encontrado
 *       '409':
 *         description: Email ya registrado
 */
ruta.get("/me", verificarToken, usuarioController.getMe);
ruta.put("/me", verificarToken, usuarioController.updateMe);

/**
 * @swagger
 * /api/usuarios:
 *   get:
 *     tags:
 *     - Usuarios
 *     summary: Lista de usuarios (opcionalmente filtrada por rol)
 *     description: Solo ADMIN.
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - in: query
 *       name: rol
 *       schema:
 *         type: string
 *       description: CLIENTE, AGENTE o ADMIN
 *     responses:
 *       '200':
 *         description: Lista de usuarios
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 */
ruta.get("/", verificarToken, permitirRoles("ADMIN"), usuarioController.getUsers);

/**
 * @swagger
 * /api/usuarios/{id}/rol:
 *   patch:
 *     tags:
 *     - Usuarios
 *     summary: Cambiar el rol de un usuario
 *     description: Solo ADMIN. Un admin no puede cambiar su propio rol.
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
 *             rol: AGENTE
 *     responses:
 *       '200':
 *         description: Rol actualizado
 *       '400':
 *         description: Rol o id no válido, o intento de cambiar el propio rol
 *       '401':
 *         description: Sin token o token inválido
 *       '403':
 *         description: Sin permiso
 *       '404':
 *         description: Usuario no encontrado
 */
ruta.patch("/:id/rol", verificarToken, permitirRoles("ADMIN"), usuarioController.cambiarRol);

module.exports = ruta;
