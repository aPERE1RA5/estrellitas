// El taller (al final del camino del mapa): pintar libre, colorear láminas y construir con bloques, sin
// preguntas ni estrellas: es juego libre. Lo que pinta se puede guardar en su álbum («Mis cuadros»).
import { el, boton } from './dom.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { leer, escribir } from '../core/db.js';
import { guardarCuadro } from './guardado.js';
import { nuevoCuadro, favoritos, clavesFavoritos, urlImagen } from '../core/imagenes.js';
import { coleccion, pegatinaPorId } from '../core/coleccion.js';
import { pantallaPintar } from './pintar.js';
import { pantallaElegirPersonaje } from './colorear-personaje.js';
import { LAMINAS } from './laminas.js';
import { LAMINAS_DIBUJOS } from './laminas-dibujos.js';
import { crearZoom } from './zoom.js';
import { crearLamina, crearPaleta, PALETA_LIBRE, svgAImagen } from './colorear.js';
import { crearObra, crearPieza, columnaBajo, FORMAS_BLOQUE } from './bloques.js';
import { cargarEstilos } from './estilos.js';

await cargarEstilos('juegos'); // sus estilos se descargan con la pantalla (no en el arranque)

/** agotado(): ¿se ha acabado el tiempo de hoy? No corta un dibujo a medias, pero al volver al menú ya no se empieza otro. */
export function pantallaTaller(raiz, { comun, volver, alGuardar, agotado = () => false }) {
  const menu = () => (agotado() ? volver() : pantallaTaller(raiz, { comun, volver, alGuardar, agotado }));
  const guardar = async (blob) => {
    await nuevoCuadro(blob);
  };

  const COLORES = { 'taller-pintar': '#f48fb1', 'taller-colorear': '#ffb74d', 'taller-construir': '#4fc3f7', 'taller-cuadros': '#aed581', 'taller-personajes': '#ffd54f' };
  const opcion = (icono, etiqueta, accion, clase) => {
    const b = boton(icono, () => { sonar('toque'); accion(); }, { clase: `baldosa ${clase}`, etiqueta });
    b.style.setProperty('--color', COLORES[clase]);
    return b;
  };
  raiz.replaceChildren(el('div.pantalla.taller',
    el('header.barra', boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' })),
    el('main.baldosas',
      opcion('🖌️', 'Pintar', async () => {
        const claves = new Map(clavesFavoritos().map((k) => [urlImagen(k), k])); // sellos de la familia: en el borrador se guarda su clave
        const borrador = await leer('estado', 'borradorPintar').catch(() => null);
        const sellos = (await coleccion()).pegatinas.map((id) => pegatinaPorId(id)?.emoji).filter(Boolean);
        pantallaPintar(raiz, { comun, decir, sonar, volver: menu, guardar, sellos: ['⭐', '💖', ...sellos.slice(-8), ...favoritos().slice(-8)],
          borrador: { trazos: borrador?.trazos, guardar: (trazos) => escribir('estado', { trazos }, 'borradorPintar'), claveDe: (url) => claves.get(url), urlDe: urlImagen } });
      }, 'taller-pintar'),
      opcion('🖍️', 'Colorear', () => elegirLamina(raiz, { comun, volver: menu, guardar }), 'taller-colorear'),
      opcion('🧱', 'Construir', () => construirLibre(raiz, { volver: menu }), 'taller-construir'),
      opcion('🦸', 'Colorear mis personajes', () => pantallaElegirPersonaje(raiz, { comun, volver: menu, guardar, decir, sonar }), 'taller-personajes'),
      opcion('🖼️', 'Mis cuadros', () => alGuardar(), 'taller-cuadros'))));
  decir(comun.tallerIntro);
}

function elegirLamina(raiz, { comun, volver, guardar }) {
  raiz.replaceChildren(el('div.pantalla.taller',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' })),
    el('main.baldosas', ...[...LAMINAS_DIBUJOS, null, ...LAMINAS].map((l) => {
      // Las dibujadas (con su dibujo de verdad) primero; una raya las separa de las sencillas de siempre.
      if (!l) return el('hr.separador-laminas', { 'aria-hidden': 'true' });
      const b = boton(l.imagen ? el('img.mini-lamina', { src: l.imagen, alt: '', draggable: 'false' }) : l.icono,
        () => colorearLibre(raiz, { comun, lamina: l, volver: () => elegirLamina(raiz, { comun, volver, guardar }), guardar }),
        { clase: `baldosa${l.imagen ? ' con-mini' : ''}`, etiqueta: l.id });
      b.style.setProperty('--color', l.imagen ? '#fff' : '#b39ddb');
      b.dataset.lamina = l.id;
      return b;
    }))));
}

function colorearLibre(raiz, { comun, lamina, volver, guardar }) {
  let color = null;
  let modo = 'lapiz'; // lapiz (S Pen o dedo: pinta dentro de cada zona) | bote (un toque rellena la zona)
  const { lienzo, pintar, lapiz, deshacerLapiz } = crearLamina(lamina, {
    alTocar: (parte) => {
      if (modo !== 'bote') return;
      if (!color) { decir(comun.colorearElige); return; }
      pintar(parte.id, color.color);
      sonar('toque');
    },
  });
  lapiz.activo = true;
  lienzo.classList.add('modo-lapiz');
  // Acercar, alejar y mover para pintar las zonas pequeñas.
  const visor = el('div.visor-lamina');
  const mundo = el('div', lienzo);
  visor.append(mundo);
  const zoom = crearZoom(visor, mundo, { sonar });
  const paleta = crearPaleta(PALETA_LIBRE.map(([nombre, c]) => ({ id: nombre, color: c, nombre })), (c) => {
    color = c;
    lapiz.color = c.color;
    decir(c.nombre);
  });
  // Herramientas: lápiz, bote de pintura, goma, grosor y deshacer.
  const herramientas = new Map();
  const marcar = (id) => { zoom.apagarMano(); herramientas.forEach((b, k) => b.classList.toggle('elegido', k === id)); };
  const herramienta = (id, icono, etiqueta, accion) => {
    const b = boton(icono, () => { sonar('toque'); accion(); }, { clase: `herramienta${id === modo ? ' elegido' : ''}`, etiqueta });
    herramientas.set(id, b);
    return b;
  };
  const cambiarModo = (m) => { modo = m; lapiz.activo = m === 'lapiz' || m === 'goma'; lienzo.classList.toggle('modo-lapiz', lapiz.activo); marcar(m); };
  const grosores = [4, 7, 14].map((g, i) => {
    const b = boton(el('span.punto-grosor', { style: { width: `${10 + i * 10}px`, height: `${10 + i * 10}px` } }), () => {
      lapiz.grosor = g;
      grosores.forEach((x) => x.classList.toggle('elegido', x === b));
    }, { clase: `herramienta${i === 1 ? ' elegido' : ''}`, etiqueta: ['Fino', 'Mediano', 'Gordo'][i] });
    return b;
  });
  let colorAntes = null;
  const barra = el('div.herramientas-lamina',
    herramienta('lapiz', '✏️', 'Lápiz', () => { if (colorAntes) lapiz.color = colorAntes; colorAntes = null; cambiarModo('lapiz'); }),
    herramienta('bote', '🪣', 'Bote de pintura', () => cambiarModo('bote')),
    herramienta('goma', '🧽', 'Goma', () => { colorAntes ||= lapiz.color; lapiz.color = '#ffffff'; cambiarModo('goma'); }),
    ...grosores,
    boton('↩️', () => { sonar('toque'); deshacerLapiz(); }, { clase: 'herramienta', etiqueta: 'Deshacer' }),
    ...zoom.botones);
  raiz.replaceChildren(el('div.pantalla.colorear-libre',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), barra,
      boton('💾', async () => {
        await guardarCuadro(async () => guardar(await svgAImagen(lienzo)), { comun, lienzo });
      }, { clase: 'redondo verde', etiqueta: 'Guardar en mi álbum' })),
    el('main.juego-colorear', el('div.zona-trazo', visor), paleta.nodo)));
}

