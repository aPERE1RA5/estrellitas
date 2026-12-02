// Avatar dibujado en SVG por capas: piel, pelo (estilo y color), ropa y complemento.
// CATALOGO define todo lo que se puede elegir y su precio en estrellas (0 = gratis).
// Para añadir un elemento: añádelo al catálogo y, si es un dibujo nuevo, a la función de su capa.

export const CATALOGO = {
  piel: {
    icono: '✋',
    opciones: [
      { id: 'piel-1', valor: '#ffe0c7', precio: 0 },
      { id: 'piel-2', valor: '#f5c9a3', precio: 0 },
      { id: 'piel-3', valor: '#d9a37a', precio: 0 },
      { id: 'piel-4', valor: '#b0764f', precio: 0 },
      { id: 'piel-5', valor: '#7d4e31', precio: 0 },
    ],
  },
  peloEstilo: {
    icono: '💇',
    opciones: [
      { id: 'pelo-corto', valor: 'corto', precio: 0 },
      { id: 'pelo-largo', valor: 'largo', precio: 0 },
      { id: 'pelo-melena', valor: 'melena', precio: 0 },
      { id: 'pelo-pincho', valor: 'pincho', precio: 0 },
      { id: 'pelo-coletas', valor: 'coletas', precio: 5 },
      { id: 'pelo-mono', valor: 'mono', precio: 6 },
      { id: 'pelo-rizado', valor: 'rizado', precio: 8 },
    ],
  },
  peloColor: {
    icono: '🖌️',
    opciones: [
      { id: 'color-castano', valor: '#6b4226', precio: 0 },
      { id: 'color-negro', valor: '#2b2222', precio: 0 },
      { id: 'color-rubio', valor: '#e8c068', precio: 0 },
      { id: 'color-pelirrojo', valor: '#c8572b', precio: 0 },
      { id: 'color-rosa', valor: '#ff7eb6', precio: 10 },
      { id: 'color-azul', valor: '#5aa9ff', precio: 10 },
      { id: 'color-morado', valor: '#9b6cff', precio: 10 },
    ],
  },
  ropa: {
    icono: '👕',
    opciones: [
      { id: 'ropa-roja', valor: { tipo: 'camiseta', color: '#ef5350' }, precio: 0 },
      { id: 'ropa-azul', valor: { tipo: 'camiseta', color: '#42a5f5' }, precio: 0 },
      { id: 'ropa-verde', valor: { tipo: 'camiseta', color: '#66bb6a' }, precio: 0 },
      { id: 'ropa-rosa', valor: { tipo: 'camiseta', color: '#f48fb1' }, precio: 0 },
      { id: 'ropa-amarilla', valor: { tipo: 'camiseta', color: '#ffd54f' }, precio: 0 },
      { id: 'ropa-rayas', valor: { tipo: 'rayas', color: '#ffffff', color2: '#7e57c2' }, precio: 6 },
      { id: 'ropa-vestido', valor: { tipo: 'vestido', color: '#ec407a', color2: '#ffffff' }, precio: 0 },
      { id: 'ropa-capa', valor: { tipo: 'capa', color: '#3f51b5', color2: '#ffca28', capa: '#e53935' }, precio: 12 },
    ],
  },
  complemento: {
    icono: '🎀',
    opciones: [
      { id: 'comp-ninguno', valor: 'ninguno', precio: 0 },
      { id: 'comp-lazo', valor: 'lazo', precio: 5 },
      { id: 'comp-gafas', valor: 'gafas', precio: 8 },
      { id: 'comp-sombrero', valor: 'sombrero', precio: 10 },
      { id: 'comp-corona', valor: 'corona', precio: 15 },
    ],
  },
};

export const CAPAS = Object.keys(CATALOGO);

export const AVATAR_INICIAL = {
  piel: 'piel-2',
  peloEstilo: 'pelo-largo',
  peloColor: 'color-castano',
  ropa: 'ropa-roja',
  complemento: 'comp-ninguno',
};

const valor = (capa, id) =>
  (CATALOGO[capa].opciones.find((o) => o.id === id) || CATALOGO[capa].opciones[0]).valor;

let contador = 0;

