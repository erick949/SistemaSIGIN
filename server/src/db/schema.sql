CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario      INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre          TEXT NOT NULL,
  correo          TEXT NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  telefono        TEXT,
  rol             TEXT NOT NULL DEFAULT 'Cliente'
                    CHECK (rol IN ('Administrador','Encargado','Empleado','Cliente')),
  fecha_registro  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS productos (
  id_producto     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre          TEXT NOT NULL,
  categoria       TEXT NOT NULL,
  precio          REAL NOT NULL DEFAULT 0,
  stock           INTEGER NOT NULL DEFAULT 0,
  umbral_stock    INTEGER NOT NULL DEFAULT 15,
  descripcion     TEXT,
  imagen_url      TEXT,
  fecha_caducidad TEXT,
  activo          INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS ventas (
  id_venta      INTEGER PRIMARY KEY AUTOINCREMENT,
  id_empleado   INTEGER REFERENCES usuarios(id_usuario),
  id_cliente    INTEGER REFERENCES usuarios(id_usuario),
  metodo_pago   TEXT NOT NULL DEFAULT 'Efectivo',
  total         REAL NOT NULL DEFAULT 0,
  fecha         TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS venta_detalles (
  id_detalle       INTEGER PRIMARY KEY AUTOINCREMENT,
  id_venta         INTEGER NOT NULL REFERENCES ventas(id_venta) ON DELETE CASCADE,
  id_producto      INTEGER NOT NULL REFERENCES productos(id_producto),
  cantidad         INTEGER NOT NULL,
  precio_unitario  REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS password_resets (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario    INTEGER NOT NULL REFERENCES usuarios(id_usuario),
  token         TEXT NOT NULL,
  expira        TEXT NOT NULL,
  usado         INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha);
CREATE INDEX IF NOT EXISTS idx_ventas_cliente ON ventas(id_cliente);
CREATE INDEX IF NOT EXISTS idx_detalle_venta ON venta_detalles(id_venta);
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria);
