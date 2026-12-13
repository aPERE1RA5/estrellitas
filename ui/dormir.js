// Pantalla de «a dormir»: se acabó el tiempo de juego de hoy.
// Es una despedida amable, no un castigo: el avatar duerme bajo la luna y las estrellas.
// Solo un adulto (desde Familia) puede dar más tiempo.
import { el, boton } from './dom.js';
import { dibujarAvatar } from './yo.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { urlYo } from '../core/imagenes.js';

export function pantallaDormir(raiz, { comun, avatar, abrirFamilia }) {
  const cielo = el('div.cielo', { 'aria-hidden': 'true' },
    ...Array.from({ length: 14 }, (_, i) => el('span.estrellita-cielo', {
      style: { left: `${(i * 37) % 100}%`, top: `${(i * 53) % 60}%`, animationDelay: `${(i % 5) * 0.4}s` },
    }, '✦')));

  raiz.replaceChildren(el('div.pantalla.dormir',
    cielo,
    el('header.barra', el('span'), boton('👪', abrirFamilia, { clase: 'redondo discreto', etiqueta: 'Familia (adultos)' })),
    el('main.dormir-cuerpo',
      el('div.luna', { 'aria-hidden': 'true' }, '🌙'),
      el('div.avatar-grande.dormido', { html: dibujarAvatar(avatar, { pose: 'duerme', acompanantes: false }) }),
      urlYo('estrella-duerme')
        ? el('img.estrella-duerme', { src: urlYo('estrella-duerme'), alt: '', draggable: 'false' }) // Estrellita durmiendo (imagen de la familia)
        : el('div.zzz', { 'aria-hidden': 'true' }, 'z z z'))));
  sonar('fin');
  decir(comun.dormir);
}
