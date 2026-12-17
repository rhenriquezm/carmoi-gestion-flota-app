import { createServer } from 'node:http';
import { crearRepositorio } from './datos/repositorio.js';
import { crearLimitador } from './seguridad/limitador.js';
import { crearSesiones } from './seguridad/sesiones.js';
import { enviarPublico } from './web/estaticos.js';
import { crearEventos } from './web/eventos.js';
import { ErrorHttp, json, protegerCabeceras } from './web/respuestas.js';
import { crearRutas } from './web/rutas.js';

/** Arma el servidor sin ponerlo a escuchar, para poder probarlo. */
export function crearApp({ db, config }) {
  const repositorio = crearRepositorio(db);
  const eventos = crearEventos();
  const rutas = crearRutas({
    repositorio,
    eventos,
    config,
    sesiones: crearSesiones(),
    limitador: crearLimitador(),
  });

  async function atender(req, res) {
    protegerCabeceras(res);
    const { pathname } = new URL(`http://localhost${req.url}`);

    const manejador = rutas.get(`${req.method} ${pathname}`);
    if (manejador) return manejador(req, res);

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      throw new ErrorHttp(405, 'Método no permitido.');
    }
    return enviarPublico(res, config.publico, pathname);
  }

  const servidor = createServer(async (req, res) => {
    try {
      await atender(req, res);
    } catch (error) {
      const esperado = error instanceof ErrorHttp;
      if (!esperado) console.error(error);
      if (res.headersSent) return res.end();
      json(res, esperado ? error.codigo : 500, {
        error: esperado ? error.message : 'Error del servidor.',
      });
    }
  });

  servidor.on('close', () => eventos.cerrar());

  return {
    servidor,
    repositorio,
    cerrar() {
      eventos.cerrar();
      servidor.close();
      servidor.closeAllConnections();
    },
  };
}
