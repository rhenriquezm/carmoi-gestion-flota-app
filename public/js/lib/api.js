export const irAlIngreso = () => location.replace('/login.html');

export async function obtener(url) {
  const respuesta = await fetch(url, { cache: 'no-store' });
  return { ok: respuesta.ok, estado: respuesta.status, datos: await respuesta.json() };
}

export async function publicar(url, cuerpo = {}) {
  const respuesta = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  return { ok: respuesta.ok, estado: respuesta.status, datos: await respuesta.json() };
}
