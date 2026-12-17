import { ErrorHttp } from './respuestas.js';

const MAXIMO_CUERPO = 10_000;

export async function leerJson(req) {
  // Exigir JSON impide que otra página web envíe peticiones desde el navegador
  if (!req.headers['content-type']?.startsWith('application/json')) {
    throw new ErrorHttp(415, 'Se esperaba application/json.');
  }
  const partes = [];
  let largo = 0;
  for await (const parte of req) {
    largo += parte.length;
    if (largo > MAXIMO_CUERPO) throw new ErrorHttp(413, 'La petición es demasiado grande.');
    partes.push(parte);
  }
  try {
    return JSON.parse(Buffer.concat(partes).toString('utf8')) ?? {};
  } catch {
    throw new ErrorHttp(400, 'JSON inválido.');
  }
}

export function leerToken(req) {
  return /(?:^|;\s*)sesion=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie ?? '')?.[1] ?? null;
}

export function cookieSesion(req, token, segundos) {
  const https = req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https';
  const base = `sesion=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${segundos}`;
  return https ? `${base}; Secure` : base;
}
