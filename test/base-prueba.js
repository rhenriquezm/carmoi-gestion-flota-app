import { config } from '../src/config.js';
import { abrirBaseDatos } from '../src/datos/base-datos.js';

export const nuevaBase = () =>
  abrirBaseDatos({ ruta: ':memory:', esquema: config.esquema, semilla: config.semilla });
