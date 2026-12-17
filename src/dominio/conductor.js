export const CAMPOS = Object.freeze({
  persona: Object.freeze(['rut', 'telefono', 'email', 'licencia', 'vencimientoLicencia']),
  auto: Object.freeze(['patente', 'marca', 'modelo', 'anio', 'color']),
});

const LARGO_MAXIMO = 60;

export const limpiar = (valor) =>
  String(valor ?? '')
    .trim()
    .slice(0, LARGO_MAXIMO);

/** Copia solo los campos conocidos de un grupo; lo demás se descarta. */
export const ficha = (grupo, origen) =>
  Object.fromEntries(CAMPOS[grupo].map((campo) => [campo, limpiar(origen?.[campo])]));

/** Lo que ve el tablero público: sin datos personales. */
export const vistaPublica = ({ actualizado, cola, conductores }) => ({
  actualizado,
  cola,
  conductores: conductores.map(({ movil, nombre, destacado, auto }) => ({
    movil,
    nombre,
    destacado,
    auto: ficha('auto', auto),
  })),
});
