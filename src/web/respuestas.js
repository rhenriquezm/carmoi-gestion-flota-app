export class ErrorHttp extends Error {
  name = 'ErrorHttp';

  constructor(codigo, mensaje) {
    super(mensaje);
    this.codigo = codigo;
  }
}

const CABECERAS_SEGURIDAD = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    'font-src https://fonts.gstatic.com',
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; '),
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

export function protegerCabeceras(res) {
  for (const [nombre, valor] of Object.entries(CABECERAS_SEGURIDAD)) res.setHeader(nombre, valor);
}

export function json(res, codigo, cuerpo, cabeceras = {}) {
  res.writeHead(codigo, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...cabeceras,
  });
  res.end(JSON.stringify(cuerpo));
}

export function redirigir(res, destino) {
  res.writeHead(303, { Location: destino, 'Cache-Control': 'no-store' });
  res.end();
}
