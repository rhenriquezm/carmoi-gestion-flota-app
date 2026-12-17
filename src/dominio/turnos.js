// Reglas de la cola. No conoce ni HTTP ni la base de datos.
import { ficha, limpiar } from './conductor.js';

export class ErrorDeTurno extends Error {
  name = 'ErrorDeTurno';
}

function posicionEnCola({ cola }, movil) {
  const indice = cola.indexOf(movil);
  if (indice === -1) throw new ErrorDeTurno(`El móvil ${movil} no está en la cola.`);
  return indice;
}

// Acciones sobre un conductor que ya existe
const ACCIONES = {
  editar(estado, conductor, { nombre, persona, auto }) {
    conductor.nombre = limpiar(nombre);
    conductor.persona = ficha('persona', persona);
    conductor.auto = ficha('auto', auto);
    conductor.auto.patente = conductor.auto.patente.toUpperCase();
    return `Datos del móvil ${conductor.movil} guardados.`;
  },

  destacar(estado, conductor) {
    conductor.destacado = !conductor.destacado;
    const resultado = conductor.destacado ? 'destacado' : 'sin destacar';
    return `Móvil ${conductor.movil} ${resultado}.`;
  },

  eliminar(estado, { movil }) {
    estado.conductores = estado.conductores.filter((c) => c.movil !== movil);
    estado.cola = estado.cola.filter((m) => m !== movil);
    return `Móvil ${movil} eliminado.`;
  },

  tomar({ cola }, { movil }) {
    const indice = cola.indexOf(movil);
    if (indice !== -1) {
      throw new ErrorDeTurno(`El móvil ${movil} ya tiene turno (posición ${indice + 1}).`);
    }
    cola.push(movil);
    return `Móvil ${movil} tomó el turno ${cola.length}.`;
  },

  salir(estado, { movil }) {
    estado.cola.splice(posicionEnCola(estado, movil), 1);
    return `Móvil ${movil} salió de la cola.`;
  },

  mover(estado, { movil }, { posicion }) {
    const indice = posicionEnCola(estado, movil);
    if (!Number.isInteger(posicion)) throw new ErrorDeTurno('Posición inválida.');
    const destino = Math.min(Math.max(posicion, 1), estado.cola.length);
    estado.cola.splice(indice, 1);
    estado.cola.splice(destino - 1, 0, movil);
    return `Móvil ${movil} ahora en la posición ${destino}.`;
  },

  despachar(estado, { movil }) {
    estado.cola.splice(posicionEnCola(estado, movil), 1);
    estado.cola.push(movil);
    return `Móvil ${movil} despachado; vuelve al final de la cola.`;
  },
};

function registrar(estado, movil, nombre) {
  estado.conductores.push({
    movil,
    nombre: limpiar(nombre),
    destacado: false,
    persona: ficha('persona'),
    auto: ficha('auto'),
  });
  estado.conductores.sort((a, b) => a.movil - b.movil);
  return `Móvil ${movil} registrado.`;
}

/** Modifica `estado` según la petición y devuelve el mensaje para el usuario. */
export function aplicarAccion(estado, peticion) {
  const { accion, movil } = peticion ?? {};
  if (!Number.isInteger(movil) || movil < 1 || movil > 9999) {
    throw new ErrorDeTurno('El número de móvil debe estar entre 1 y 9999.');
  }
  const conductor = estado.conductores.find((c) => c.movil === movil);

  if (accion === 'registrar') {
    if (conductor) throw new ErrorDeTurno(`El móvil ${movil} ya está registrado.`);
    return registrar(estado, movil, peticion.nombre);
  }

  if (!conductor) throw new ErrorDeTurno(`El móvil ${movil} no está registrado.`);
  if (!Object.hasOwn(ACCIONES, accion)) throw new ErrorDeTurno('Acción desconocida.');
  return ACCIONES[accion](estado, conductor, peticion);
}
