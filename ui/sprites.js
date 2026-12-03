// Dibujos tipo cartoon para los temas de temporada: contorno grueso y redondeado, colores vivos y un brillo blanco.
// Son SVG hechos a mano (originales, sin imágenes ni licencias de nadie) en una caja de 100 × 100.
// `sprite('calabaza')` devuelve el SVG como texto; `SPRITES` lista los nombres disponibles.
// Para añadir uno: una función que devuelva `dib(...)` y su nombre en SPRITES.

const TINTA = '#3d3557';
const dib = (contenido, { contorno = true } = {}) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`
  + `<g ${contorno ? `stroke="${TINTA}" stroke-width="3.2" ` : ''}stroke-linejoin="round" stroke-linecap="round">${contenido}</g></svg>`;
const brillo = (d, o = 0.55) => `<path d="${d}" fill="#fff" stroke="none" opacity="${o}"/>`;
const punto = (x, y, r, c, contorno = false) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${contorno ? '' : ' stroke="none"'}/>`;

/** Puntos de una estrella de cinco puntas. */
export function puntosEstrella(cx, cy, R, r) {
  return Array.from({ length: 10 }, (_, k) => {
    const rad = k % 2 ? r : R;
    const a = ((-90 + 36 * k) * Math.PI) / 180;
    return `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

/** Una hoja (se usa también en la mascota): centro en (50, 50), caja de 100. */
export const hojaForma = (color, vena = '#7a3b12') => `<path d="M50 6C80 26 86 60 50 94C14 60 20 26 50 6Z" fill="${color}"/>`
  + `<path d="M50 24V94M50 46L35 34M50 60L66 47M50 74L36 63" fill="none" stroke="${vena}" stroke-width="2.6"/>`;

const flor = (petalo, petalo2) => dib(
  `<path d="M50 52V94" fill="none" stroke="#2f9140" stroke-width="5"/>`
  + `<path d="M50 84C34 84 26 74 26 66C40 66 48 72 50 84Z" fill="#5cc46a"/><path d="M50 78C66 78 74 68 74 60C60 60 52 66 50 78Z" fill="#4db85c"/>`
  + [0, 60, 120, 180, 240, 300].map((g, k) => {
    const a = ((g - 90) * Math.PI) / 180;
    return `<circle cx="${(50 + 18 * Math.cos(a)).toFixed(1)}" cy="${(32 + 18 * Math.sin(a)).toFixed(1)}" r="12" fill="${k % 2 ? petalo2 : petalo}"/>`;
  }).join('')
  + `<circle cx="50" cy="32" r="11" fill="#ffd23f"/>${punto(46, 28, 3, '#fff3b0')}`);

const globo = (c, c2) => dib(
  `<path d="M50 76Q38 86 52 96" fill="none"/><ellipse cx="50" cy="38" rx="25" ry="31" fill="${c}"/><polygon points="45,69 55,69 50,77" fill="${c2}"/>`
  + brillo('M34 24C36 16 44 12 50 12C42 18 38 28 38 40C32 36 30 30 34 24Z', 0.6));

const hoja = (color) => dib(hojaForma(color));

const copoRaya = (g) => `<path d="M50 10V90" transform="rotate(${g} 50 50)"/>`
  + `<path d="M50 24L40 14M50 24L60 14M50 76L40 86M50 76L60 86" transform="rotate(${g} 50 50)"/>`;

export const SPRITES = {
  arbol: () => dib(
    `<rect x="42" y="84" width="16" height="12" rx="3" fill="#a0693b"/>`
    + `<polygon points="50,44 86,88 14,88" fill="#2e9d4f"/><polygon points="50,28 78,66 22,66" fill="#3bb35c"/><polygon points="50,14 71,44 29,44" fill="#4cc96b"/>`
    + `<polygon points="${puntosEstrella(50, 10, 10, 4.4)}" fill="#ffd23f"/>`
    + punto(40, 78, 4.6, '#e53935', true) + punto(62, 80, 4.6, '#4fc3f7', true) + punto(50, 56, 4.6, '#ffd23f', true)
    + punto(37, 56, 4, '#ff6fa5', true) + punto(60, 36, 3.8, '#e53935', true)),

  pinoNevado: () => dib(
    `<rect x="42" y="84" width="16" height="12" rx="3" fill="#a0693b"/>`
    + `<polygon points="50,44 86,88 14,88" fill="#2a8f48"/><polygon points="50,28 78,66 22,66" fill="#34a653"/><polygon points="50,12 71,44 29,44" fill="#40bb60"/>`
    + `<path d="M50 12L38 30Q44 34 50 30Q56 34 62 30Z" fill="#fff"/><path d="M36 50L26 66Q36 70 42 62Q50 70 58 62Q64 70 74 66L64 50Q50 56 36 50Z" fill="#fff"/>`
    + `<path d="M22 78L16 88H84L78 78Q66 84 58 78Q50 86 42 78Q34 84 22 78Z" fill="#fff"/>`),

  regalo: () => dib(
    `<rect x="20" y="46" width="60" height="44" rx="5" fill="#e53935"/><rect x="15" y="36" width="70" height="16" rx="5" fill="#ef5350"/>`
    + `<rect x="44" y="36" width="12" height="54" fill="#ffca28"/>`
    + `<path d="M50 36C34 36 26 22 34 17C43 12 50 26 50 36Z" fill="#ffca28"/><path d="M50 36C66 36 74 22 66 17C57 12 50 26 50 36Z" fill="#ffca28"/>${punto(50, 36, 5, '#ffb300', true)}`
    + brillo('M24 52H30V84H24Z', 0.35)),

  muneco: () => dib(
    `<path d="M30 70L12 56M70 70L88 56" fill="none" stroke="#8d5524" stroke-width="4.5"/>`
    + `<circle cx="50" cy="76" r="22" fill="#fff"/><circle cx="50" cy="44" r="17" fill="#fff"/>`
    + `<rect x="36" y="24" width="28" height="8" rx="3" fill="#3d3557"/><rect x="40" y="10" width="20" height="18" rx="3" fill="#3d3557"/><rect x="40" y="22" width="20" height="4" fill="#e53935" stroke="none"/>`
    + `<polygon points="50,44 66,47 50,51" fill="#ff8f1f"/>${punto(43, 40, 2.6, TINTA)}${punto(57, 40, 2.6, TINTA)}${punto(36, 48, 3.6, '#ffb3c6')}${punto(64, 48, 3.6, '#ffb3c6')}`
    + `<rect x="33" y="57" width="34" height="9" rx="4.5" fill="#e53935"/><rect x="58" y="62" width="9" height="20" rx="4" fill="#e53935"/>`
    + `${punto(50, 76, 2.8, TINTA)}${punto(50, 87, 2.8, TINTA)}` + brillo('M36 64C32 72 32 82 36 90C28 84 28 72 36 64Z', 0.5)),

  copo: () => dib(`<g fill="none" stroke="#8ecbf2" stroke-width="5">${copoRaya(0)}${copoRaya(60)}${copoRaya(120)}</g>${punto(50, 50, 6, '#fff', false)}`, { contorno: false }),

  calabaza: () => dib(
    `<path d="M46 30Q46 16 58 12L62 20Q56 22 55 32Z" fill="#5a9a2e"/>`
    + `<ellipse cx="50" cy="58" rx="40" ry="31" fill="#ff8f1f"/><ellipse cx="30" cy="58" rx="16" ry="30" fill="#ffa940"/><ellipse cx="70" cy="58" rx="16" ry="30" fill="#ffa940"/><ellipse cx="50" cy="58" rx="14" ry="31" fill="#ff8f1f"/>`
    + `<polygon points="30,54 40,43 48,55" fill="#ffe08a"/><polygon points="52,55 60,43 70,54" fill="#ffe08a"/>`
    + `<path d="M32 68Q50 86 68 68L61 66L57 73L50 66L43 73L39 66Z" fill="#ffe08a"/>` + brillo('M18 48C20 38 28 32 36 30C28 36 24 44 24 54Z', 0.45)),

  fantasma: () => dib(
    `<path d="M22 88V46C22 24 34 12 50 12C66 12 78 24 78 46V88L69 79L60 88L50 79L40 88L31 79Z" fill="#fff"/>`
    + `<ellipse cx="40" cy="44" rx="4.6" ry="7" fill="${TINTA}"/><ellipse cx="60" cy="44" rx="4.6" ry="7" fill="${TINTA}"/><ellipse cx="50" cy="60" rx="6" ry="7.5" fill="${TINTA}"/>`
    + `${punto(30, 56, 4.4, '#ffb3d1')}${punto(70, 56, 4.4, '#ffb3d1')}` + brillo('M30 26C34 18 40 16 44 15C36 20 32 30 32 42Z', 0.7)),

  luna: () => dib(
    `<path d="M64 8A42 42 0 1 0 92 66A33 33 0 1 1 64 8Z" fill="#ffe27a"/>${punto(30, 44, 5, '#f4c94a', true)}${punto(40, 70, 4, '#f4c94a', true)}${punto(50, 30, 3, '#f4c94a', true)}`
    + `<polygon points="${puntosEstrella(80, 28, 8, 3.4)}" fill="#ffe27a"/><polygon points="${puntosEstrella(88, 52, 5.5, 2.4)}" fill="#ffe27a"/>`),

  murcielago: () => dib(
    `<path d="M50 40C42 30 30 30 6 40C14 42 16 50 22 56C28 52 34 54 38 60C42 56 46 58 50 66Z" fill="#5a478a"/>`
    + `<path d="M50 40C58 30 70 30 94 40C86 42 84 50 78 56C72 52 66 54 62 60C58 56 54 58 50 66Z" fill="#5a478a"/>`
    + `<ellipse cx="50" cy="52" rx="9" ry="15" fill="#4b3a73"/><circle cx="50" cy="36" r="10" fill="#4b3a73"/>`
    + `<polygon points="42,30 40,18 48,26" fill="#4b3a73"/><polygon points="58,30 60,18 52,26" fill="#4b3a73"/>`
    + `${punto(46, 36, 2.6, '#fff')}${punto(54, 36, 2.6, '#fff')}<polygon points="47,43 49,47 51,43" fill="#fff" stroke="none"/><polygon points="51,43 53,47 55,43" fill="#fff" stroke="none"/>`),

  caramelo: () => dib(
    `<polygon points="30,50 8,36 8,64" fill="#ffb3d1"/><polygon points="70,50 92,36 92,64" fill="#ffb3d1"/>`
    + `<circle cx="50" cy="50" r="23" fill="#ff6fa5"/><path d="M36 34Q52 50 40 68" fill="none" stroke="#fff" stroke-width="6"/><path d="M52 29Q68 48 58 72" fill="none" stroke="#fff" stroke-width="6"/>`),

  hojaNaranja: () => hoja('#f08a24'),
  hojaRoja: () => hoja('#d9442b'),
  hojaAmarilla: () => hoja('#f4b73a'),

  seta: () => dib(
    `<path d="M36 60H64V84Q64 94 50 94Q36 94 36 84Z" fill="#fff3dc"/><path d="M8 62C8 26 28 10 50 10C72 10 92 26 92 62Z" fill="#e53935"/>`
    + `${punto(30, 40, 7, '#fff', true)}${punto(56, 26, 6, '#fff', true)}${punto(72, 46, 7, '#fff', true)}${punto(46, 50, 5, '#fff', true)}` + brillo('M18 44C20 30 30 20 40 16C32 26 28 36 28 50Z', 0.4)),

  arbolOtono: () => dib(
    `<path d="M43 94L46 56H54L57 94Z" fill="#8d5a2b"/>`
    + `<circle cx="32" cy="46" r="20" fill="#e8741a"/><circle cx="68" cy="46" r="20" fill="#d9442b"/><circle cx="50" cy="28" r="22" fill="#f4b73a"/><circle cx="50" cy="52" r="20" fill="#f08a24"/>`
    + brillo('M40 18C44 12 50 10 56 10C48 14 44 20 42 28Z', 0.55) + punto(26, 70, 3, '#f4b73a') + punto(78, 72, 3, '#f08a24')),

  paraguas: () => dib(
    `<path d="M50 50V84Q50 94 40 94" fill="none" stroke="${TINTA}" stroke-width="5"/>`
    + `<path d="M8 52C8 24 30 8 50 8C70 8 92 24 92 52C84 46 76 46 70 52C64 46 56 46 50 52C44 46 36 46 30 52C24 46 16 46 8 52Z" fill="#e8446b"/>`
    + `<path d="M50 8V52M30 14Q24 36 30 52M70 14Q76 36 70 52" fill="none" stroke="#fff" stroke-width="3"/>`),

  florRosa: () => flor('#ff7fb0', '#ffa6c9'),
  florAzul: () => flor('#7e8bff', '#a9b2ff'),
  florAmarilla: () => flor('#ffc928', '#ffe27a'),

  mariposa: () => dib(
    `<path d="M50 48C34 10 4 16 8 42C10 54 36 54 50 48Z" fill="#ff7fb0"/><path d="M50 48C66 10 96 16 92 42C90 54 64 54 50 48Z" fill="#ff7fb0"/>`
    + `<path d="M50 54C34 56 14 64 22 82C32 92 46 72 50 54Z" fill="#b388ff"/><path d="M50 54C66 56 86 64 78 82C68 92 54 72 50 54Z" fill="#b388ff"/>`
    + `${punto(24, 36, 6, '#fff', true)}${punto(76, 36, 6, '#fff', true)}<ellipse cx="50" cy="56" rx="4.6" ry="19" fill="${TINTA}"/>`
    + `<path d="M48 38Q42 22 33 20M52 38Q58 22 67 20" fill="none"/>`),

  sol: () => dib(
    Array.from({ length: 10 }, (_, k) => {
      const a = (k * 36 * Math.PI) / 180;
      return `<path d="M${(50 + 31 * Math.cos(a)).toFixed(1)} ${(50 + 31 * Math.sin(a)).toFixed(1)}L${(50 + 44 * Math.cos(a)).toFixed(1)} ${(50 + 44 * Math.sin(a)).toFixed(1)}" fill="none" stroke="#ffb300" stroke-width="6"/>`;
    }).join('')
    + `<circle cx="50" cy="50" r="26" fill="#ffd23f"/>${punto(41, 46, 3, TINTA)}${punto(59, 46, 3, TINTA)}`
    + `<path d="M40 57Q50 68 60 57" fill="none" stroke-width="3"/>${punto(35, 56, 4.6, '#ff9e80')}${punto(65, 56, 4.6, '#ff9e80')}` + brillo('M34 34C38 28 44 25 50 25C42 29 38 34 36 42Z', 0.7)),

  nube: () => dib(
    `<path d="M24 78C6 78 4 54 24 52C24 34 48 28 58 42C66 30 90 36 84 56C100 56 100 78 82 78Z" fill="#fff"/>` + brillo('M30 50C32 42 40 36 48 36C40 42 38 48 38 54Z', 0.0)),

  palmera: () => dib(
    `<path d="M43 94Q48 62 54 36L63 38Q60 66 59 94Z" fill="#b9783c"/>`
    + `<path d="M58 36C40 18 20 24 8 44C28 34 44 40 58 36Z" fill="#3bb35c"/><path d="M58 36C60 14 78 6 94 14C80 18 72 30 58 36Z" fill="#2e9d4f"/>`
    + `<path d="M58 36C78 30 94 42 96 60C84 48 70 44 58 36Z" fill="#3bb35c"/><path d="M58 36C44 46 32 60 36 76C44 60 52 52 58 36Z" fill="#2e9d4f"/>`
    + `${punto(55, 42, 5.5, '#7a4a21', true)}${punto(65, 42, 5.5, '#7a4a21', true)}`),

  helado: () => dib(
    `<polygon points="28,52 72,52 50,96" fill="#f3b562"/><path d="M36 62L56 82M46 56L62 72M64 56L44 80M54 56L38 72" fill="none" stroke="#d58a2f" stroke-width="2"/>`
    + `<circle cx="50" cy="34" r="23" fill="#ff9ec7"/>`
    + `<path d="M26 44H74C74 56 66 54 62 60C58 52 54 62 50 56C46 62 40 52 36 60C32 54 26 56 26 44Z" fill="#ff7fb0"/>`
    + `${punto(50, 10, 6.4, '#e53935', true)}<path d="M50 8Q54 -2 60 0" fill="none"/>` + brillo('M34 26C36 18 42 14 48 13C40 18 38 24 38 32Z', 0.7)),

  sombrilla: () => dib(
    `<path d="M50 50V94" fill="none" stroke="#a0693b" stroke-width="5"/>`
    + `<path d="M6 52C8 24 32 8 50 8C68 8 92 24 94 52Z" fill="#ff5f6d"/><polygon points="50,8 28,50 52,50" fill="#fff" stroke="none"/><polygon points="50,8 73,50 52,50" fill="#fff" stroke="none"/>`
    + `<path d="M6 52C8 24 32 8 50 8C68 8 92 24 94 52Z" fill="none"/>` + `<path d="M50 8L28 50M50 8L73 50M50 8V50" fill="none" stroke-width="2.4"/>`),

  estrellaMar: () => dib(
    `<polygon points="${puntosEstrella(50, 54, 44, 19)}" fill="#ff9a5c"/>${punto(50, 54, 4, '#ffd9b8')}${punto(50, 30, 3, '#ffd9b8')}${punto(70, 46, 3, '#ffd9b8')}${punto(30, 46, 3, '#ffd9b8')}${punto(40, 72, 3, '#ffd9b8')}${punto(60, 72, 3, '#ffd9b8')}`),

  estrella: () => dib(
    `<polygon points="${puntosEstrella(50, 54, 44, 21)}" fill="#ffd23f"/>${punto(40, 52, 2.8, TINTA)}${punto(60, 52, 2.8, TINTA)}<path d="M42 62Q50 70 58 62" fill="none" stroke-width="2.8"/>`
    + `${punto(34, 60, 4, '#ff9e80')}${punto(66, 60, 4, '#ff9e80')}` + brillo('M38 36C42 28 46 22 50 18C48 28 46 34 44 42Z', 0.6)),

  globoRosa: () => globo('#ff6fa5', '#e0408a'),
  globoAzul: () => globo('#4fc3f7', '#1e88e5'),
  globoAmarillo: () => globo('#ffd23f', '#ffb300'),

  sombreroFiesta: () => dib(
    `<polygon points="50,12 82,88 18,88" fill="#ab47bc"/><polygon points="45,26 55,26 61,42 39,42" fill="#ffd23f"/><polygon points="36,54 64,54 70,70 30,70" fill="#4fc3f7"/>`
    + `${punto(46, 80, 3, '#ffd23f')}${punto(60, 82, 3, '#ffd23f')}${punto(34, 80, 3, '#ff6fa5')}<circle cx="50" cy="11" r="9" fill="#ff6fa5"/>` + brillo('M34 70L46 24L44 30L38 60Z', 0.4)),

  antifaz: () => dib(
    `<path d="M8 42C20 30 40 40 50 42C60 40 80 30 92 42C94 60 80 72 66 68C58 66 54 58 50 58C46 58 42 66 34 68C20 72 6 60 8 42Z" fill="#7e57c2"/>`
    + `<ellipse cx="30" cy="52" rx="10" ry="7.5" fill="#fff8e7"/><ellipse cx="70" cy="52" rx="10" ry="7.5" fill="#fff8e7"/>`
    + `<path d="M84 36C100 20 96 6 82 4C84 14 78 22 72 30Z" fill="#ff6fa5"/>${punto(18, 40, 2.8, '#ffd23f')}${punto(50, 48, 3, '#ffd23f')}${punto(82, 42, 2.8, '#ffd23f')}`),

  lapiz: () => dib(
    `<g transform="rotate(32 50 50)"><rect x="37" y="6" width="26" height="64" fill="#ffd23f"/><polygon points="37,70 63,70 50,94" fill="#f3d7b0"/><polygon points="44,83 56,83 50,94" fill="${TINTA}"/>`
    + `<rect x="37" y="6" width="26" height="12" rx="4" fill="#ff6fa5"/><rect x="37" y="18" width="26" height="6" fill="#b0bec5"/><path d="M50 26V68" fill="none" stroke="#f0b400" stroke-width="2.4"/></g>`),

  libro: () => dib(
    `<path d="M6 30V84C20 78 36 78 50 88C64 78 80 78 94 84V30Z" fill="#4fc3f7"/>`
    + `<path d="M50 28C36 18 22 20 10 26V78C22 72 36 72 50 82C64 72 78 72 90 78V26C78 20 64 18 50 28Z" fill="#fff"/><path d="M50 28V82" fill="none"/>`
    + `<path d="M20 38Q32 34 42 40M20 50Q32 46 42 52M20 62Q32 58 42 64M58 40Q68 34 80 38M58 52Q68 46 80 50M58 64Q68 58 80 62" fill="none" stroke="#b9b0e3" stroke-width="2.4"/>`),

  manzana: () => dib(
    `<path d="M50 32C40 22 14 26 14 56C14 80 32 94 50 88C68 94 86 80 86 56C86 26 60 22 50 32Z" fill="#e53935"/>`
    + `<path d="M50 32Q50 18 58 10" fill="none" stroke="#7a4a21" stroke-width="4.5"/><path d="M54 22C62 12 74 14 76 20C68 26 60 26 54 22Z" fill="#5cc46a"/>`
    + brillo('M24 48C26 40 32 36 38 36C32 42 30 50 30 58C26 56 24 52 24 48Z', 0.6)),
};

export const NOMBRES_SPRITES = Object.keys(SPRITES);
/** El SVG (texto) de un sprite. */
export const sprite = (nombre) => SPRITES[nombre]?.() || '';
