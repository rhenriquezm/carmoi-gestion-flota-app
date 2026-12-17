export const $ = (id) => document.getElementById(id);

/** Crea un elemento. El texto se asigna con textContent: nunca se interpreta como HTML. */
export function crear(etiqueta, { clase, texto, ...propiedades } = {}, ...hijos) {
  const elemento = Object.assign(document.createElement(etiqueta), propiedades);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  elemento.append(...hijos);
  return elemento;
}
