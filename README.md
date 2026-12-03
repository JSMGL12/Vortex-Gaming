# Vortex Gaming

Aplicación web de un **PC bang**: alquiler de PCs gaming y salas privadas por horas, tienda online con recogida en el local y **soporte con tickets** para clientes, agentes y administradores.

Proyecto trimestral de 2º de DAW.

| | URL |
|---|---|
| Web (frontend) | https://vortex-gaming-indol.vercel.app |
| API (backend) | https://vortex-gaming-nbq3.onrender.com/api |
| Documentación de la API (Swagger) | https://vortex-gaming-nbq3.onrender.com/api-docs |

---

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Backend | Node.js, Express 5, MongoDB con Mongoose, JWT (`jsonwebtoken`), `bcrypt`, Swagger (`swagger-jsdoc` + `swagger-ui-express`) |
| Frontend | React 19, Vite, React Router (`react-router`), Bootstrap 5.3 (modo oscuro), JavaScript |
| Base de datos | MongoDB (local) / MongoDB Atlas (producción) |

## Estructura

```text
vortex-gaming/
├── backend/
│   ├── index.js            arranque de Express y conexión a MongoDB
│   ├── bbdd/               datos de ejemplo (usuarios, espacios, categorías, productos)
│   ├── config/swagger.js   configuración de Swagger
│   ├── controller/         lógica de cada recurso (clases)
│   ├── middleware/         permisos (JWT y roles), validación y logger
│   ├── model/              esquemas de Mongoose
│   └── routes/             rutas de la API, documentadas con @swagger
├── frontend/
│   ├── src/
│   │   ├── components/     piezas reutilizables (layout, tarjetas, formularios, diálogos…)
│   │   ├── context/        sesión compartida (AuthContext)
│   │   ├── hooks/          carga de datos (useDatos, useEspacios, useTickets…)
│   │   ├── pages/          una página por ruta (Pagina<Nombre>.jsx)
│   │   └── services/       api.js, auth.js, session.js y validation.js
│   └── tests/              pruebas automáticas (node --test)
├── README.md
└── PRUEBAS.md              documento de pruebas
```

---

## Requisitos

- **Node.js 20 o superior** (probado con Node 26) y npm.
- **MongoDB** en local (puerto 27017) o una base de datos en MongoDB Atlas.

## Instalación y arranque en local

Hacen falta **dos terminales**, una para cada parte.

### 1. Backend (puerto 3000)

```bash
cd backend
npm install
cp .env.example .env      # y rellena los valores (ver "Variables de entorno")
npm run dev               # o "npm start" sin recarga automática
```

Debe aparecer `Aplicacion arrancada en puerto 3000` y `BBDD en marcha!!`.

### 2. Frontend (puerto 5174)

```bash
cd frontend
npm install
npm run dev
```

Abre **http://127.0.0.1:5174**. En local, Vite redirige las peticiones a `/api` hacia el backend (proxy en `vite.config.js`), así que no hace falta configurar nada más.

### Otros comandos del frontend

| Comando | Para qué |
|---|---|
| `npm test` | Ejecuta las pruebas automáticas (`tests/*.test.js`) |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run lint` | Revisa el código con ESLint |
| `npm run preview` | Sirve la versión de producción en local |

## Variables de entorno

Nunca se suben a Git (`.env` está en `.gitignore`). Hay un `.env.example` en cada parte.

**Backend (`backend/.env`)**

| Variable | Qué es |
|---|---|
| `PORT` | Puerto del servidor (3000 en local; Render pone el suyo) |
| `MONGO_URL` | Cadena de conexión de MongoDB (local o Atlas) |
| `TOKEN_PASSWORD` | Secreto con el que se firman los tokens JWT |
| `FRONTEND_URL` | URL del frontend permitida por CORS |

**Frontend (`frontend/.env`, opcional)**

| Variable | Qué es |
|---|---|
| `VITE_API_URL` | URL de la API. En local `/api` (por defecto); en producción `https://<backend>.onrender.com/api`. Es pública: no es un secreto |

