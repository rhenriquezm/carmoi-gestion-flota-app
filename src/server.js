import { crearApp } from './app.js';
import { config } from './config.js';
import { abrirBaseDatos } from './datos/base-datos.js';

const db = abrirBaseDatos({
  ruta: config.baseDatos,
  esquema: config.esquema,
  semilla: config.semilla,
});
const app = crearApp({ db, config });

const enSocket = typeof config.puerto === 'string';
const argumentosListen = enSocket ? [config.puerto] : [config.puerto, config.host];
app.servidor.listen(...argumentosListen, () => {
  console.log(`Escuchando en ${enSocket ? config.puerto : `http://localhost:${config.puerto}/`}`);
  if (!app.repositorio.hayUsuarios()) {
    console.log('Falta crear el usuario:  npm run usuario -- admin');
  }
});

for (const senal of ['SIGINT', 'SIGTERM']) {
  process.once(senal, () => {
    app.cerrar();
    db.close();
  });
}
