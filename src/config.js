import { fileURLToPath } from 'node:url';

const enRaiz = (ruta) => fileURLToPath(new URL(`../${ruta}`, import.meta.url));

export const config = {
  // Passenger (cPanel) puede entregar PORT como ruta de socket en vez de número
  puerto:
    process.env.PORT && Number.isNaN(Number(process.env.PORT))
      ? process.env.PORT
      : Number(process.env.PORT) || 3000,
  host: process.env.HOST || '127.0.0.1',
  baseDatos: process.env.DB || enRaiz('data/carmoi.db'),
  esquema: enRaiz('sql/schema.sql'),
  semilla: enRaiz('sql/seed.sql'),
  publico: enRaiz('public'),
  // Fuera de public/: solo se entrega con sesión iniciada
  vistaAdmin: enRaiz('views/admin.html'),
};