## Cargar los datos de ejemplo

Con el backend arrancado, en este orden (desde Swagger en `http://localhost:3000/api-docs`, Postman o el navegador):

1. `GET /api/usuarios/carga-inicial`: crea los usuarios de prueba (ruta pública).
2. Inicia sesión como admin con `POST /api/usuarios/login` y copia el `token`.
3. Con ese token (botón **Authorize** en Swagger):
   - `GET /api/espacios/carga-inicial`: 15 PCs y 3 salas
   - `GET /api/categorias/carga-inicial`: categorías de ticket
   - `GET /api/productos/carga-inicial`: 30 productos de la tienda (ropa, periféricos y accesorios)

Las cargas se pueden repetir: si un dato ya existe, lo actualiza en vez de duplicarlo.

## Usuarios de prueba (ficticios)

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `chelo@vortex.pe` | `chocolate` |
| Agente | `agus@vortex.pe` | `chocolate` |
| Agente | `quintanilla@vortex.pe` | `chocolate` |
| Cliente | `rocio@vortex.pe` | `de canela` |
| Cliente | `emma@vortex.pe` | `de canela` |

Para entrar, escribe el email y la contraseña en la pantalla de **Iniciar sesión**.

---

## Roles y permisos

El **backend** es quien protege los datos: cada ruta comprueba el token (`verificarToken`) y el rol (`permitirRoles`), y los tickets comprueban además la propiedad. El frontend solo adapta lo que se ve (menú, pestañas y botones).

| Acción | Cliente | Agente | Admin |
|---|:-:|:-:|:-:|
| Registrarse (se crea siempre como **Cliente**) | ✔ | | |
| Ver catálogo de espacios y tienda | ✔ | ✔ | ✔ |
| Reservar espacios y hacer pedidos | ✔ | | |
| Abrir tickets | ✔ | | ✔ |
| Ver tickets | solo los suyos | solo los asignados | todos |
| Responder en un ticket | ✔ (suyos) | ✔ (asignados) | ✔ |
| Cambiar estado del ticket | cerrar o reabrir si está resuelto | según el flujo | cualquiera |
| Cambiar prioridad | | ✔ | ✔ |
| Asignar tickets a agentes | | | ✔ |
| Métricas, usuarios y roles, categorías, CRUD de espacios, pedidos | | | ✔ |

**Flujo de un ticket:** `abierto` → `en_curso` → `pendiente_cliente` / `resuelto` → `cerrado`. Cada cambio queda en el **historial** con fecha y usuario.

## Páginas

| Ruta | Página | Acceso |
|---|---|---|
| `/` | Inicio | pública |
| `/espacios`, `/espacios/:id` | Catálogo (filtro por tipo) y ficha con disponibilidad y reserva | pública (reservar: Cliente) |
| `/tienda` | Productos con filtros en la URL y pedido | pública (comprar: Cliente) |
| `/ayuda`, `/sobre-nosotros` | Preguntas frecuentes e información | pública |
| `/login`, `/registro` | Acceso | pública |
| `/perfil` | Ver y editar mis datos | con sesión |
| `/carrito` | Carrito: revisar cantidades y hacer el pedido | Cliente |
| `/mis-reservas`, `/mis-pedidos` | Reservas y pedidos propios | Cliente |
| `/tickets`, `/tickets/nuevo`, `/tickets/:id` | Lista con filtros, nuevo ticket y detalle | con sesión |
| `/admin` | Métricas y tickets sin asignar | Admin (lo comprueba el backend) |
| `/admin/usuarios`, `/admin/espacios`, `/admin/categorias`, `/admin/pedidos` | Gestión | Admin |

## Documentación de la API

