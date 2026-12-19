import { readFile } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import { ErrorHttp } from './respuestas.js';

const TIPOS = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

export async function enviarArchivo(res, archivo, cabeceras = {}) {
  let contenido;
  try {
    contenido = await readFile(archivo);
  } catch {
    throw new ErrorHttp(404, 'No encontrado.');
  }
  res.writeHead(200, {
    'Content-Type': TIPOS[extname(archivo)] ?? 'application/octet-stream',
    ...cabeceras,
  });
  res.end(contenido);
}

export function enviarPublico(res, carpeta, ruta) {
  const archivo = join(carpeta, ruta === '/' ? 'index.html' : ruta);
  if (!archivo.startsWith(carpeta + sep)) throw new ErrorHttp(404, 'No encontrado.');
  return enviarArchivo(res, archivo);
}
