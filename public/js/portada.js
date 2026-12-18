// Carrusel de la portada: alterna las fotos de /img/carrousel (1.jpg, 2.jpg, …).
import { $, crear } from './lib/dom.js';

const TOTAL_FOTOS = 8;
const SEGUNDOS = 6;

const carrusel = $('carrusel');
const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// La primera foto ya viene en el HTML; las demás se cargan después.
const fotos = [carrusel.firstElementChild];
for (let numero = 2; numero <= TOTAL_FOTOS; numero++) {
  const foto = crear('img', { src: `/img/carrousel/${numero}.jpg`, alt: '', loading: 'lazy' });
  carrusel.append(foto);
  fotos.push(foto);
}

let actual = 0;
function siguiente() {
  fotos[actual].classList.remove('activa');
  actual = (actual + 1) % fotos.length;
  fotos[actual].classList.add('activa');
}

if (!reducirMovimiento) setInterval(siguiente, SEGUNDOS * 1000);
