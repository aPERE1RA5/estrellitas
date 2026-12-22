// Dibujos del reino. Cada cosa sale de la imagen de la familia (`reino-<id>`, Mis imágenes) y, si no está, de un dibujo de la app:
// un SVG de aquí o la ilustración de un emoji. Los SVG no llevan animaciones infinitas dentro (ver «Rendimiento» en CLAUDE.md).
import { el } from '../dom.js';
import { urlIcono, urlYo } from '../../core/imagenes.js';
import { urlIlustracion } from '../ilustraciones.js';
import { COLORES_JOYA } from '../../core/reino.js';

const T = 'stroke="#4a3a6b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const caja = (vb, dentro) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dentro}</svg>`;
const estrella = (x, y, r, c = '#ffd23f') => `<path d="M${Array.from({ length: 10 }, (_, k) => { const a = (k * 36 - 90) * Math.PI / 180; const q = k % 2 ? r * 0.45 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" fill="${c}" stroke="#e59f1c" stroke-width="2" stroke-linejoin="round"/>`;
const arco = (cx, cy, r) => ['#ff8fa8', '#ffc27a', '#ffe98a', '#a8e6a3', '#9bd4f7', '#c9b2f5'].map((c, i) => `<path d="M${cx - r + i * 9} ${cy}a${r - i * 9} ${r - i * 9} 0 0 1 ${2 * (r - i * 9)} 0" fill="none" stroke="${c}" stroke-width="10"/>`).join('');
const flor = (x, y, r, c) => [0, 72, 144, 216, 288].map((g) => { const a = (g - 90) * Math.PI / 180; return `<circle cx="${(x + r * 0.62 * Math.cos(a)).toFixed(1)}" cy="${(y + r * 0.62 * Math.sin(a)).toFixed(1)}" r="${(r * 0.46).toFixed(1)}" fill="${c}"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="${(r * 0.34).toFixed(1)}" fill="#fff3b0"/>`;
const corona = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 18L-46 -22L-22 -4L0 -34L22 -4L46 -22L40 18Z" fill="#ffd23f" ${T}/>${[-24, 0, 24].map((q, i) => `<circle cx="${q}" cy="8" r="5" fill="${COLORES_JOYA[i]}"/>`).join('')}</g>`;

const varita = (x, y) => `<path d="M${x} ${y}l26 -74" stroke="#a9743f" stroke-width="8" stroke-linecap="round"/>${flor(x + 29, y - 86, 24, '#ff9ec7')}`;
const espejo = (x, y) => `<path d="M${x} ${y}v34" stroke="#e0a526" stroke-width="10" stroke-linecap="round"/><ellipse cx="${x}" cy="${y - 24}" rx="21" ry="26" fill="#d8f3ff" stroke="#e0a526" stroke-width="7"/><path d="M${x - 8} ${y - 34}l10 -8" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;

function svgPrincesa(n, conCorona) {
  return caja('0 0 300 400', `${n >= 3 ? arco(150, 236, 140) : ''}
    ${n >= 5 ? `<path d="M112 178Q58 270 46 372Q150 398 254 372Q242 270 188 178Z" fill="#b83b6f" ${T}/><path d="M46 372Q150 398 254 372l2 14Q150 414 44 386Z" fill="#fff" ${T}/>` : ''}
    <path d="M92 92Q84 172 108 186H192Q216 172 208 92Z" fill="#b98050" ${T}/>
    <path d="M136 340v32M166 340v32" stroke="#ffd9bf" stroke-width="16"/>
    <path d="M122 384q0 -16 24 -14v14zM154 384v-14q24 -2 24 14z" fill="${n >= 2 ? '#7fe3ff' : '#a98ad8'}" ${T}/>
    ${n >= 2 ? estrella(112, 376, 11) + estrella(190, 376, 11) : ''}
    <path d="M128 184Q120 250 84 344Q150 366 216 344Q180 250 172 184Z" fill="#cdb2f7" ${T}/>
    <path d="M97 312Q150 330 203 312" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <path d="M126 196Q100 222 ${n >= 4 ? '78 226' : '96 256'}M174 196Q200 222 ${n >= 1 ? '222 226' : '204 256'}" fill="none" stroke="#ffd9bf" stroke-width="17" stroke-linecap="round"/>
    <circle cx="150" cy="118" r="58" fill="#ffe0c7" ${T}/>
    <path d="M92 118Q88 56 150 54Q212 56 208 118Q190 78 152 82Q112 80 92 118Z" fill="#c68d5b" ${T}/>
    <circle cx="130" cy="122" r="7" fill="#4a3a6b"/><circle cx="170" cy="122" r="7" fill="#4a3a6b"/><circle cx="132" cy="119" r="2.4" fill="#fff"/><circle cx="172" cy="119" r="2.4" fill="#fff"/>
    <circle cx="116" cy="140" r="9" fill="#ff9d9d" opacity=".55"/><circle cx="184" cy="140" r="9" fill="#ff9d9d" opacity=".55"/>
    <path d="M136 144q14 13 28 0" fill="none" ${T}/>
    ${conCorona ? corona(150, 46, 1) : `<path d="M112 62q38 -20 76 0" fill="none" stroke="#ff9ec7" stroke-width="9" stroke-linecap="round"/>`}
    ${n >= 1 ? varita(222, 236) : ''}${n >= 4 ? espejo(76, 224) : ''}
    ${n >= 6 ? estrella(58, 110, 16) + estrella(244, 84, 18) + estrella(150, 18, 14) + estrella(262, 300, 13) + estrella(34, 290, 13) : ''}`);
}

/** Su ilustración de princesa (si la familia ha subido ese look) con lo que ha ganado alrededor. */
const conSuLook = (url, n, conCorona) => caja('0 0 512 512', `${n >= 3 ? `<g transform="translate(-14 50) scale(1.8)">${arco(150, 236, 140)}</g>` : ''}
  <image href="${url}" width="512" height="512"/>${conCorona ? corona(256, 40, 1.1) : ''}
  ${n >= 1 ? `<g transform="translate(20 -80) scale(1.5)">${varita(222, 250)}</g>` : ''}${n >= 4 ? `<g transform="translate(0 -70) scale(1.5)">${espejo(74, 240)}</g>` : ''}
  ${n >= 2 ? estrella(180, 486, 18) + estrella(332, 486, 18) : ''}${n >= 6 ? estrella(80, 90, 26) + estrella(430, 60, 28) + estrella(60, 420, 22) + estrella(452, 420, 22) : ''}`);

const img = (url, clase = '') => el(`img.dib-reino${clase}`, { src: url, alt: '', draggable: 'false', decoding: 'async' });

/** La princesa con lo que lleva ganado (0-6); con corona, la del final. */
export function princesa(n, conCorona = false) {
  const url = (conCorona && urlYo('reino-princesa-corona')) || urlYo(`reino-princesa-${n}`);
  if (url) return img(url, '.princesa-img');
  const look = urlYo('look-princesa-pie');
  return el('span.dib-reino.princesa-img', { html: look ? conSuLook(look, n, conCorona) : svgPrincesa(n, conCorona) });
}

const dragon = (rie) => caja('0 0 400 360', `
  <path d="M286 250Q380 262 372 190Q398 214 384 268Q350 326 262 304Z" fill="#7fcf9a" ${T}/><path d="M372 190l-14 -20l32 2z" fill="#ffc27a" ${T}/>
  <path d="M112 196Q34 128 20 196Q58 190 64 226Q92 212 116 236ZM288 196Q366 128 380 176Q344 180 336 214Q310 208 284 236Z" fill="#c9b2f5" ${T}/>
  <ellipse cx="200" cy="248" rx="98" ry="88" fill="#8fdba8" ${T}/><ellipse cx="200" cy="262" rx="60" ry="64" fill="#fff3c9"/>
  <path d="M160 238h80M152 264h96M160 290h80" stroke="#f1d58d" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="140" cy="328" rx="36" ry="20" fill="#7fcf9a" ${T}/><ellipse cx="260" cy="328" rx="36" ry="20" fill="#7fcf9a" ${T}/>
  <path d="${rie ? 'M116 226Q82 196 78 168M284 226Q318 196 322 168' : 'M116 230Q96 256 112 278M284 230Q304 256 288 278'}" fill="none" stroke="#7fcf9a" stroke-width="24" stroke-linecap="round"/>
  <path d="M150 34l-14 -26l34 14zM250 34l14 -26l-34 14z" fill="#ffc27a" ${T}/>
  <ellipse cx="200" cy="104" rx="94" ry="78" fill="#8fdba8" ${T}/><ellipse cx="200" cy="134" rx="52" ry="34" fill="#c5f0d1"/>
  <circle cx="184" cy="122" r="4" fill="#4a3a6b"/><circle cx="216" cy="122" r="4" fill="#4a3a6b"/>
  ${rie ? '<path d="M142 92q16 -20 32 0M226 92q16 -20 32 0" fill="none" stroke="#4a3a6b" stroke-width="7" stroke-linecap="round"/><path d="M172 138q28 38 56 0z" fill="#c7446a" stroke="#4a3a6b" stroke-width="5" stroke-linejoin="round"/>'
    : '<circle cx="158" cy="90" r="17" fill="#fff"/><circle cx="242" cy="90" r="17" fill="#fff"/><circle cx="160" cy="94" r="10" fill="#4a3a6b"/><circle cx="240" cy="94" r="10" fill="#4a3a6b"/><circle cx="163" cy="90" r="3.5" fill="#fff"/><circle cx="243" cy="90" r="3.5" fill="#fff"/><path d="M136 66l30 -8M264 66l-30 -8" stroke="#4a3a6b" stroke-width="5" stroke-linecap="round"/><path d="M182 152q18 -12 36 0" fill="none" stroke="#4a3a6b" stroke-width="5" stroke-linecap="round"/><path d="M138 116q-9 16 0 20q9 -4 0 -20z" fill="#7cc8f2"/>'}
  <circle cx="126" cy="122" r="12" fill="#ff9d9d" opacity=".5"/><circle cx="274" cy="122" r="12" fill="#ff9d9d" opacity=".5"/>`);

const joya = (i) => caja('0 0 100 100', `<path d="M28 18H72L94 42L50 92L6 42Z" fill="${COLORES_JOYA[i]}" ${T}/><path d="M28 18L38 42L50 18L62 42L72 18M6 42H94M38 42L50 92L62 42" fill="none" stroke="#fff" stroke-width="3" opacity=".75" stroke-linejoin="round"/>`);

const PAISAJE = `<rect width="300" height="300" fill="#cfe9ff"/><rect y="66" width="300" height="60" fill="#e6dcff"/><rect y="126" width="300" height="60" fill="#ffe3ee"/><path d="M0 214Q80 176 160 206T300 192V300H0Z" fill="#a8dfb4"/><path d="M0 254Q120 226 300 256V300H0Z" fill="#7fcb93"/>
    <circle cx="44" cy="42" r="24" fill="#ffd75e"/><g fill="#fff"><circle cx="232" cy="44" r="17"/><circle cx="254" cy="38" r="22"/><circle cx="276" cy="48" r="15"/></g>${flor(40, 272, 18, '#ff9ec7')}${flor(262, 276, 18, '#b79cf2')}${flor(150, 284, 13, '#ffb15e')}${estrella(20, 104, 10)}${estrella(280, 104, 10)}${estrella(22, 196, 10)}${estrella(278, 190, 10)}`;
/** La lámina de la llave (300 × 300): cada trozo se distingue girado (cielo arriba, hierba abajo, sol y nube a los lados). */
export const laminaLlave = () => {
  const url = urlYo('reino-llave');
  if (url) return `<image href="${url}" width="300" height="300" preserveAspectRatio="xMidYMid slice"/>`;
  return `${PAISAJE}
    <g transform="rotate(38 150 150)" fill="#ffc83d" stroke="#a8741a" stroke-width="7" stroke-linejoin="round"><path d="M138 128h24v132h-24zM162 204h34v20h-34zM162 236h26v20h-26z"/><circle cx="150" cy="86" r="50"/><circle cx="150" cy="86" r="24" fill="#ffe3ee"/></g>${estrella(66, 150, 14)}${estrella(238, 128, 14)}`;
};

/** Los dibujos de los puzles de la torre: la llave, el castillo, el unicornio o el dragón sobre el mismo paisaje. */
export function lamina(id) {
  if (id === 'llave') return laminaLlave();
  const entera = urlYo(`reino-lamina-${id}`);
  if (entera) return `<image href="${entera}" width="300" height="300" preserveAspectRatio="xMidYMid slice"/>`;
  const que = { unicornio: 'unicornio-feliz', dragon: 'dragon-feliz' }[id] || id;
  const url = urlYo(`reino-${que}`) || (!SVG[que] && urlIlustracion(EMOJI[que]));
  const sitio = 'x="26" y="26" width="248" height="248"';
  return PAISAJE + (url ? `<image href="${url}" ${sitio}/>` : SVG[que] ? SVG[que].replace('<svg ', `<svg ${sitio} `) : `<text x="150" y="160" font-size="200" text-anchor="middle" dominant-baseline="central">${EMOJI[que]}</text>`);
}

const SVG = {
  dragon: dragon(false), 'dragon-feliz': dragon(true),
  zapato: caja('0 0 120 100', `<path d="M14 30Q30 62 62 66Q92 70 108 84H60Q44 82 30 62L26 84H18Z" fill="#9be4ff" ${T}/>${estrella(74, 60, 11)}<path d="M24 44q8 12 18 16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  abanico: caja('0 0 120 100', `<path d="M60 90L8 40Q58 -8 112 40Z" fill="#ff9ec7" ${T}/><path d="M60 90L30 24M60 90L60 12M60 90L90 24" stroke="#fff" stroke-width="4"/><circle cx="60" cy="88" r="7" fill="#ffd23f"/>`),
  capa: caja('0 0 120 120', `<path d="M46 22Q10 56 8 100Q34 112 48 96Q60 112 72 96Q86 112 112 100Q110 56 74 22Z" fill="#b83b6f" ${T}/><path d="M50 30Q42 64 48 94M70 30Q78 64 72 94" fill="none" stroke="#8e2a54" stroke-width="4" stroke-linecap="round"/><path d="M40 28Q60 44 80 28Q84 14 72 12Q60 22 48 12Q36 14 40 28Z" fill="#fff" ${T}/><circle cx="60" cy="36" r="8" fill="#ffd23f" stroke="#a8741a" stroke-width="3"/>`),
  varita: caja('0 0 100 120', varita(32, 112)),
  espejo: caja('0 0 100 120', `<g transform="translate(-50 -6) scale(1.35)">${espejo(74, 52)}</g>`),
  zapatos: caja('0 0 150 150', `<g transform="translate(8 0)"><path d="M10 26Q26 54 54 58Q80 60 96 74H52Q38 72 26 54L22 74H14Z" fill="#7fd6f7" ${T}/></g><g transform="translate(34 70)"><path d="M10 26Q26 54 54 58Q80 60 96 74H52Q38 72 26 54L22 74H14Z" fill="#9be4ff" ${T}/></g>${estrella(116, 30, 15)}${estrella(24, 122, 11)}`),
  mochila: caja('0 0 120 120', `<path d="M40 34Q40 8 60 8T80 34" fill="none" stroke="#7a4fc0" stroke-width="9"/><rect x="20" y="28" width="80" height="84" rx="24" fill="#a985ea" ${T}/><rect x="32" y="70" width="56" height="34" rx="11" fill="#cdb2f7" ${T}/>${corona(60, 52, 0.42)}`),
  corona: caja('0 0 120 90', corona(60, 52, 1.15)),
};
const EMOJI = { arcoiris: '🌈', anillo: '💍', bolso: '👜', lazo: '🎀', vestido: '👗', sombrero: '👒', unicornio: '🦄', 'unicornio-feliz': '🦄', castillo: '🏰', 'parada-castillo': '🏰',
  'parada-jardin': '🌸', 'parada-baile': '🎶', 'parada-picnic': '🦄', 'parada-lago': '🪞', 'parada-torre': '🧩', 'parada-dragon': '🐲' };
const COLORES_FLOR = ['#ff8fb8', '#ffb34d', '#8f9bf5', '#6fd19a', '#f7d84b'];

/** Una cosa del reino por su nombre (`joya-1`, `flor-3`, `varita`, `dragon-feliz`…). */
export function cosa(id, clase = '') {
  const url = urlIcono(`reino-${id}`);
  const c = clase ? `.${clase}` : '';
  if (url) return img(url, c);
  const [, que, n] = id.match(/^(joya|flor)-(\d)$/) || [];
  if (que === 'joya') return el(`span.dib-reino${c}`, { html: joya(n - 1) });
  if (que === 'flor') return el(`span.dib-reino${c}`, { html: caja('0 0 100 100', `<g>${flor(50, 50, 44, COLORES_FLOR[n - 1])}</g><circle cx="42" cy="48" r="3.4" fill="#4a3a6b"/><circle cx="58" cy="48" r="3.4" fill="#4a3a6b"/><path d="M44 56q6 6 12 0" fill="none" stroke="#4a3a6b" stroke-width="3" stroke-linecap="round"/>`) });
  if (SVG[id]) return el(`span.dib-reino${c}`, { html: SVG[id] });
  return el(`span.dib-reino.de-emoji${c}`, EMOJI[id] || id); // un emoji suelto (las frutas) se dibuja como en toda la app
}

/** El dragón como dirección de imagen (para ponerlo dentro de otro dibujo). */
export const urlDragon = () => urlYo('reino-dragon') || `data:image/svg+xml,${encodeURIComponent(SVG.dragon)}`;

/** El telón de «¿qué falta?» pintado por la familia, o null (el de rayas de los estilos). */
export const telonReino = () => { const url = urlYo('reino-telon'); return url && `url("${url}") center / cover`; };

/** Fondo de una pantalla del reino: el ilustrado de la familia o un paisaje de cuento de la app. */
export function fondoReino(id, [cielo, medio, suelo]) {
  const url = urlYo(`fondo-reino-${id}`);
  if (url) return `url("${url}") center / cover`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="${cielo}"/><stop offset=".6" stop-color="${medio}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#c)"/><g fill="#fff" opacity=".55"><ellipse cx="210" cy="120" rx="110" ry="30"/><ellipse cx="260" cy="98" rx="60" ry="32"/><ellipse cx="900" cy="170" rx="130" ry="32"/><ellipse cx="850" cy="146" rx="64" ry="34"/></g><path d="M0 520Q220 400 470 500T900 470T1200 500V800H0Z" fill="${suelo}" opacity=".55"/><path d="M0 620Q300 520 620 610T1200 590V800H0Z" fill="${suelo}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") bottom center / cover`;
}
