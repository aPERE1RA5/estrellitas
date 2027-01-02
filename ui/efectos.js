// Efectos visuales ligeros para celebrar y dar vida a la app.
//
// - Solo usan transform y opacity (van fluidos en una tablet modesta) y se limpian solos.
// - Nada parpadea de golpe: todo son movimientos suaves de menos de 4 segundos.
// - Se desactivan solos si el sistema pide «reducir movimiento», o si la familia los apaga
//   en Familia → Ajustes → «Animaciones y efectos» (ajuste `animaciones`).
import { el, azar } from './dom.js';
import { ajustes } from '../core/ajustes.js';
import { particulasTema } from '../core/temporadas.js';

const CONFETI = ['⭐', '✨', '💖', '🌟', '🎀', '👑', '🦄'];
const MAX_PARTICULAS = 80; // tope para no cargar la tablet

export const hayEfectos = () =>
  ajustes().animaciones !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Capa transparente por encima de todo donde viven las partículas. */
function capa() {
  let c = document.getElementById('efectos');
  if (!c) {
    c = el('div#efectos', { 'aria-hidden': 'true' });
    document.body.append(c);
  }
  return c;
}

function centro(origen) {
  if (origen.getBoundingClientRect) {
    const r = origen.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }
  return [origen.x, origen.y];
}

function soltar(c, particula, ms) {
  c.append(particula);
  particula.addEventListener('animationend', () => particula.remove(), { once: true });
  setTimeout(() => particula.remove(), ms); // por si el navegador no avisa del final
}

/** Explosión de emojis desde un elemento (o un punto { x, y }): al acertar, al canjear… */
export function confeti(origen, { cantidad = 14, emojis = particulasTema() || CONFETI } = {}) {
  if (!origen || !hayEfectos()) return;
  const c = capa();
  const [cx, cy] = centro(origen);
  for (let i = 0; i < cantidad && c.childElementCount < MAX_PARTICULAS; i++) {
    const angulo = Math.random() * Math.PI * 2;
    const distancia = 80 + Math.random() * 150;
    const p = el('span.particula', {}, azar(emojis));
    p.style.cssText = `left:${cx}px;top:${cy}px;font-size:${18 + Math.floor(Math.random() * 20)}px;`
      + `--dx:${Math.round(Math.cos(angulo) * distancia)}px;--dy:${Math.round(Math.sin(angulo) * distancia * 0.7 - 70)}px;`
      + `--giro:${Math.round(Math.random() * 600 - 300)}deg;--t:${700 + Math.floor(Math.random() * 500)}ms`;
    soltar(c, p, 2000);
  }
}

/** Lluvia suave de estrellas por toda la pantalla (final de sesión). */
export function lluvia({ cantidad = 22, emojis = particulasTema() || ['⭐', '✨', '💖', '🌟'] } = {}) {
  if (!hayEfectos()) return;
  const c = capa();
  for (let i = 0; i < cantidad && c.childElementCount < MAX_PARTICULAS; i++) {
    const p = el('span.particula.cae', {}, azar(emojis));
    p.style.cssText = `left:${(Math.random() * 100).toFixed(1)}vw;top:-40px;font-size:${22 + Math.floor(Math.random() * 18)}px;`
      + `--giro:${Math.round(Math.random() * 360 - 180)}deg;--t:${2200 + Math.floor(Math.random() * 1800)}ms;`
      + `animation-delay:${(Math.random() * 1.2).toFixed(2)}s`;
    soltar(c, p, 5500);
  }
}

let ultimoDestello = 0;

/** Un destello pequeño donde se toca la pantalla (se limita para que no sea cansino). */
export function destello(x, y) {
  if (!hayEfectos()) return;
  const ahora = performance.now();
  if (ahora - ultimoDestello < 120) return;
  ultimoDestello = ahora;
  const c = capa();
  if (c.childElementCount >= MAX_PARTICULAS) return;
  const p = el('span.destello', {}, '✨');
  p.style.left = `${x}px`;
  p.style.top = `${y}px`;
  soltar(c, p, 1000);
}

/** Anima un elemento con la API web (no deja estilos puestos). Si no hay efectos, no hace nada. */
export function mover(nodo, fotogramas, opciones) {
  if (!nodo?.animate || !hayEfectos()) return;
  nodo.animate(fotogramas, { easing: 'ease-out', ...opciones });
}

/** Estrellas que vuelan de un sitio a otro (al comprar: de su contador a lo que compra). Se resuelve cuando llega la última. */
export function vuelan(desde, hasta, { cantidad = 14, emoji = '⭐', alLlegar } = {}) {
  if (!desde || !hasta || !hayEfectos()) return Promise.resolve();
  const c = capa();
  const [x0, y0] = centro(desde);
  const [x1, y1] = centro(hasta);
  return Promise.all(Array.from({ length: Math.min(cantidad, MAX_PARTICULAS - c.childElementCount) }, (_, i) => {
    const p = el('span.particula.vuela', {}, emoji);
    p.style.cssText = `left:${x0}px;top:${y0}px;font-size:34px;animation:none;opacity:0`;
    c.append(p);
    const alto = -90 - Math.random() * 90;
    const lado = (Math.random() - 0.5) * 120;
    const a = p.animate([
      { translate: '-50% -50%', scale: 0.6, opacity: 1 },
      { translate: `calc(-50% + ${(x1 - x0) * 0.5 + lado}px) calc(-50% + ${(y1 - y0) * 0.5 + alto}px)`, scale: 1.3, opacity: 1, offset: 0.5 },
      { translate: `calc(-50% + ${x1 - x0}px) calc(-50% + ${y1 - y0}px)`, scale: 0.7, opacity: 1 },
    ], { duration: 850, delay: i * 70, easing: 'ease-in-out', fill: 'backwards' });
    // Con la pantalla tapada la animación puede no avisar: nunca se espera más de la cuenta.
    return Promise.race([a.finished.catch(() => {}), new Promise((ok) => setTimeout(ok, 1100 + i * 70))]).then(() => { p.remove(); alLlegar?.(i); });
  }));
}
