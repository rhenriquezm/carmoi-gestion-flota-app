import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derivar = promisify(scrypt);
const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const LARGO = 64;

/** Devuelve "sal:hash"; la contraseña nunca queda escrita. */
export async function cifrar(contrasena) {
  const sal = randomBytes(16).toString('hex');
  const llave = await derivar(contrasena, sal, LARGO, SCRYPT);
  return `${sal}:${llave.toString('hex')}`;
}

export async function verificar(contrasena, guardada) {
  // Si el usuario no existe se calcula igual, para que la respuesta tarde lo mismo
  const [sal, hash] = (guardada ?? `00:${'0'.repeat(LARGO * 2)}`).split(':');
  const llave = await derivar(contrasena, sal, LARGO, SCRYPT);
  return timingSafeEqual(llave, Buffer.from(hash, 'hex')) && guardada !== null;
}
