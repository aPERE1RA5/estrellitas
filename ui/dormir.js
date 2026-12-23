// Pantalla de «a dormir»: se acabó el tiempo de juego de hoy.
// Es una despedida amable, no un castigo: ella, en pijama y con su peluche (imagen «duerme» de la familia), bajo la luna y las
// estrellas, lleve el look que lleve. Sin esa imagen, su avatar.
// Solo un adulto (desde Familia) puede dar más tiempo. `puertas`: las zonas que la familia dejó sin límite, que siguen abiertas.
import { el, boton } from './dom.js';
import { dibujarAvatar } from './yo.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { urlYo, urlFondo } from '../core/imagenes.js';

export function pantallaDormir(raiz, { comun, avatar, abrirFamilia, puertas = [] }) {
  const cielo = el('div.cielo', { 'aria-hidden': 'true' },
    ...Array.from({ length: 14 }, (_, i) => el('span.estrellita-cielo', {
      style: { left: `${(i * 37) % 100}%`, top: `${(i * 53) % 60}%`, animationDelay: `${(i % 5) * 0.4}s` },
    }, '✦')));

  const fondo = urlFondo('dormir');
  raiz.replaceChildren(el('div.pantalla.dormir', fondo ? { style: { background: `center / cover url("${fondo}")` } } : {},
    fondo ? null : cielo,
    el('header.barra', el('span'), boton('👪', abrirFamilia, { clase: 'redondo discreto', etiqueta: 'Familia (adultos)' })),
    el('main.dormir-cuerpo',
      fondo ? null : el('div.luna', { 'aria-hidden': 'true' }, '🌙'),
      urlYo('duerme')
        ? el('img.nina-duerme', { src: urlYo('duerme'), alt: '', draggable: 'false' })
        : el('div.avatar-grande.dormido', { html: dibujarAvatar(avatar, { pose: 'duerme', acompanantes: false }) }),
      urlYo('estrella-duerme')
        ? el('img.estrella-duerme', { src: urlYo('estrella-duerme'), alt: '', draggable: 'false' }) // Estrellita durmiendo (imagen de la familia)
        : el('div.zzz', { 'aria-hidden': 'true' }, 'z z z'),
      puertas.length ? el('nav.puertas-dormir', {}, ...puertas.map((z) => boton(z.icono, z.abrir, { clase: 'redondo', etiqueta: z.etiqueta }))) : null)));
  sonar('fin');
  decir(comun.dormir);
}
