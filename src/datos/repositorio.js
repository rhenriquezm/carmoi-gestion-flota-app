import { CAMPOS } from '../dominio/conductor.js';
import { transaccion } from './base-datos.js';

const DETALLE = [...CAMPOS.persona, ...CAMPOS.auto];
const COLUMNAS = ['movil', 'nombre', 'destacado', 'posicion', ...DETALLE];

const elegir = (fila, campos) => Object.fromEntries(campos.map((campo) => [campo, fila[campo]]));

export function crearRepositorio(db) {
  const sentencias = {
    conductores: db.prepare('SELECT * FROM conductores ORDER BY movil'),
    borrarConductores: db.prepare('DELETE FROM conductores'),
    insertarConductor: db.prepare(
      `INSERT INTO conductores (${COLUMNAS.join(', ')})
       VALUES (${COLUMNAS.map(() => '?').join(', ')})`,
    ),
    actualizado: db.prepare("SELECT valor FROM ajustes WHERE clave = 'actualizado'"),
    marcar: db.prepare("REPLACE INTO ajustes (clave, valor) VALUES ('actualizado', ?)"),
    claveDe: db.prepare('SELECT clave FROM usuarios WHERE usuario = ?'),
    guardarUsuario: db.prepare('REPLACE INTO usuarios (usuario, clave) VALUES (?, ?)'),
    algunUsuario: db.prepare('SELECT 1 FROM usuarios LIMIT 1'),
  };

  function leer() {
    const filas = sentencias.conductores.all();
    return {
      actualizado: sentencias.actualizado.get()?.valor ?? null,
      conductores: filas.map((fila) => ({
        movil: fila.movil,
        nombre: fila.nombre,
        destacado: Boolean(fila.destacado),
        persona: elegir(fila, CAMPOS.persona),
        auto: elegir(fila, CAMPOS.auto),
      })),
      cola: filas
        .filter((fila) => fila.posicion !== null)
        .sort((a, b) => a.posicion - b.posicion)
        .map((fila) => fila.movil),
    };
  }

  function escribir({ conductores, cola }) {
    sentencias.borrarConductores.run();
    for (const { movil, nombre, destacado, persona, auto } of conductores) {
      const detalle = { ...persona, ...auto };
      sentencias.insertarConductor.run(
        movil,
        nombre,
        destacado ? 1 : 0,
        cola.indexOf(movil) + 1 || null,
        ...DETALLE.map((campo) => detalle[campo] ?? ''),
      );
    }
    sentencias.marcar.run(new Date().toISOString());
  }

  return {
    leer,

    /** Lee, deja que `cambiar` modifique el estado y lo guarda, todo en una transacción. */
    actualizar(cambiar) {
      return transaccion(db, () => {
        const estado = leer();
        const resultado = cambiar(estado);
        escribir(estado);
        return resultado;
      });
    },

    claveDe: (usuario) => sentencias.claveDe.get(usuario)?.clave ?? null,
    guardarUsuario: (usuario, clave) => void sentencias.guardarUsuario.run(usuario, clave),
    hayUsuarios: () => sentencias.algunUsuario.get() !== undefined,
  };
}
