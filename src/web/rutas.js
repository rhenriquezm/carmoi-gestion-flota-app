import { vistaPublica } from '../dominio/conductor.js';
import { aplicarAccion, ErrorDeTurno } from '../dominio/turnos.js';
import { verificar } from '../seguridad/claves.js';
import { DURACION_SESION } from '../seguridad/sesiones.js';
import { enviarArchivo } from './estaticos.js';
import { cookieSesion, leerJson, leerToken } from './peticiones.js';
import { ErrorHttp, json, redirigir } from './respuestas.js';

/** Tabla de rutas: "MÉTODO /ruta" → manejador. */
export function crearRutas({ repositorio, sesiones, limitador, eventos, config }) {
  const usuarioDe = (req) => sesiones.usuario(leerToken(req), repositorio.claveDe);

  const conSesion = (manejador) => (req, res) => {
    if (!usuarioDe(req)) throw new ErrorHttp(401, 'Debes iniciar sesión.');
    return manejador(req, res);
  };

  async function ingresar(req, res) {
    const { usuario, contrasena } = await leerJson(req);
    if (!repositorio.hayUsuarios()) {
      throw new ErrorHttp(403, 'Aún no hay usuarios. Crea uno con: npm run usuario -- admin');
    }
    const direccion = req.socket.remoteAddress;
    if (!limitador.permitir(direccion)) {
      throw new ErrorHttp(429, 'Demasiados intentos. Espera 15 minutos.');
    }

    const nombre = String(usuario ?? '')
      .trim()
      .toLowerCase();
    const clave = repositorio.claveDe(nombre);
    if (!(await verificar(String(contrasena ?? '').slice(0, 200), clave))) {
      throw new ErrorHttp(401, 'Usuario o contraseña incorrectos.');
    }

    limitador.olvidar(direccion);
    const cookie = cookieSesion(req, sesiones.crear(nombre, clave), DURACION_SESION / 1000);
    json(res, 200, {}, { 'Set-Cookie': cookie });
  }

  async function salir(req, res) {
    await leerJson(req);
    sesiones.cerrar(leerToken(req));
    json(res, 200, {}, { 'Set-Cookie': cookieSesion(req, '', 0) });
  }

  async function ejecutarAccion(req, res) {
    const peticion = await leerJson(req);
    let mensaje;
    try {
      mensaje = repositorio.actualizar((estado) => aplicarAccion(estado, peticion));
    } catch (error) {
      if (error instanceof ErrorDeTurno) throw new ErrorHttp(400, error.message);
      throw error;
    }
    eventos.avisarCambio();
    json(res, 200, { mensaje, datos: repositorio.leer() });
  }

  return new Map([
    ['GET /api/posiciones', (req, res) => json(res, 200, vistaPublica(repositorio.leer()))],
    ['GET /api/eventos', (req, res) => eventos.suscribir(req, res)],
    ['POST /api/ingresar', ingresar],
    ['POST /api/salir', salir],
    ['GET /api/admin/posiciones', conSesion((req, res) => json(res, 200, repositorio.leer()))],
    ['POST /api/acciones', conSesion(ejecutarAccion)],
    [
      'GET /admin.html',
      (req, res) =>
        usuarioDe(req)
          ? enviarArchivo(res, config.vistaAdmin, { 'Cache-Control': 'no-store' })
          : redirigir(res, '/login.html'),
    ],
  ]);
}
