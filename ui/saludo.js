// Primer contacto: una pequeña visita guiada (sin nada que leer: su dibujo, escenas animadas, iconos y voz).
// Hola → el mapa → los juegos → los niveles → estrellas y premios → la tienda → ¡vamos!
// Es solo la primera vez (en Familia se puede ver de nuevo, o reactivarla).
import { el, boton, esperar, animar } from './dom.js';
import { decir, callar } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { dibujarAvatar } from './yo.js';
import { cargarEstilos } from './estilos.js';
import { confeti, hayEfectos } from './efectos.js';

const ISLAS = [['🔤', '#ff8a65'], ['🔢', '#4fc3f7'], ['🔷', '#ba68c8'], ['🧩', '#81c784'], ['🐾', '#ffd54f'], ['🎨', '#f06292']];

/** Cada paso: su frase, si ella se ve grande o pequeña, y su escena (todo se anima solo, con `--i` para escalonar). */
const PASOS = [
  { frase: 'saludoAvatar', grande: true, escena: () => null },
  { frase: 'saludoMapa', escena: () => el('div.tour-mapa',
    el('div.tour-camino', { 'aria-hidden': 'true' }),
    ...ISLAS.map(([icono, color], i) => el('span.tour-isla', { style: { '--i': i, '--color': color } }, el('span.tour-isla-icono', icono)))) },
  { frase: 'saludoJuegos', escena: () => el('div.tour-juegos',
    ...['🎈', '🧩', '🔢'].map((e, i) => el('span.tour-juego', { style: { '--i': i } }, e)),
    el('span.tour-dedo', { 'aria-hidden': 'true' }, '👆')) },
  { frase: 'saludoNiveles', escena: () => el('div.tour-niveles',
    ...[1, 2, 3, 4].map((n) => el('div.tour-nivel', { style: { '--i': n - 1, '--alto': `${n * 22}%` } },
      el('span.tour-nivel-estrella', n < 4 ? '⭐' : '🌟'),
      el('span.tour-escalon', String(n))))) },
  { frase: 'saludoPremios', escena: () => el('div.tour-premios',
    el('div.tour-lluvia', { 'aria-hidden': 'true' }, ...[0, 1, 2, 3, 4].map((i) => el('span', { style: { '--i': i } }, '⭐'))),
    el('div.tour-album', ...['🦄', '🐱', '🧁', '🏆'].map((e, i) => el('span.tour-pegatina', { style: { '--i': i + 2 } }, e)))) },
  { frase: 'saludoTienda', escena: () => el('div.saludo-tienda', { 'aria-hidden': 'true' },
    ...['👗', '🐾', '✨', '⭐'].map((e, i) => el('span.tour-pop', { style: { '--i': i } }, e))) },
  { frase: 'saludoVamos', grande: true, final: true, escena: () => null },
];

export async function pantallaSaludo(raiz, { comun, avatar, terminado }) {
  await cargarEstilos('saludo');
  const figura = el('div.avatar-grande.saludo-figura', { html: dibujarAvatar(avatar, { pose: 'saluda' }) });
  const escena = el('div.saludo-paso');
  const puntos = el('div.tour-puntos', { 'aria-hidden': 'true' }, ...PASOS.map(() => el('span')));
  const cuerpo = el('main.saludo-cuerpo', figura, escena);
  let fase = 0;
  let cancelado = false;

  const seguir = boton('▶️', async () => {
    sonar('toque');
    if (fase >= PASOS.length - 1) { callar(); cancelado = true; return terminado(); }
    entrar(fase + 1);
  }, { clase: 'grande verde latiendo saludo-seguir', etiqueta: 'Seguir' });

  async function entrar(n) {
    fase = n;
    const paso = PASOS[n];
    const miFase = n;
    [...puntos.children].forEach((p, i) => p.classList.toggle('hecho', i <= n));
    cuerpo.classList.toggle('compacto', !paso.grande);
    escena.replaceChildren(...[paso.escena()].filter(Boolean));
    animar(figura, 'salta');
    if (n > 0) seguir.classList.add('oculto'); // espera a que acabe de hablar (la primera vez ya está a la vista)
    if (paso.final) {
      seguir.replaceChildren('¡Vamos!');
      seguir.setAttribute('aria-label', 'Vamos');
      if (hayEfectos()) confeti(figura, { cantidad: 18 });
    }
    await decir(comun[paso.frase]).catch(() => {});
    if (cancelado || fase !== miFase) return;
    await esperar(250);
    if (!cancelado && fase === miFase) seguir.classList.remove('oculto');
  }

  raiz.replaceChildren(el('div.pantalla.saludo', cuerpo, el('div.saludo-pie', puntos, seguir)));
  entrar(0);
}