/** Devuelve el SVG (como texto) del avatar con la configuración dada. */
export function dibujarAvatar(config = AVATAR_INICIAL, { dormido = false } = {}) {
  const c = { ...AVATAR_INICIAL, ...config };
  const piel = valor('piel', c.piel);
  const estilo = valor('peloEstilo', c.peloEstilo);
  const pelo = valor('peloColor', c.peloColor);
  const ropa = valor('ropa', c.ropa);
  const comp = valor('complemento', c.complemento);
  const uid = `av${++contador}`;

  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="avatar">
  <defs>
    <pattern id="${uid}-rayas" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="${ropa.color}"/><rect width="14" height="6" fill="${ropa.color2 || ropa.color}"/>
    </pattern>
    <pattern id="${uid}-lunares" width="18" height="18" patternUnits="userSpaceOnUse">
      <rect width="18" height="18" fill="${ropa.color}"/><circle cx="9" cy="9" r="3" fill="${ropa.color2 || '#fff'}"/>
    </pattern>
  </defs>
  ${capaTrasera(ropa)}
  ${peloTrasero(estilo, pelo)}
  ${cuerpo(ropa, piel, uid)}
  <rect x="90" y="122" width="20" height="22" rx="6" fill="${piel}"/>
  <circle cx="57" cy="92" r="9" fill="${piel}"/><circle cx="143" cy="92" r="9" fill="${piel}"/>
  <circle cx="100" cy="88" r="44" fill="${piel}"/>
  ${cara(dormido)}
  ${peloDelantero(estilo, pelo)}
  ${complemento(comp)}
</svg>`;
}

function capaTrasera(ropa) {
  if (ropa.tipo !== 'capa') return '';
  return `<path d="M62 150 L36 200 L164 200 L138 150 Z" fill="${ropa.capa}"/>`;
}

function cuerpo(ropa, piel, uid) {
  const camiseta = 'M40 200 C40 162 62 142 100 142 C138 142 160 162 160 200 Z';
  const cuello = `<path d="M88 142 Q100 154 112 142 Z" fill="${piel}"/>`;
  switch (ropa.tipo) {
    case 'rayas':
      return `<path d="${camiseta}" fill="url(#${uid}-rayas)"/>${cuello}`;
    case 'vestido':
      return `<path d="M30 200 L62 152 C72 144 86 142 100 142 C114 142 128 144 138 152 L170 200 Z" fill="url(#${uid}-lunares)"/>
        <path d="M84 143 Q100 160 116 143 Q100 150 84 143 Z" fill="#fff"/>`;
    case 'capa':
      return `<path d="${camiseta}" fill="${ropa.color}"/>${cuello}
        <polygon points="100,160 105,172 118,172 108,180 112,193 100,185 88,193 92,180 82,172 95,172" fill="${ropa.color2}"/>`;
    default:
      return `<path d="${camiseta}" fill="${ropa.color}"/>${cuello}`;
  }
}

function cara(dormido) {
  const ojos = dormido
    ? `<g stroke="#3b2a20" stroke-width="3" fill="none" stroke-linecap="round">
        <path d="M78 92 Q84 97 90 92"/><path d="M110 92 Q116 97 122 92"/></g>`
    : `<g class="ojos"><circle cx="84" cy="92" r="5.5" fill="#3b2a20"/><circle cx="116" cy="92" r="5.5" fill="#3b2a20"/>
  <circle cx="86" cy="90" r="1.8" fill="#fff"/><circle cx="118" cy="90" r="1.8" fill="#fff"/></g>`;
  return `
  ${ojos}
  <ellipse cx="73" cy="106" rx="8" ry="5" fill="#ff8fa3" opacity="0.55"/>
  <ellipse cx="127" cy="106" rx="8" ry="5" fill="#ff8fa3" opacity="0.55"/>
  <path d="M90 108 Q100 118 110 108" stroke="#6b3a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}

function peloTrasero(estilo, color) {
  switch (estilo) {
    case 'largo':
      return `<path d="M52 88 C50 40 150 40 148 88 L152 160 Q100 176 48 160 Z" fill="${color}"/>`;
    case 'coletas':
      return `<circle cx="46" cy="98" r="20" fill="${color}"/><circle cx="154" cy="98" r="20" fill="${color}"/>
        <circle cx="62" cy="90" r="6" fill="#ff5fa2"/><circle cx="138" cy="90" r="6" fill="#ff5fa2"/>`;
    case 'mono':
      return `<circle cx="100" cy="36" r="20" fill="${color}"/>`;
    case 'melena':
      return `<path d="M52 88 C50 40 150 40 148 88 L146 130 Q100 142 54 130 Z" fill="${color}"/>`;
    case 'rizado': {
      let s = '';
      for (let a = -180; a <= 0; a += 22.5) {
        const r = (a * Math.PI) / 180;
        s += `<circle cx="${(100 + 46 * Math.cos(r)).toFixed(1)}" cy="${(88 + 46 * Math.sin(r)).toFixed(1)}" r="15" fill="${color}"/>`;
      }
      return s;
    }
    default:
      return '';
  }
}

function peloDelantero(estilo, color) {
  if (estilo === 'pincho') {
    return `<polygon points="58,72 66,40 80,58 92,30 104,56 118,32 126,58 140,42 142,76" fill="${color}"/>
      <path d="M56 92 C54 66 76 56 100 56 C124 56 146 66 144 92 C136 78 126 72 114 70 C104 76 92 76 84 70 C72 72 62 80 56 92 Z" fill="${color}"/>`;
  }
  if (estilo === 'rizado') {
    return `<path d="M56 86 C54 48 78 38 100 38 C122 38 146 48 144 86 C136 70 124 66 112 66 C104 74 94 74 86 66 C74 66 62 72 56 86 Z" fill="${color}"/>`;
  }
  return `<path d="M56 92 C52 50 76 38 100 38 C124 38 148 50 144 92 C138 72 128 62 116 60 C108 70 90 72 78 64 C68 70 60 80 56 92 Z" fill="${color}"/>`;
}

function complemento(tipo) {
  switch (tipo) {
    case 'lazo':
      return `<g fill="#ff5fa2"><path d="M132 50 L112 36 L114 64 Z"/><path d="M132 50 L152 36 L150 64 Z"/></g>
        <circle cx="132" cy="50" r="7" fill="#e0408a"/>`;
    case 'gafas':
      return `<g stroke="#333" stroke-width="3" fill="rgba(255,255,255,0.25)">
        <circle cx="84" cy="92" r="13"/><circle cx="116" cy="92" r="13"/></g>
        <line x1="97" y1="91" x2="103" y2="91" stroke="#333" stroke-width="3"/>`;
    case 'sombrero':
      return `<rect x="66" y="10" width="68" height="38" rx="10" fill="#8d6e63"/>
        <rect x="66" y="34" width="68" height="8" fill="#ffca28"/>
        <ellipse cx="100" cy="48" rx="60" ry="10" fill="#795548"/>`;
    case 'corona':
      return `<polygon points="62,48 62,18 80,34 100,10 120,34 138,18 138,48" fill="#ffc928" stroke="#e0a100" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="100" cy="38" r="5" fill="#ef5350"/><circle cx="78" cy="42" r="4" fill="#42a5f5"/><circle cx="122" cy="42" r="4" fill="#66bb6a"/>`;
    default:
      return '';
  }
}
