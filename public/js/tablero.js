import { buscarConductor, celda, describirAuto, formato } from './lib/conductores.js';
import { $, crear } from './lib/dom.js';
import { iniciarVivo } from './lib/vivo.js';

const buscar = $('buscar');
let datos = null;
let colaPrevia = null;

function verDetalle(movil) {
  const { nombre, auto = {} } = buscarConductor(datos, movil);
  const filas = [
    ['Conductor', nombre],
    ['Patente', auto.patente],
    ['Vehículo', [auto.marca, auto.modelo].filter(Boolean).join(' ')],
    ['Año', auto.anio],
    ['Color', auto.color],
  ];
  $('detalle-titulo').textContent = `Móvil ${movil}`;
  $('detalle-datos').replaceChildren(
    ...filas.flatMap(([etiqueta, valor]) => [
      crear('dt', { texto: etiqueta }),
      crear('dd', { texto: valor || '—' }),
    ]),
  );
  $('detalle').showModal();
}

function pintarResumen() {
  const [primero] = datos.cola;
  const siguiente = primero === undefined ? null : buscarConductor(datos, primero);

  $('siguiente-movil').textContent = siguiente ? formato(primero) : '—';
  $('siguiente-nombre').textContent = siguiente ? siguiente.nombre : 'Sin móviles en cola';
  $('siguiente-auto').textContent = siguiente ? describirAuto(siguiente) : '';
}

function pintarCola() {
  const filtro = buscar.value;
  const celdas = datos.cola.flatMap((movil, indice) => {
    if (filtro && !String(movil).includes(filtro)) return [];
    const boton = celda(buscarConductor(datos, movil), indice + 1);
    boton.classList.toggle('cambio', colaPrevia !== null && colaPrevia.indexOf(movil) !== indice);
    boton.addEventListener('click', () => verDetalle(movil));
    return [boton];
  });
  colaPrevia = [...datos.cola];

  const vacio = filtro ? 'Ese móvil no está en la cola.' : 'No hay móviles en la cola.';
  $('cola').replaceChildren(...(celdas.length ? celdas : [vacio]));

  const fuera = datos.conductores.flatMap(({ movil }) => {
    if (datos.cola.includes(movil) || (filtro && !String(movil).includes(filtro))) return [];
    const boton = celda(buscarConductor(datos, movil));
    boton.classList.add('inactiva');
    boton.addEventListener('click', () => verDetalle(movil));
    return [boton];
  });
  $('fuera').replaceChildren(...(fuera.length ? fuera : ['No hay móviles fuera de turno.']));
}

buscar.addEventListener('input', () => {
  buscar.value = buscar.value.replace(/\D/g, '');
  if (datos) pintarCola();
});

iniciarVivo({
  url: '/api/posiciones',
  alCambiar(nuevos) {
    datos = nuevos;
    pintarResumen();
    pintarCola();
  },
});
