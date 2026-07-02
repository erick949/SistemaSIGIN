// Conexión a SQLite e inicialización del esquema. Usa el módulo `node:sqlite`
// integrado en Node.js 22+ (sin dependencias nativas que compilar, a
// diferencia de better-sqlite3), con una API prácticamente idéntica
// (prepare/run/get/all).
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || './data/sigin.db';
const dbDir = path.dirname(path.resolve(dbPath));

if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
db.exec(schema);

// node:sqlite no incluye el helper `.transaction()` de better-sqlite3, así
// que se envuelve BEGIN/COMMIT/ROLLBACK a mano.
export function transaccion(fn) {
  db.exec('BEGIN');
  try {
    const resultado = fn();
    db.exec('COMMIT');
    return resultado;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export default db;
