import { publicar } from './lib/api.js';
import { $ } from './lib/dom.js';

$('form-ingreso').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formulario = e.currentTarget;
  const error = $('error');
  error.textContent = '';
  try {
    const { ok, datos } = await publicar(
      '/api/ingresar',
      Object.fromEntries(new FormData(formulario)),
    );
    if (ok) {
      location.replace('/admin.html');
      return;
    }
    error.textContent = datos.error;
    formulario.elements.contrasena.value = '';
  } catch {
    error.textContent = 'No hay conexión con el servidor.';
  }
});
