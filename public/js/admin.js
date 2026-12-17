import { irAlIngreso, publicar } from './lib/api.js';
import { buscarConductor, celda, formato } from './lib/conductores.js';
import { $, crear } from './lib/dom.js';
import { iniciarVivo } from './lib/vivo.js';

const DURACION_AVISO = 3500;

const ficha = $('detalle');
const formDetalle = $('form-detalle');
let datos = null;
let seleccionado = null;
let movilEnFicha = null;
let temporizadorAviso = null;

function avisar(texto, { error = false } = {}) {
  const aviso = $('aviso');
  aviso.textContent = texto;
  aviso.classList.toggle('error', error);
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => {
    aviso.hidden = true;
  }, DURACION_AVISO);
}

/** Envía una acción al servidor. Devuelve true si se aplicó. */
async function enviar(accion, movil, extra = {}) {
  try {
    const respuesta = await publicar('/api/acciones', { accion, movil, ...extra });
    if (respuesta.estado === 401) {
      irAlIngreso();
      return false;
    }
    if (!respuesta.ok) {
      // El aviso queda detrás de la ficha abierta, así que el error se repite dentro
      $('detalle-error').textContent = respuesta.datos.error;
      avisar(respuesta.datos.error, { error: true });
      return false;
    }
    datos = respuesta.datos.datos;
    pintar();
    avisar(respuesta.datos.mensaje);
    return true;
  } catch {
    avisar('No hay conexión con el servidor.', { error: true });
    return false;
  }
}

// Los campos se llaman "nombre", "persona.rut", "auto.patente", etc.
function abrirDetalle(movil) {
  const conductor = buscarConductor(datos, movil);
  movilEnFicha = movil;
  $('detalle-titulo').textContent = `Móvil ${movil}`;
  $('detalle-error').textContent = '';
  for (const campo of formDetalle.querySelectorAll('input')) {
    const [grupo, nombre] = campo.name.split('.');
    campo.value = (nombre ? conductor[grupo]?.[nombre] : conductor[grupo]) ?? '';
  }
  ficha.showModal();
}

function celdaEnCola(movil, indice) {
  const boton = celda(buscarConductor(datos, movil), indice + 1);
  boton.classList.toggle('seleccionada', movil === seleccionado);
  boton.addEventListener('click', () => {
    seleccionado = seleccionado === movil ? null : movil;
    pintar();
  });

  boton.draggable = true;
  boton.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', movil));
  boton.addEventListener('dragover', (e) => {
    e.preventDefault();
    boton.classList.add('destino');
  });
  boton.addEventListener('dragleave', () => boton.classList.remove('destino'));
  boton.addEventListener('drop', (e) => {
    e.preventDefault();
    boton.classList.remove('destino');
    const origen = Number(e.dataTransfer.getData('text/plain'));
    if (origen && origen !== movil) enviar('mover', origen, { posicion: indice + 1 });
  });
  return boton;
}

function celdaFuera(conductor) {
  const boton = celda(conductor);
  boton.classList.add('inactiva');
  boton.addEventListener('click', () => enviar('tomar', conductor.movil));
  return boton;
}

function filaConductor({ movil, nombre, persona = {}, auto = {} }) {
  const valores = [
    formato(movil),
    nombre,
    persona.telefono,
    [auto.marca, auto.modelo, auto.anio].filter(Boolean).join(' '),
    auto.patente,
  ];
  const editar = crear('button', { type: 'button', clase: 'boton', texto: 'Ver / editar' });
  editar.addEventListener('click', () => abrirDetalle(movil));
  return crear(
    'tr',
    {},
    ...valores.map((valor) => crear('td', { texto: valor || '—' })),
    crear('td', {}, editar),
  );
}

function pintarSeleccion() {
  $('acciones').hidden = seleccionado === null;
  if (seleccionado === null) return;
  const { nombre } = buscarConductor(datos, seleccionado);
  const posicion = datos.cola.indexOf(seleccionado) + 1;
  $('seleccion').textContent = [`Móvil ${seleccionado}`, `posición ${posicion}`, nombre]
    .filter(Boolean)
    .join(' · ');
}

function pintar() {
  const { cola, conductores } = datos;
  if (!cola.includes(seleccionado)) seleccionado = null;

  $('total').textContent = cola.length;
  $('cola').replaceChildren(...cola.map(celdaEnCola));
  $('fuera').replaceChildren(...conductores.filter((c) => !cola.includes(c.movil)).map(celdaFuera));
  $('conductores').replaceChildren(...conductores.map(filaConductor));
  pintarSeleccion();
}

/** Ejecuta `funcion` al enviar el formulario y lo limpia si resultó. */
function alEnviar(id, funcion) {
  $(id).addEventListener('submit', async (e) => {
    e.preventDefault();
    const formulario = e.currentTarget;
    if (await funcion()) formulario.reset();
  });
}

alEnviar('form-turno', () => enviar('tomar', Number($('turno-movil').value)));

alEnviar('form-registro', async () => {
  const movil = Number($('nuevo-movil').value);
  const creado = await enviar('registrar', movil, { nombre: $('nuevo-nombre').value });
  if (creado) abrirDetalle(movil);
  return creado;
});

$('acciones').addEventListener('click', (e) => {
  const accion = e.target.dataset.accion;
  if (!accion || seleccionado === null) return;
  const posicion = datos.cola.indexOf(seleccionado) + 1;
  const destinos = { primero: 1, antes: posicion - 1, despues: posicion + 1 };

  if (accion === 'detalle') abrirDetalle(seleccionado);
  else if (accion in destinos) enviar('mover', seleccionado, { posicion: destinos[accion] });
  else enviar(accion, seleccionado);
});

formDetalle.addEventListener('submit', async (e) => {
  e.preventDefault();
  const detalle = { persona: {}, auto: {} };
  for (const [nombre, valor] of new FormData(formDetalle)) {
    const [grupo, campo] = nombre.split('.');
    if (campo) detalle[grupo][campo] = valor;
    else detalle[grupo] = valor;
  }
  if (await enviar('editar', movilEnFicha, detalle)) ficha.close();
});

$('cerrar').addEventListener('click', () => ficha.close());

$('eliminar').addEventListener('click', async () => {
  if (!confirm(`¿Eliminar al móvil ${movilEnFicha} del sistema?`)) return;
  if (await enviar('eliminar', movilEnFicha)) ficha.close();
});

$('cerrar-sesion').addEventListener('click', async () => {
  await publicar('/api/salir');
  irAlIngreso();
});

iniciarVivo({
  url: '/api/admin/posiciones',
  alCambiar(nuevos) {
    datos = nuevos;
    pintar();
  },
});
