// Conexión a MySQL e inicialización del esquema. Usa `mysql2/promise`.
//
// IMPORTANTE: a diferencia de node:sqlite (síncrono), mysql2 es asíncrono.
// Para que el resto del código cambie lo menos posible, `db.prepare(sql)`
// devuelve un objeto con .get()/.run()/.all() que imitan la API de
// better-sqlite3 / node:sqlite, pero ahora son funciones async: hay que
// usar `await` en cada llamada (ver seed.js como ejemplo).
import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sigin',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true, // permite usar :nombre en vez de @nombre
});

async function inicializarEsquema() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  const sentencias = schema
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  const conn = await pool.getConnection();
  try {
    for (const sentencia of sentencias) {
      try {
        await conn.query(sentencia);
      } catch (err) {
        // MySQL no soporta "CREATE INDEX IF NOT EXISTS": si el índice ya
        // existe (ER_DUP_KEYNAME) simplemente lo ignoramos.
        if (err.code !== 'ER_DUP_KEYNAME') throw err;
      }
    }
  } finally {
    conn.release();
  }
}

// Top-level await: al importar este módulo, el esquema ya quedó aplicado.
await inicializarEsquema();

// Acepta tanto `.get(a, b, c)` (spread, estilo better-sqlite3) como
// `.get([a, b, c])` (array) o `.get({ nombre: ... })` (named placeholders).
function normalizarParametros(args) {
  if (args.length === 0) return undefined;
  if (args.length === 1 && (Array.isArray(args[0]) || (typeof args[0] === 'object' && args[0] !== null))) {
    return args[0];
  }
  return args;
}

function prepare(sql) {
  return {
    async get(...args) {
      const [rows] = await pool.query(sql, normalizarParametros(args));
      return rows[0];
    },
    async all(...args) {
      const [rows] = await pool.query(sql, normalizarParametros(args));
      return rows;
    },
    async run(...args) {
      const [result] = await pool.query(sql, normalizarParametros(args));
      return { lastInsertRowid: result.insertId, changes: result.affectedRows };
    },
  };
}

// Envuelve una transacción. `fn` recibe una "conexión" con la misma API
// prepare().get()/.run()/.all(), atada a esa transacción.
export async function transaccion(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const txDb = {
      prepare(sql) {
        return {
          async get(...args) {
            const [rows] = await conn.query(sql, normalizarParametros(args));
            return rows[0];
          },
          async all(...args) {
            const [rows] = await conn.query(sql, normalizarParametros(args));
            return rows;
          },
          async run(...args) {
            const [result] = await conn.query(sql, normalizarParametros(args));
            return { lastInsertRowid: result.insertId, changes: result.affectedRows };
          },
        };
      },
    };
    const resultado = await fn(txDb);
    await conn.commit();
    return resultado;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export const db = { prepare, pool };
export default db;