function construirLibre(raiz, { volver }) {
  let forma = 'cubo';
  const obra = crearObra({
    columnas: 5,
    alto: 8,
    alTocarBloque: (b, i) => {
      if (b !== obra.columnas[i].lastElementChild) return;
      b.remove();
      sonar('toque');
    },
  });
  const colores = PALETA_LIBRE.filter(([n]) => !['blanco', 'negro', 'gris'].includes(n)).slice(0, 8);
  const poner = (tipo, i) => {
    if (obra.columnas[i].childElementCount >= 8) return;
    obra.ponerBloque(i, tipo).classList.add('cae');
    sonar('toque');
  };
  const soltar = (tipo, ev, { movido }) => {
    if (!movido) {
      // Un toque: a la columna más baja (así también se puede construir sin arrastrar).
      const alturas = obra.alturas();
      return poner(tipo, alturas.indexOf(Math.min(...alturas)));
    }
    const i = columnaBajo(ev, obra.columnas, 10);
    if (i >= 0) poner(tipo, i);
  };
  const bandeja = el('div.bandeja-bloques');
  const pintarBandeja = () => bandeja.replaceChildren(...colores.map(([nombre, color]) => crearPieza({ id: nombre, color, forma }, soltar)));
  const formas = el('div.formas-bloque', ...FORMAS_BLOQUE.map((f) => {
    const b = boton(el('span.forma-muestra', crearPieza({ color: '#b0bec5', forma: f }, () => {}).firstChild), () => {
      forma = f;
      formas.querySelectorAll('.elegido').forEach((x) => x.classList.remove('elegido'));
      b.classList.add('elegido');
      pintarBandeja();
    }, { clase: `herramienta${f === forma ? ' elegido' : ''}`, etiqueta: f });
    return b;
  }));
  pintarBandeja();
  raiz.replaceChildren(el('div.pantalla.construir-libre',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), formas),
    el('main.juego-construir.libre', el('div.zona-obra', obra.nodo), el('div.pie-construir', bandeja))));
}