Swagger documenta todas las rutas (métodos, parámetros, cuerpos de ejemplo y respuestas): **`http://localhost:3000/api-docs`**. Para las rutas con candado, inicia sesión con `POST /api/usuarios/login`, copia el token de *Server response* y pulsa **Authorize**.

## Pruebas

- **Automáticas:** `cd frontend && npm test` ejecuta 21 pruebas de las reglas de validación, el cliente de la API y la sesión.
- **Manuales:** casos con resultado esperado y obtenido en [PRUEBAS.md](PRUEBAS.md).

## Modelo de datos

```mermaid
erDiagram
    USUARIO ||--o{ TICKET : "abre (cliente)"
    USUARIO |o--o{ TICKET : "atiende (agente)"
    CATEGORIA ||--o{ TICKET : clasifica
    PEDIDO |o--o{ TICKET : "se reclama en"
    USUARIO ||--o{ RESERVA : hace
    ESPACIO ||--o{ RESERVA : "se reserva en"
    USUARIO ||--o{ PEDIDO : hace
    PRODUCTO ||--o{ PEDIDO : "aparece en (lineas)"

    USUARIO {
        string nombre
        string email "único, en minúsculas"
        string password "hash bcrypt"
        string rol "CLIENTE, AGENTE o ADMIN"
    }
    TICKET {
        string codigo "TK-..."
        ObjectId cliente "ref usuario"
        ObjectId agente "ref usuario o null"
        ObjectId categoria "ref categoria"
        ObjectId pedido "ref pedido o null"
        string asunto
        string descripcion
        string prioridad "baja, media o alta"
        string estado "abierto ... cerrado"
        array mensajes "autor, texto, fecha"
        array historial "usuario, de, a, fecha"
    }
    CATEGORIA {
        string nombre "única"
        string prioridadPorDefecto
        boolean activa
    }
    ESPACIO {
        string nombre "único"
        string tipo "pc o sala"
        number capacidad
        number precioHora
        boolean activo
    }
    RESERVA {
        ObjectId cliente "ref usuario"
        ObjectId espacio "ref espacio"
        string fecha "AAAA-MM-DD"
        number horaInicio
        number horaFin
        number precioTotal
        string estado "confirmada, cancelada o completada"
    }
    PRODUCTO {
        string nombre "único"
        string categoria "ropa, perifericos o accesorios"
        number precio
        array tallas
        number stock
        boolean activo
    }
    PEDIDO {
        string codigo "PD-..."
        ObjectId cliente "ref usuario"
        array lineas "producto, nombre, talla, cantidad, precioUnitario"
        number total
        string estado "pendiente, listo, recogido o cancelado"
    }
```

Los espacios, categorías y productos **no se borran**: se marcan como inactivos (`activo: false`) para no romper las reservas, tickets y pedidos que ya los usan.

---

## Despliegue

Orden: **base de datos → backend → frontend**, porque cada parte necesita la URL de la anterior.

### 1. Base de datos en MongoDB Atlas

1. Crea una cuenta en <https://www.mongodb.com/cloud/atlas> y un clúster **gratuito (M0)**.
2. **Database Access:** crea un usuario de base de datos con contraseña.
3. **Network Access:** añade `0.0.0.0/0` para que Render pueda conectarse.
4. **Connect → Drivers:** copia la cadena `mongodb+srv://…` y añade el nombre de la base de datos antes del `?`: `…mongodb.net/vortex-gaming?…`.

### 2. Backend en Render

1. En <https://render.com>, **New → Web Service** y conecta el repositorio de GitHub.
2. **Root Directory:** `backend` · **Build Command:** `npm install` · **Start Command:** `npm start`.
3. **Environment:** añade `MONGO_URL` (la de Atlas), `TOKEN_PASSWORD` (una frase larga distinta de la local) y `FRONTEND_URL` (de momento cualquiera; se cambia en el paso 4).
4. Cuando termine, comprueba `https://<backend>.onrender.com/api/health` y `/api-docs`.
5. Carga los datos de ejemplo contra esta URL (ver "Cargar los datos de ejemplo").

