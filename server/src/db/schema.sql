CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario      INT AUTO_INCREMENT PRIMARY KEY,
  nombre          VARCHAR(150) NOT NULL,
  correo          VARCHAR(150) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  telefono        VARCHAR(20),
  rol             ENUM('Administrador','Encargado','Empleado','Cliente') NOT NULL DEFAULT 'Cliente',
  fecha_registro  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS productos (
  id_producto     INT AUTO_INCREMENT PRIMARY KEY,
  nombre          VARCHAR(150) NOT NULL,
  categoria       VARCHAR(100) NOT NULL,
  precio          DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock           INT NOT NULL DEFAULT 0,
  umbral_stock    INT NOT NULL DEFAULT 15,
  descripcion     TEXT,
  imagen_url      VARCHAR(255),
  fecha_caducidad DATE,
  activo          TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ventas (
  id_venta      INT AUTO_INCREMENT PRIMARY KEY,
  id_empleado   INT,
  id_cliente    INT,
  metodo_pago   VARCHAR(50) NOT NULL DEFAULT 'Efectivo',
  total         DECIMAL(10,2) NOT NULL DEFAULT 0,
  fecha         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ventas_empleado FOREIGN KEY (id_empleado) REFERENCES usuarios(id_usuario),
  CONSTRAINT fk_ventas_cliente  FOREIGN KEY (id_cliente)  REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS venta_detalles (
  id_detalle       INT AUTO_INCREMENT PRIMARY KEY,
  id_venta         INT NOT NULL,
  id_producto      INT NOT NULL,
  cantidad         INT NOT NULL,
  precio_unitario  DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_detalle_venta    FOREIGN KEY (id_venta)    REFERENCES ventas(id_venta) ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario    INT NOT NULL,
  token         VARCHAR(255) NOT NULL,
  expira        DATETIME NOT NULL,
  usado         TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_resets_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE INDEX idx_ventas_fecha ON ventas(fecha);
CREATE INDEX idx_ventas_cliente ON ventas(id_cliente);
CREATE INDEX idx_detalle_venta ON venta_detalles(id_venta);
CREATE INDEX idx_productos_categoria ON productos(categoria);