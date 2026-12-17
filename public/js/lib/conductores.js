import { crear } from './dom.js';

export const formato = (movil) => String(movil).padStart(2, '0');

export const buscarConductor = (datos, movil) =>
  datos.conductores.find((c) => c.movil === movil) ?? { movil, nombre: '', destacado: false };

export function describirAuto({ auto = {} }) {
  const modelo = [auto.marca, auto.modelo, auto.anio, auto.color].filter(Boolean).join(' · ');
  return [auto.patente, modelo].filter(Boolean).join(' — ');
}

/** Botón de la grilla. Sin `posicion` el móvil está fuera de turno. */
export function celda({ movil, nombre, destacado }, posicion) {
  const boton = crear(
    'button',
    { type: 'button', clase: 'celda', title: `Móvil ${movil} — ${nombre || 'sin nombre'}` },
    crear('span', { clase: 'celda-numero', texto: formato(movil) }),
    crear('span', { clase: 'celda-pie', texto: posicion ? `POS ${formato(posicion)}` : 'Libre' }),
  );
  boton.classList.toggle('destacada', destacado);
  boton.classList.toggle('primera', posicion === 1);
  return boton;
}