### 3. Frontend en Vercel (o Netlify)

1. En <https://vercel.com>, **Add New → Project** e importa el repositorio.
2. **Root Directory:** `frontend` · Framework: **Vite** (lo detecta solo).
3. **Environment Variables:** `VITE_API_URL` = `https://<backend>.onrender.com/api`.
4. Despliega. `frontend/vercel.json` hace que todas las rutas sirvan `index.html`, así que recargar `/tickets/123` no da 404. En Netlify esto lo hace `public/_redirects`.

### 4. Conectar las dos partes

1. En Render, cambia `FRONTEND_URL` por la URL de Vercel **sin barra final** (`https://<web>.vercel.app`) y guarda. Render se reinicia.
2. Copia las dos URLs al principio de este README.

### Comprobación final

- [ ] La web abre desde otro dispositivo (con el ordenador apagado)
- [ ] Registro e inicio de sesión funcionan contra el backend desplegado
- [ ] Los permisos de Cliente, Agente y Admin funcionan en producción
- [ ] Se crea un ticket, se consulta y se continúa su flujo desde la web
- [ ] El CRUD de espacios modifica los datos de Atlas
- [ ] No hay contraseñas ni cadenas de conexión en el repositorio

---

## Guion de la defensa

Antes de empezar: backend y frontend arrancados y datos de ejemplo cargados. Usa una **ventana de incógnito** para la segunda sesión (así puedes tener dos usuarios a la vez).

| # | Escenario | Pasos | Qué se ve |
|---|---|---|---|
| 01 | Registro → Cliente | **Crear cuenta** → nombre, email nuevo y contraseña de 8 o más caracteres → *Crear cuenta* | Entra directamente; en el menú aparece la etiqueta **Cliente** y las pestañas de cliente. En Admin → Usuarios sale como Cliente |
| 02 | El cliente abre un ticket y lo consulta | Como **Rocío**: *Mis tickets* → *Nuevo ticket* → categoría, asunto y descripción → *Abrir ticket* | Se abre el detalle (`/tickets/<id>`) con estado **Abierto**. Vuelve a *Mis tickets*: aparece en la lista. **Copia la URL del ticket** |
| 03 | El admin lo asigna | Como **Chelo**: *Panel* → el ticket está en "Tickets sin asignar" → abrirlo → *Asignar a un agente* → **Agus** | En Datos: "Agente: Agustin Soporte" |
| 04 | El agente responde y cambia el estado; el cliente ve el historial | Como **Agus**: *Tickets asignados* → abrirlo → escribir respuesta → *Enviar* → *Pasar a en curso* → *Marcar como resuelto*. Después, como **Rocío**: abrir el ticket | Rocío ve la respuesta en la conversación y los cambios **Abierto → En curso → Resuelto** en el historial, con fecha y autor. Puede *cerrar* (pide confirmación) o *reabrir* |
| 05 | Otro cliente intenta ver ese ticket | Como **Emma**: pegar la URL copiada en el paso 02 | Panel rojo **"Acceso denegado"** con el mensaje del backend: *"No tiene acceso a este ticket (error 403)"* |
| 06 | Un cliente intenta entrar al panel admin | Como **Rocío**: no ve la pestaña *Panel*; escribir `/admin` en la URL | **"Acceso denegado"** con el mensaje del backend: *"NO TIENES PERMISO (error 403)"*. La página pide las métricas y el backend las rechaza |
| 07 | CRUD de espacios con persistencia | Como **Chelo**: *Espacios* (pestaña admin) → *Nuevo espacio* → guardar → *Editar* (cambiar precio) → *Eliminar* (confirmar) → **F5** | Tras recargar, los cambios siguen ahí. El espacio eliminado aparece como **Inactivo** y ya no sale en el catálogo público |
| 08 | Móvil: filtros y búsquedas | Herramientas del navegador (F12) → modo dispositivo (390 px) → menú ☰ → *Tienda*: categoría **Ropa**, buscar "sudadera", precio máx. 20. *Espacios*: botones **PCs / Salas**. Como admin, *Tickets*: filtros de estado, prioridad, cliente y agente | Los resultados cambian, la URL guarda los filtros y no hay scroll horizontal |

