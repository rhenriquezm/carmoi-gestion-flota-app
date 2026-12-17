// Crea un usuario o cambia su contraseña:  npm run usuario -- <nombre>
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { config } from '../src/config.js';
import { abrirBaseDatos } from '../src/datos/base-datos.js';
import { crearRepositorio } from '../src/datos/repositorio.js';
import { cifrar } from '../src/seguridad/claves.js';

const MINIMO = 10;

/** Pregunta sin mostrar en pantalla lo que se escribe. */
async function preguntarOculto(texto) {
  const silencio = new Writable({ write: (parte, codificacion, listo) => listo() });
  const lector = createInterface({ input: process.stdin, output: silencio, terminal: true });
  process.stdout.write(texto);
  try {
    return await lector.question('');
  } finally {
    lector.close();
    process.stdout.write('\n');
  }
}

async function principal() {
  const usuario = (process.argv[2] ?? '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) {
    throw new Error('Uso: npm run usuario -- <nombre>  (3 a 30 letras o números)');
  }
  if (!process.stdin.isTTY) throw new Error('Ejecuta este comando en una terminal.');

  const contrasena = await preguntarOculto(
    `Contraseña para "${usuario}" (mínimo ${MINIMO} caracteres): `,
  );
  if (contrasena.length < MINIMO) {
    throw new Error(`La contraseña debe tener al menos ${MINIMO} caracteres.`);
  }
  if (contrasena !== (await preguntarOculto('Repítela: '))) {
    throw new Error('Las contraseñas no coinciden.');
  }

  const db = abrirBaseDatos({
    ruta: config.baseDatos,
    esquema: config.esquema,
    semilla: config.semilla,
  });
  crearRepositorio(db).guardarUsuario(usuario, await cifrar(contrasena));
  db.close();
  console.log(`Usuario "${usuario}" guardado.`);
}

try {
  await principal();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
