// Script de siembra: crea el usuario administrador inicial y un catálogo de
// productos de ejemplo para poder probar la app de inmediato.
// Uso: npm run seed
import 'dotenv/config';
import db, { transaccion } from './index.js';
import { hashPassword } from '../utils/hash.js';

const adminCorreo = process.env.SEED_ADMIN_CORREO || 'admin@sigin.com';
const adminNombre = process.env.SEED_ADMIN_NOMBRE || 'Administrador SIGIN';
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';

const yaExisteAdmin = await db
  .prepare('SELECT id_usuario FROM usuarios WHERE correo = ?')
  .get([adminCorreo]);

if (!yaExisteAdmin) {
  await db
    .prepare(
      `INSERT INTO usuarios (nombre, correo, password_hash, telefono, rol)
       VALUES (?, ?, ?, ?, 'Administrador')`
    )
    .run([adminNombre, adminCorreo, hashPassword(adminPassword), '5550000000']);
  console.log(`Usuario administrador creado -> correo: ${adminCorreo}  password: ${adminPassword}`);
} else {
  console.log('El usuario administrador ya existe, no se duplica.');
}

const { n: totalProductos } = await db
  .prepare('SELECT COUNT(*) AS n FROM productos')
  .get();

if (totalProductos === 0) {
  const productos = [
    { nombre: 'Rosa roja', categoria: 'Plantas', precio: 85, stock: 40, umbral_stock: 15, descripcion: 'Rosal en maceta de vivero.', fecha_caducidad: null },
    { nombre: 'Suculenta Echeveria', categoria: 'Plantas', precio: 60, stock: 8, umbral_stock: 15, descripcion: 'Suculenta de bajo mantenimiento.', fecha_caducidad: null },
    { nombre: 'Maceta de barro 20cm', categoria: 'Macetas', precio: 120, stock: 25, umbral_stock: 10, descripcion: 'Maceta de barro cocido con plato.', fecha_caducidad: null },
    { nombre: 'Sustrato universal 5kg', categoria: 'Sustratos', precio: 95, stock: 5, umbral_stock: 12, descripcion: 'Mezcla balanceada para interior y exterior.', fecha_caducidad: '2026-12-01' },
    { nombre: 'Fertilizante líquido 250ml', categoria: 'Fertilizantes', precio: 150, stock: 30, umbral_stock: 10, descripcion: 'Fertilizante universal de liberación rápida.', fecha_caducidad: '2027-03-01' },
    { nombre: 'Helecho Boston', categoria: 'Plantas', precio: 140, stock: 12, umbral_stock: 15, descripcion: 'Helecho de interior, ideal para sombra.', fecha_caducidad: null },
    { nombre: 'Regadera 2L', categoria: 'Herramientas', precio: 180, stock: 18, umbral_stock: 5, descripcion: 'Regadera plástica con alcachofa removible.', fecha_caducidad: null },
    { nombre: 'Tijeras de podar', categoria: 'Herramientas', precio: 210, stock: 4, umbral_stock: 8, descripcion: 'Tijeras de acero inoxidable.', fecha_caducidad: null }
  ];

  await transaccion(async (tx) => {
    const insertar = tx.prepare(
      `INSERT INTO productos (nombre, categoria, precio, stock, umbral_stock, descripcion, fecha_caducidad)
       VALUES (:nombre, :categoria, :precio, :stock, :umbral_stock, :descripcion, :fecha_caducidad)`
    );
    for (const p of productos) {
      await insertar.run(p);
    }
  });
  console.log(`Se insertaron ${productos.length} productos de ejemplo.`);
} else {
  console.log('Ya existen productos, no se duplica el catálogo.');
}

console.log('Seed completado.');