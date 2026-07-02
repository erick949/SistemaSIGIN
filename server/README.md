# SIGIN — Servidor (Fastify + SQLite)

API REST hecha con **Fastify** que implementa exactamente los endpoints que
ya consumen tus servicios del cliente (`api.js`, `authService.js`,
`productoService.js`, `ventaService.js`, `usuarioService.js`, `reporteService.js`).

## Stack
- **Fastify 4** + `@fastify/cors` + `@fastify/jwt`
- **`node:sqlite`** (módulo nativo de Node 22+, sin dependencias que compilar)
- **bcryptjs** para hash de contraseñas
- **pdfkit** para tickets de venta y reportes en PDF

## Requisitos
- Node.js **22.5 o superior** (usa el módulo experimental `node:sqlite`,
  integrado en Node, así que no necesitas instalar ni compilar ningún driver
  de base de datos como `better-sqlite3`).

## Puesta en marcha
```bash
npm install
cp .env.example .env
npm run seed     # crea el usuario administrador y productos de ejemplo
npm run dev       # o: npm start
```

El servidor queda escuchando en `http://localhost:8000/api`, que es
exactamente lo que espera `VITE_API_URL` en el cliente.

### Usuario administrador de prueba (creado por `npm run seed`)
- correo: `admin@sigin.com`
- password: `Admin123!`

(Puedes cambiarlos con `SEED_ADMIN_CORREO` / `SEED_ADMIN_PASSWORD` en `.env`
antes de correr el seed.)

## Endpoints implementados

### Autenticación (`usuarioService` / `authService`)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/usuarios/token/` | Login → `{access, refresh}` |
| POST | `/usuarios/token/refresh/` | Refresca el access token |
| POST | `/usuarios/registro/` | Alta pública, siempre rol `Cliente` |
| GET | `/usuarios/me/` | Perfil del usuario autenticado |
| POST | `/usuarios/password/recuperar/` | Genera token de recuperación (se loguea en consola; no hay envío de correo real) |
| GET/POST | `/usuarios/` | Listar/crear usuarios — **solo Administrador** |
| PATCH | `/usuarios/:id/` | Editar usuario / cambiar rol — **solo Administrador** |
| DELETE | `/usuarios/:id/` | Eliminar usuario — **solo Administrador** |

### Productos (`productoService`)
| Método | Ruta | Notas |
|---|---|---|
| GET | `/productos/` | Cualquier usuario autenticado (catálogo de cliente y gestión admin) |
| GET | `/productos/:id/` | Detalle |
| GET | `/productos/stock-bajo/?umbral=` | Administrador/Encargado |
| GET | `/productos/categorias/` | Lista de categorías distintas |
| POST/PATCH/DELETE | `/productos/(:id/)` | Administrador/Encargado (DELETE es baja lógica) |

### Ventas (`ventaService`)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/ventas/` | Registra venta, descuenta stock en una transacción |
| GET | `/ventas/` | Historial completo — Administrador/Encargado |
| GET | `/ventas/mias/` | Historial del cliente autenticado |
| GET | `/ventas/:id/` | Detalle (dueño o staff) |
| GET | `/ventas/:id/ticket/` | PDF del ticket. Acepta `?token=` además del header, porque el cliente lo abre con `<a href>` |

### Reportes (`reporteService`, solo Administrador)
| Método | Ruta |
|---|---|
| GET | `/reportes/resumen/?periodo=` |
| GET | `/reportes/ventas-periodo/?periodo=` |
| GET | `/reportes/mas-vendidos/?periodo=` |
| GET | `/reportes/alertas-inventario/` |
| GET | `/reportes/exportar/pdf/?periodo=` |
| GET | `/reportes/exportar/excel/?periodo=` (CSV, se abre nativamente en Excel) |

Los dos endpoints de exportación y el de ticket aceptan el token también como
`?token=...` en la URL, porque tu cliente los abre con un simple `<a href>`
(navegación de navegador, sin header `Authorization`).

## Modelo de datos (SQLite, un solo archivo en `data/sigin.db`)
- `usuarios` (roles: Administrador, Encargado, Empleado, Cliente)
- `productos`
- `ventas` + `venta_detalles`
- `password_resets`

El esquema se crea automáticamente al arrancar (`src/db/schema.sql`).

## Notas de diseño
- El registro de venta (`POST /ventas/`) es transaccional: valida stock,
  inserta la venta y sus detalles, y descuenta inventario; si algo falla,
  hace rollback completo.
- Si el usuario autenticado tiene rol `Cliente`, la venta se registra a su
  nombre automáticamente. Si es staff, puede indicar `cliente` (id de un
  usuario) o dejarlo vacío para "venta de mostrador".
- La exportación a Excel genera un CSV (Excel lo abre de forma nativa) para
  no añadir dependencias pesadas de generación de `.xlsx`. Si prefieres un
  `.xlsx` real, se puede añadir `exceljs` fácilmente.
- CORS está limitado a `CORS_ORIGIN` (por defecto `http://localhost:5173`,
  el puerto de Vite).

## Probado
El proyecto se instaló y se probó de punta a punta en este entorno:
login, refresh, `/usuarios/me/`, registro de cliente, listado de productos,
registro de venta con descuento de stock, generación de ticket en PDF,
reporte de resumen y exportación a CSV/PDF — todo respondió correctamente.
