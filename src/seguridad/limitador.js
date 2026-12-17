/** Limita los intentos de ingreso por dirección. */
export function crearLimitador({ maximo = 5, ventana = 15 * 60 * 1000, ahora = Date.now } = {}) {
  const registros = new Map();

  return {
    /** Cuenta el intento y devuelve false si ya se superó el máximo. */
    permitir(clave) {
      for (const [otra, registro] of registros) {
        if (ahora() - registro.desde > ventana) registros.delete(otra);
      }
      const registro = registros.get(clave) ?? { cuenta: 0, desde: ahora() };
      if (registro.cuenta >= maximo) return false;
      registro.cuenta += 1;
      registros.set(clave, registro);
      return true;
    },

    olvidar(clave) {
      registros.delete(clave);
    },
  };
}
