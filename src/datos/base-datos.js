import { chmodSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Ejecuta `funcion` dentro de una transacción. */
export function transaccion(db, funcion) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const resultado = funcion();
    db.exec('COMMIT');
    return resultado;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

/**
 * Abre la base y, si está vacía, crea las tablas y aplica la carga inicial.
 * @param {{ ruta: string, esquema: string, semilla?: string }} opciones
 */
export function abrirBaseDatos({ ruta, esquema, semilla }) {
  const enMemoria = ruta === ':memory:';
  if (!enMemoria) mkdirSync(dirname(ruta), { recursive: true });

  const db = new DatabaseSync(ruta);
  if (!enMemoria) chmodSync(ruta, 0o600);
  // usuario.js puede escribir mientras el servidor está abierto
  db.exec('PRAGMA busy_timeout = 5000');

  const creada = db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'conductores'").get();
  if (!creada) {
    transaccion(db, () => {
      db.exec(readFileSync(esquema, 'utf8'));
      if (semilla) db.exec(readFileSync(semilla, 'utf8'));
    });
  }
  return db;
}
