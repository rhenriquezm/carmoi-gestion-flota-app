import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { aplicarAccion, ErrorDeTurno } from '../src/dominio/turnos.js';

describe('reglas de la cola', () => {
  let estado;
  const accion = (nombre, movil, extra) =>
    aplicarAccion(estado, { accion: nombre, movil, ...extra });

  beforeEach(() => {
    estado = {
      conductores: [1, 2, 3, 4].map((movil) => ({ movil, nombre: '', destacado: false })),
      cola: [1, 2, 3],
    };
  });

  test('tomar turno agrega al final y no permite repetir', () => {
    accion('tomar', 4);
    assert.deepEqual(estado.cola, [1, 2, 3, 4]);
    assert.throws(() => accion('tomar', 4), ErrorDeTurno);
  });

  test('despachar devuelve el móvil al final', () => {
    accion('despachar', 1);
    assert.deepEqual(estado.cola, [2, 3, 1]);
  });

  test('mover limita la posición a la cola', () => {
    accion('mover', 3, { posicion: -5 });
    assert.deepEqual(estado.cola, [3, 1, 2]);
    accion('mover', 3, { posicion: 99 });
    assert.deepEqual(estado.cola, [1, 2, 3]);
  });

  test('eliminar lo quita de la cola y del sistema', () => {
    accion('eliminar', 2);
    assert.deepEqual(estado.cola, [1, 3]);
    assert.equal(estado.conductores.length, 3);
  });

  test('editar descarta campos desconocidos y pone la patente en mayúsculas', () => {
    accion('editar', 1, { nombre: ' Ana ', auto: { patente: 'abcd12', otro: 'x' } });
    assert.equal(estado.conductores[0].nombre, 'Ana');
    assert.equal(estado.conductores[0].auto.patente, 'ABCD12');
    assert.equal('otro' in estado.conductores[0].auto, false);
  });

  test('rechaza móviles y acciones inválidas', () => {
    assert.throws(() => accion('tomar', '4'), ErrorDeTurno);
    assert.throws(() => accion('tomar', 99), ErrorDeTurno);
    assert.throws(() => accion('toString', 1), ErrorDeTurno);
    assert.throws(() => accion('salir', 4), ErrorDeTurno);
    assert.throws(() => aplicarAccion(estado, null), ErrorDeTurno);
  });
});
