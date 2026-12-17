// Reloj y datos en vivo, comunes al tablero y a la administración
import { irAlIngreso, obtener } from './api.js';
import { $ } from './dom.js';

const RESPALDO = 30_000;

function iniciarReloj() {
  const tic = () => {
    $('reloj').textContent = new Date().toLocaleTimeString('es-CL', { hour12: false });
  };
  tic();
  setInterval(tic, 1000);
}

function marcarConexion(enLinea) {
  const indicador = $('conexion');
  indicador.textContent = enLinea ? 'En vivo' : 'Sin conexión';
  indicador.classList.toggle('en-linea', enLinea);
}

export function iniciarVivo({ url, alCambiar }) {
  let ultimaPeticion = 0;

  async function cargar() {
    const peticion = ++ultimaPeticion;
    try {
      const { ok, estado, datos } = await obtener(url);
      // Una respuesta atrasada no debe pisar a una más nueva
      if (peticion !== ultimaPeticion) return;
      if (estado === 401) irAlIngreso();
      else if (ok) alCambiar(datos);
      else marcarConexion(false);
    } catch {
      marcarConexion(false);
    }
  }

  const eventos = new EventSource('/api/eventos');
  eventos.addEventListener('open', () => {
    marcarConexion(true);
    cargar();
  });
  eventos.addEventListener('message', cargar);
  eventos.addEventListener('error', () => marcarConexion(false));
  setInterval(cargar, RESPALDO);
  iniciarReloj();
}
