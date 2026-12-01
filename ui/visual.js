// Dibuja un "visual": lo que se enseña en una pregunta o en una opción.
// Tipos: texto (letras, números), emoji, color, forma, cantidad.
// Para añadir un tipo nuevo (p. ej. "imagen"), añade un caso aquí.
import { el } from './dom.js';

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

export function crearVisual(v) {
  switch (v.tipo) {
    case 'texto':
      return el(`span.visual.v-texto.largo${Math.min(String(v.valor).length, 4)}`, {}, String(v.valor));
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
    case 'cantidad': {
      const n = Number(v.valor) || 0;
      const caja = el(`span.visual.v-cantidad.n${Math.min(n, 10)}`);
      for (let i = 0; i < n; i++) caja.append(el('span', { 'aria-hidden': 'true' }, v.emoji || '⭐'));
      return caja;
    }
    default:
      return el('span.visual.v-texto', {}, '?');
  }
}

export const TIPOS_VISUAL = ['texto', 'emoji', 'color', 'forma', 'cantidad'];
