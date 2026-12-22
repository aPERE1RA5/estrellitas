// Dibuja un "visual": lo que se enseña en una pregunta o en una opción.
// Tipos: texto (letras, números), emoji, color, forma, cantidad, imagen, pieza (una figurita con esa pieza del cuerpo de color) y cara (una carita).
// Para añadir un tipo nuevo, añade un caso aquí.
import { el } from './dom.js';
import { urlLetra, urlYo, urlIcono } from '../core/imagenes.js';
import { crearMini, caraDe, figuraDe } from './cuerpo.js';

const FORMAS = {
  circulo: '<circle cx="50" cy="50" r="40"/>',
  cuadrado: '<rect x="12" y="12" width="76" height="76" rx="4"/>',
  triangulo: '<polygon points="50,10 92,86 8,86" stroke-linejoin="round"/>',
  rectangulo: '<rect x="4" y="26" width="92" height="48" rx="4"/>',
  estrella: '<polygon points="50,6 62,38 96,38 68,58 78,92 50,72 22,92 32,58 4,38 38,38"/>',
  corazon: '<path d="M50 88 C20 66 6 50 6 32 C6 18 18 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C82 8 94 18 94 32 C94 50 80 66 50 88 Z"/>',
  rombo: '<polygon points="50,6 92,50 50,94 8,50"/>',
  ovalo: '<ellipse cx="50" cy="50" rx="44" ry="30"/>',
};

const COLORES_FORMA = ['#ef5350', '#42a5f5', '#66bb6a', '#ffa726', '#ab47bc', '#26c6da'];

/** Lo que se ve en una carta boca abajo: el dorso que haya subido la familia (`carta-dorso`) o la estrella de siempre. */
export const dorsoCarta = () => (urlIcono('carta-dorso') ? el('img.dorso-imagen', { src: urlIcono('carta-dorso'), alt: '', draggable: 'false' }) : '⭐');

export function crearVisual(v) {
  switch (v.tipo) {
    case 'texto': {
      // Letras y números con el estilo que subió la familia (Mis imágenes → Letras y números), si están todas.
      const t = String(v.valor);
      if (t.length <= 2 && /^[A-ZÑ0-9]+$/.test(t)) {
        const urls = [...t].map(urlLetra);
        if (urls.every(Boolean)) {
          return el(`span.visual.v-letras.n${t.length}`, { 'aria-hidden': 'true' },
            ...urls.map((u) => el('img', { src: u, alt: '', draggable: 'false' })));
        }
      }
      const caja = el(`span.visual.v-texto.largo${Math.min(String(v.valor).length, 4)}`, {}, String(v.valor));
      caja.style.setProperty('--n', String(v.valor).length); // cuántas letras: las cartas ajustan el tamaño para que quepa
      return caja;
    }
    case 'emoji':
      return el('span.visual.v-emoji', { 'aria-hidden': 'true' }, String(v.valor));
    case 'color':
      return el('span.visual.v-color', { style: { background: v.valor } });
    case 'forma': {
      const color = v.color || COLORES_FORMA[Math.floor(Math.random() * COLORES_FORMA.length)];
      return el('span.visual.v-forma', {
        html: `<svg viewBox="0 0 100 100" fill="${color}">${FORMAS[v.valor] || FORMAS.circulo}</svg>`,
      });
    }
    case 'imagen':
      // Dibujo propio subido desde la tablet (v.valor es una URL blob:).
      return el('span.visual.v-imagen', el('img', { src: v.valor, alt: '', draggable: 'false' }));
    case 'cantidad': {
      const n = Number(v.valor) || 0;
      const objeto = () => (v.imagen
        ? el('img', { src: v.imagen, alt: '', draggable: 'false' })
        : el('span', { 'aria-hidden': 'true' }, v.emoji || '⭐'));
      if (n > 10) {
        // Marcos de diez: uno lleno y otro con el resto (con huecos vacíos), como en clase.
        const marco = (llenos) => el('span.marco-diez',
          ...Array.from({ length: 10 }, (_, i) => (i < llenos ? objeto() : el('span.hueco-vacio'))));
        const caja = el(`span.visual.v-cantidad.marcos${v.imagen ? '.con-imagen' : ''}`);
        for (let resto = n; resto > 0; resto -= 10) caja.append(marco(Math.min(resto, 10)));
        return caja;
      }
      const caja = el(`span.visual.v-cantidad.n${n}${v.imagen ? '.con-imagen' : ''}`);
      for (let i = 0; i < n; i++) caja.append(objeto());
      return caja;
    }
    case 'pieza': {
      const figura = figuraDe(v.valor);
      return figura ? el('span.visual.v-pieza', crearMini(figura, v.valor, { skin: urlYo(`cuerpo-${figura}`) })) : el('span.visual.v-texto', {}, '?');
    }
    case 'cara': {
      const c = caraDe(v.valor);
      return c ? el('span.visual.v-cara', c) : el('span.visual.v-texto', {}, '?');
    }
    default:
      return el('span.visual.v-texto', {}, '?');
  }
}

