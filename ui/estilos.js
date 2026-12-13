// Hojas de estilo que no hacen falta para arrancar: se descargan con la pantalla que las usa
// (juegos.css con una sesión, el taller o los juegos en familia; adultos.css con Familia; album.css con el álbum; mesa.css con los juegos en familia).
const cargando = new Map();

/** Añade styles/<nombre>.css (una sola vez) y espera a que esté lista; si falla, sigue igual (se ve peor, pero funciona). */
export function cargarEstilos(nombre) {
  if (typeof document === 'undefined') return Promise.resolve();
  if (!cargando.has(nombre)) {
    cargando.set(nombre, new Promise((resolver) => {
      const enlace = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL(`../styles/${nombre}.css`, import.meta.url).href });
      enlace.dataset.estilos = nombre;
      enlace.addEventListener('load', resolver, { once: true });
      enlace.addEventListener('error', resolver, { once: true });
      document.head.append(enlace);
    }));
  }
  return cargando.get(nombre);
}
