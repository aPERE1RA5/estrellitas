// Estrellita, la mascota de la app: una estrella con cara, bracitos y un lazo, dibujada y animada con SVG y CSS.
//
// Estados (clase en el elemento; las animaciones están en styles/app.css):
//   idle     flota suavemente y parpadea (siempre)
//   saluda   además levanta y baja un brazo, saludando
//   feliz    salta dos veces con la boca abierta y brillos alrededor (cuando acierta o se la toca)
//   pensando se ladea un poco con la boquita pequeña
// Todo se apaga con «Animaciones y efectos» (Familia) o «reducir movimiento»: queda quieta pero se ve igual.
import { el } from './dom.js';
import { accesorioMascota } from './temas.js';
import { urlYo } from '../core/imagenes.js';
import { temaActual } from '../core/temporadas.js';

let cuenta = 0;

/** Puntos de una estrella de cinco puntas (ext = radio de las puntas, int = radio de las hendiduras). */
function estrella(cx, cy, ext, int) {
  return Array.from({ length: 10 }, (_, k) => {
    const r = k % 2 ? int : ext;
    const a = ((-90 + 36 * k) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const BRILLO = 'M0 -9 Q1.6 -1.6 9 0 Q1.6 1.6 0 9 Q-1.6 1.6 -9 0 Q-1.6 -1.6 0 -9Z';

function dibujo(n) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="mc${n}" cx="0.38" cy="0.28" r="0.85">
      <stop offset="0" stop-color="#fff7b8"/><stop offset="0.55" stop-color="#ffd54a"/><stop offset="1" stop-color="#ffae00"/>
    </radialGradient>
  </defs>
  <ellipse class="m-sombra" cx="100" cy="186" rx="44" ry="7" fill="rgba(61,53,87,0.16)"/>
  <g class="m-cuerpo">
    <g class="m-brazo m-brazo-i"><path d="M66 124 Q46 128 34 144" stroke="#f5a400" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="32" cy="146" r="9" fill="#ffd54a" stroke="#f5a400" stroke-width="4"/></g>
    <g class="m-brazo m-brazo-d"><path d="M134 124 Q154 128 166 144" stroke="#f5a400" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="168" cy="146" r="9" fill="#ffd54a" stroke="#f5a400" stroke-width="4"/></g>
    <polygon points="${estrella(100, 108, 82, 40)}" fill="url(#mc${n})" stroke="#f5a400" stroke-width="11" stroke-linejoin="round"/>
    <path d="M64 80 Q76 62 94 58" stroke="#fffbe0" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.85"/>
    <g class="m-ojos"><ellipse cx="82" cy="104" rx="9" ry="11.5" fill="#3d3557"/><ellipse cx="118" cy="104" rx="9" ry="11.5" fill="#3d3557"/>
      <circle cx="85" cy="100" r="3.4" fill="#fff"/><circle cx="121" cy="100" r="3.4" fill="#fff"/></g>
    <ellipse cx="66" cy="124" rx="9.5" ry="6" fill="#ff8fb3" opacity="0.7"/><ellipse cx="134" cy="124" rx="9.5" ry="6" fill="#ff8fb3" opacity="0.7"/>
    <path class="m-boca" d="M88 126 Q100 139 112 126" stroke="#7a3b2e" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g class="m-boca-feliz"><path d="M85 123 Q100 152 115 123Z" fill="#7a3b2e"/><ellipse cx="100" cy="138" rx="8" ry="5" fill="#ff7a9a"/></g>
    <g class="m-boca-pensando"><ellipse cx="100" cy="131" rx="5" ry="6" fill="#7a3b2e"/></g>
    <g class="m-lazo"><path d="M52 58 L32 44 L34 72Z" fill="#ff5fa2"/><path d="M52 58 L72 42 L72 70Z" fill="#ff5fa2"/><circle cx="52" cy="58" r="8" fill="#e0408a"/></g>
  ${accesorioMascota()}</g>
  <g class="m-brillos" fill="#fff2a0" stroke="#ffc928" stroke-width="1.2">
    <path class="m-b1" transform="translate(20 52) scale(1.1)" d="${BRILLO}"/>
    <path class="m-b2" transform="translate(182 40) scale(1.4)" d="${BRILLO}"/>
    <path class="m-b3" transform="translate(176 170) scale(1)" d="${BRILLO}"/>
    <path class="m-b4" transform="translate(24 168) scale(1.2)" d="${BRILLO}"/>
  </g>
</svg>`;
}

// Parpadeo: un solo temporizador para todas las Estrellitas y avatares en pantalla (cada ~4,5 s, un instante). Ver la nota de rendimiento
// en styles/app.css: una animación infinita dentro del dibujo hacía repintarlo en cada fotograma.
function vigilarParpadeo() {
  setInterval(() => {
    const todas = document.querySelectorAll('.mascota.idle, .avatar-grande:not(.dormido), .avatar-companero');
    if (!todas.length || document.hidden) return;
    todas.forEach((m) => {
      m.classList.add('parpadea');
      setTimeout(() => m.classList.remove('parpadea'), 300);
    });
  }, 4500);
}

if (typeof document !== 'undefined') vigilarParpadeo(); // al cargar el módulo (se carga al arrancar); en las pruebas de Node no hay página

// Si la familia ha subido las imágenes de Estrellita (Mis imágenes → ⭐ Estrellita), se ven en lugar del dibujo de la app.
// Con tema de temporada, tranquila y saludando llevan su accesorio (estrella-<tema>). Los estados sin imagen usan la tranquila.
const CLASE_SVG = { celebra: 'feliz', duerme: 'idle' }; // el dibujo de la app solo conoce idle, saluda, feliz y pensando
function imagenDe(estado) {
  const tema = temaActual();
  if ((estado === 'idle' || estado === 'saluda') && tema && urlYo(`estrella-${tema}`)) return urlYo(`estrella-${tema}`);
  const por = estado === 'celebra' ? ['celebra', 'feliz'] : [estado];
  for (const e of [...por, 'idle']) if (urlYo(`estrella-${e}`)) return urlYo(`estrella-${e}`);
  return null;
}
const imgHtml = (url) => `<img class="m-img" src="${url}" alt="" draggable="false" decoding="async">`;

/** Crea a Estrellita. `tam` = ancho (cualquier medida CSS); `estado`: idle | saluda | feliz | pensando | duerme | celebra. */
export function crearMascota({ estado = 'idle', tam = '160px' } = {}) {
  const url = imagenDe(estado);
  const m = el('span.mascota', { role: 'img', 'aria-label': 'Estrellita', html: url ? imgHtml(url) : dibujo(++cuenta) });
  m.style.setProperty('--m', tam);
  if (url) m.classList.add('con-imagen');
  m.classList.add(url ? estado : (CLASE_SVG[estado] || estado));
  return m;
}

/** Cambia su estado (y, si se indica, vuelve a otro pasado un rato). */
export function estadoMascota(m, estado, { volverA = 'idle', ms = 1500 } = {}) {
  m.classList.remove('idle', 'saluda', 'feliz', 'pensando', 'duerme', 'celebra');
  void m.offsetWidth; // reinicia las animaciones
  if (m.classList.contains('con-imagen')) {
    const url = imagenDe(estado);
    const img = m.querySelector('.m-img');
    if (img && url && img.getAttribute('src') !== url) img.src = url;
    m.classList.add(estado);
  } else m.classList.add(CLASE_SVG[estado] || estado);
  clearTimeout(m._volver);
  if (estado !== volverA) m._volver = setTimeout(() => estadoMascota(m, volverA), ms);
}

/** Se pone contenta: salta y le salen brillos. */
export const alegrar = (m) => estadoMascota(m, 'feliz', { volverA: 'idle', ms: 1500 });
