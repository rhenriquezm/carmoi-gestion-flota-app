// Server-Sent Events: avisa a las pantallas abiertas que la cola cambió
const LATIDO = 25_000;

export function crearEventos() {
  const clientes = new Set();
  const enviar = (texto) => clientes.forEach((res) => res.write(texto));
  const latido = setInterval(() => enviar(': latido\n\n'), LATIDO);
  latido.unref();

  return {
    suscribir(req, res) {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      res.write('retry: 3000\n\n');
      clientes.add(res);
      req.on('close', () => clientes.delete(res));
    },
    avisarCambio: () => enviar('data: cambio\n\n'),
    cerrar() {
      clearInterval(latido);
      clientes.forEach((res) => res.end());
      clientes.clear();
    },
  };
}
