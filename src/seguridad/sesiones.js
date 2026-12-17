import { randomBytes } from 'node:crypto';

export const DURACION_SESION = 12 * 60 * 60 * 1000;

/** Sesiones en memoria: al reiniciar el servidor hay que volver a ingresar. */
export function crearSesiones({ duracion = DURACION_SESION, ahora = Date.now } = {}) {
  const sesiones = new Map();

  return {
    crear(usuario, clave) {
      for (const [token, sesion] of sesiones) {
        if (ahora() > sesion.expira) sesiones.delete(token);
      }
      const token = randomBytes(32).toString('hex');
      sesiones.set(token, { usuario, clave, expira: ahora() + duracion });
      return token;
    },

    /** `claveActual` permite cerrar las sesiones cuando cambia la contraseña. */
    usuario(token, claveActual) {
      const sesion = sesiones.get(token);
      if (!sesion) return null;
      if (ahora() > sesion.expira || claveActual(sesion.usuario) !== sesion.clave) {
        sesiones.delete(token);
        return null;
      }
      return sesion.usuario;
    },

    cerrar(token) {
      sesiones.delete(token);
    },
  };
}
