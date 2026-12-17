import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearRepositorio } from '../src/datos/repositorio.js';
import { nuevaBase } from './base-prueba.js';

test('la base nueva trae la carga inicial y sus usuarios', () => {
  const repositorio = crearRepositorio(nuevaBase());
  const { conductores, cola } = repositorio.leer();
  assert.ok(conductores.length > 0);
  assert.ok(cola.length > 0);
  for (const usuario of ['moises.hernandez', 'caro.concha']) {
    assert.ok(repositorio.claveDe(usuario), usuario);
  }
});

test('guarda el orden de la cola', () => {
  const repositorio = crearRepositorio(nuevaBase());
  const invertida = repositorio.leer().cola.toReversed();
  repositorio.actualizar((estado) => {
    estado.cola = [...invertida];
  });
  assert.deepEqual(repositorio.leer().cola, invertida);
});

test('si algo falla no se guarda nada', () => {
  const repositorio = crearRepositorio(nuevaBase());
  const antes = repositorio.leer();
  assert.throws(() =>
    repositorio.actualizar((estado) => {
      estado.cola = [];
      throw new Error('fallo');
    }),
  );
  assert.deepEqual(repositorio.leer(), antes);
});