## Créditos de las imágenes

Fotos de [Unsplash](https://unsplash.com) bajo la [Licencia Unsplash](https://unsplash.com/license) (uso gratuito, también comercial, sin necesidad de permiso). Están descargadas, recortadas a 16:9 y comprimidas en `frontend/public/espacios/`.

| Archivo | Foto | Autor |
|---|---|---|
| `pc-1.jpg` | [Gaming computer setup in purple light](https://unsplash.com/photos/2rQoMZLVXHc) | sdl sanjaya |
| `pc-2.jpg` | [Two black flat screen computer monitors and gaming keyboard](https://unsplash.com/photos/sXQ-yimxgCg) | Lawrence (@sirlagz) |
| `pc-3.jpg` | [Black flat screen computer monitor turned on near black computer keyboard](https://unsplash.com/photos/B10AxHKLvnQ) | Jack B |
| `sala-1.jpg` | [A gaming room with a computer and a gaming chair](https://unsplash.com/photos/LJpbF2GmSx4) | ELLA DON |
| `sala-2.jpg` | [A group of people playing a video game](https://unsplash.com/photos/fK5Oomnc-Wk) | _ver autor en el enlace_ |
| `sala-3.jpg` | [Two men sitting and playing computer games](https://unsplash.com/photos/CU16IEACNKQ) | _ver autor en el enlace_ |

**Tienda** (`frontend/public/productos/`, recortadas a 4:3; el autor figura en cada enlace):
[sudadera](https://unsplash.com/photos/NXZFzJwE6Sg) ·
[camisetas](https://unsplash.com/photos/Cs4GVbMqKGY) ·
[gorro](https://unsplash.com/photos/kVg2DQTAK7c) ·
[teclado-1](https://unsplash.com/photos/TFnr4I0mc-4) ·
[teclado-2](https://unsplash.com/photos/W85zKEkF54U) ·
[raton-1](https://unsplash.com/photos/Wp1gNQbjH4w) ·
[raton-2](https://unsplash.com/photos/2mBKkeklHbI) ·
[auriculares-1](https://unsplash.com/photos/xR4JHzr69Og) ·
[auriculares-2](https://unsplash.com/photos/Un65K1q_OYU) ·
[microfono](https://unsplash.com/photos/qoJpt9Ja6y0) ·
[streaming](https://unsplash.com/photos/HENZpJ-KWg0) ·
[mando-1](https://unsplash.com/photos/PLuIeOaqpYg) ·
[mando-2](https://unsplash.com/photos/5chl44BAOvk) ·
[alfombrilla-1](https://unsplash.com/photos/2aHtN7U1Hpo) ·
[alfombrilla-2](https://unsplash.com/photos/Lxcn2wrM6UY) ·
[mochila](https://unsplash.com/photos/d-BTL93LsGg) ·
[taza](https://unsplash.com/photos/0nSD6kbnlFQ) ·
[pegatinas](https://unsplash.com/photos/JwC4B0XsYmg)

## Limitaciones conocidas

- `GET /api/usuarios/carga-inicial` es pública y restablece las contraseñas de los usuarios de prueba. Es útil para la demostración, pero en una aplicación real habría que protegerla o quitarla.
- Si un admin cambia el rol de un usuario, el cambio se aplica cuando ese usuario vuelve a iniciar sesión (el rol va dentro del token, que dura 2 horas).
- El plan gratuito de Render "duerme" el backend tras un rato sin uso: la primera petición puede tardar unos 30 segundos.
