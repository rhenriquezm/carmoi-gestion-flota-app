import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { crearApp } from '../src/app.js';
import { config } from '../src/config.js';
import { cifrar } from '../src/seguridad/claves.js';
import { nuevaBase } from './base-prueba.js';

const CONTRASENA = 'clave-de-prueba-123';

describe('API', () => {
  let app;
  let base;

  const publicar = (ruta, cuerpo, cabeceras = {}) =>
    fetch(base + ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...cabeceras },
      body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
    });
  const ver = (ruta, cabeceras) => fetch(base + ruta, { headers: cabeceras, redirect: 'manual' });
  const ingresar = async (contrasena = CONTRASENA) =>
    publicar('/api/ingresar', { usuario: 'admin', contrasena });
  const sesion = async () => ({
    Cookie: (await ingresar()).headers.get('set-cookie').split(';')[0],
  });

  before(async () => {
    app = crearApp({ db: nuevaBase(), config });
    app.repositorio.guardarUsuario('admin', await cifrar(CONTRASENA));
    await new Promise((listo) => app.servidor.listen(0, '127.0.0.1', listo));
    base = `http://127.0.0.1:${app.servidor.address().port}`;
  });

  after(() => app.cerrar());

  test('el tablero público no entrega datos personales', async () => {
    const { conductores } = await (await ver('/api/posiciones')).json();
    assert.ok(conductores.every((c) => !('persona' in c)));
  });

  test('la administración exige sesión', async () => {
    assert.equal((await ver('/admin.html')).status, 303);
    assert.equal((await ver('/api/admin/posiciones')).status, 401);
    assert.equal((await publicar('/api/acciones', {})).status, 401);
  });

  test('no se puede salir de la carpeta pública', async () => {
    for (const ruta of ['/views/admin.html', '/ADMIN.HTML', '/data/carmoi.db', '/%2e%2e/src']) {
      assert.equal((await ver(ruta)).status, 404, ruta);
    }
  });

  test('con sesión se aplican cambios, y al salir deja de valer', async () => {
    const cabeceras = await sesion();
    assert.equal((await ver('/admin.html', cabeceras)).status, 200);

    const [primero] = (await (await ver('/api/posiciones')).json()).cola;
    const respuesta = await publicar(
      '/api/acciones',
      { accion: 'despachar', movil: primero },
      cabeceras,
    );
    assert.equal(respuesta.status, 200);
    assert.equal((await respuesta.json()).datos.cola.at(-1), primero);

    await publicar('/api/salir', {}, cabeceras);
    assert.equal((await ver('/api/admin/posiciones', cabeceras)).status, 401);
  });

  test('responde con claridad a peticiones mal formadas', async () => {
    const cabeceras = await sesion();
    assert.equal((await publicar('/api/acciones', '{', cabeceras)).status, 400);
    assert.equal((await publicar('/api/acciones', 'x'.repeat(20_000), cabeceras)).status, 413);
    const sinTipo = { ...cabeceras, 'Content-Type': 'text/plain' };
    assert.equal((await publicar('/api/acciones', '{}', sinTipo)).status, 415);
    assert.equal((await fetch(base + '/', { method: 'DELETE' })).status, 405);
  });

  test('cambiar la contraseña cierra la sesión', async () => {
    const cabeceras = await sesion();
    app.repositorio.guardarUsuario('admin', await cifrar(CONTRASENA));
    assert.equal((await ver('/api/admin/posiciones', cabeceras)).status, 401);
  });

  // Va al final: deja bloqueada la dirección local
  test('bloquea tras 5 intentos fallidos', async () => {
    for (let intento = 0; intento < 5; intento += 1) {
      assert.equal((await ingresar('mala')).status, 401);
    }
    assert.equal((await ingresar()).status, 429);
  });
});
