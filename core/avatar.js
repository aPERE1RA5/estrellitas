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
      { id: 'pelo-coletas', valor: 'coletas', precio: 15 },
      { id: 'pelo-mono', valor: 'mono', precio: 18 },
      { id: 'pelo-rizado', valor: 'rizado', precio: 24 },
      { id: 'pelo-trenzas', valor: 'trenzas', precio: 30 },
      { id: 'pelo-bob', valor: 'bob', precio: 21 },
      { id: 'pelo-ondas', valor: 'ondas', precio: 27 },
    ],
  },
  peloColor: {
    icono: '🖌️',
    opciones: [
      { id: 'color-castano', valor: '#6b4226', precio: 0 },
      { id: 'color-negro', valor: '#2b2222', precio: 0 },
      { id: 'color-rubio', valor: '#e8c068', precio: 0 },
      { id: 'color-pelirrojo', valor: '#c8572b', precio: 0 },
      { id: 'color-rosa', valor: '#ff7eb6', precio: 30 },
      { id: 'color-azul', valor: '#5aa9ff', precio: 30 },
      { id: 'color-morado', valor: '#9b6cff', precio: 30 },
      { id: 'color-turquesa', valor: '#26c6da', precio: 36 },
      { id: 'color-verde', valor: '#66bb6a', precio: 36 },
      { id: 'color-plata', valor: '#cfd8dc', precio: 45 },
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
      { id: 'ropa-vestido', valor: { tipo: 'vestido', color: '#ec407a', color2: '#ffffff' }, precio: 0 },
      { id: 'ropa-rayas', valor: { tipo: 'rayas', color: '#ffffff', color2: '#7e57c2' }, precio: 18 },
      { id: 'ropa-estrella', valor: { tipo: 'estrella', color: '#5c6bc0', color2: '#ffd23f' }, precio: 24 },
      { id: 'ropa-delantal', valor: { tipo: 'delantal', color: '#ffb74d', color2: '#ffffff' }, precio: 30 },
      { id: 'ropa-pintora', valor: { tipo: 'pintora', color: '#42a5f5', color2: '#ffffff' }, precio: 36 },
      { id: 'ropa-abrigo', valor: { tipo: 'abrigo', color: '#d32f2f', color2: '#ffffff' }, precio: 42 },
      { id: 'ropa-capa', valor: { tipo: 'capa', color: '#3f51b5', color2: '#ffca28', capa: '#e53935' }, precio: 36 },
      { id: 'ropa-princesa', valor: { tipo: 'princesa', color: '#ba68c8', color2: '#ffe27a' }, precio: 54 },
      { id: 'ropa-hada', valor: { tipo: 'hada', color: '#4dd0e1', color2: '#ffffff' }, precio: 60 },
      { id: 'ropa-sirena', valor: { tipo: 'sirena', color: '#26a69a', color2: '#80deea' }, precio: 66 },
    ],
  },
  complemento: {
    icono: '🎀',
    opciones: [
      { id: 'comp-ninguno', valor: 'ninguno', precio: 0 },
      { id: 'comp-lazo', valor: 'lazo', precio: 15 },
      { id: 'comp-flor', valor: 'flor', precio: 15 },
      { id: 'comp-gafas', valor: 'gafas', precio: 24 },
      { id: 'comp-gafassol', valor: 'gafassol', precio: 27 },
      { id: 'comp-collar', valor: 'collar', precio: 27 },
      { id: 'comp-sombrero', valor: 'sombrero', precio: 30 },
      { id: 'comp-gato', valor: 'gato', precio: 33 },
      { id: 'comp-diadema', valor: 'diadema', precio: 36 },
      { id: 'comp-cocinero', valor: 'cocinero', precio: 39 },
      { id: 'comp-antifaz', valor: 'antifaz', precio: 42 },
      { id: 'comp-papanoel', valor: 'papanoel', precio: 45 },
      { id: 'comp-bruja', valor: 'bruja', precio: 45 },
      { id: 'comp-corona', valor: 'corona', precio: 45 },
      { id: 'comp-tiara', valor: 'tiara', precio: 54 },
      { id: 'comp-alas', valor: 'alas', precio: 60 },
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
  ${alasTraseras(comp)}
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
  if (ropa.tipo === 'hada') {
    return `<g fill="#e1f5fe" stroke="#81d4fa" stroke-width="3" stroke-linejoin="round" opacity="0.95">
      <path d="M62 160 C20 120 6 160 28 176 C40 150 54 160 62 160 Z"/><path d="M138 160 C180 120 194 160 172 176 C160 150 146 160 138 160 Z"/>
      <path d="M62 168 C34 170 26 196 48 198 C56 186 60 178 62 168 Z"/><path d="M138 168 C166 170 174 196 152 198 C144 186 140 178 138 168 Z"/></g>`;
  }
  if (ropa.tipo !== 'capa') return '';
  return `<path d="M62 150 L36 200 L164 200 L138 150 Z" fill="${ropa.capa}"/>`;
}

function alasTraseras(tipo) {
  if (tipo !== 'alas') return '';
  return `<g fill="#f8bbd0" stroke="#f06292" stroke-width="3" stroke-linejoin="round">
    <path d="M70 140 C10 90 0 150 34 168 C50 150 62 148 70 140 Z"/><path d="M130 140 C190 90 200 150 166 168 C150 150 138 148 130 140 Z"/>
    <path d="M70 152 C34 154 24 186 52 190 C62 176 68 166 70 152 Z" fill="#fce4ec"/><path d="M130 152 C166 154 176 186 148 190 C138 176 132 166 130 152 Z" fill="#fce4ec"/></g>`;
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
    case 'estrella':
      return `<path d="${camiseta}" fill="${ropa.color}"/>${cuello}
        <polygon points="100,158 106,172 121,173 109,183 113,198 100,190 87,198 91,183 79,173 94,172" fill="${ropa.color2}" stroke="#f0b400" stroke-width="2" stroke-linejoin="round"/>`;
    case 'delantal':
      return `<path d="${camiseta}" fill="${ropa.color}"/>${cuello}
        <path d="M76 146 L124 146 L134 200 L66 200 Z" fill="${ropa.color2}" stroke="#e0e0e0" stroke-width="2"/>
        <path d="M76 146 L70 142 M124 146 L130 142" stroke="${ropa.color2}" stroke-width="5" stroke-linecap="round"/>
        <rect x="84" y="170" width="32" height="18" rx="4" fill="#fff" stroke="#e0e0e0" stroke-width="2"/><circle cx="100" cy="158" r="3" fill="#ff8a65"/>`;
    case 'pintora':
      return `<path d="${camiseta}" fill="${ropa.color2}"/>${cuello}
        <path d="M70 200 L74 160 L126 160 L130 200 Z" fill="${ropa.color}"/><path d="M74 160 L76 142 M126 160 L124 142" stroke="${ropa.color}" stroke-width="9" stroke-linecap="round"/>
        <circle cx="88" cy="182" r="5" fill="#ef5350"/><circle cx="108" cy="176" r="4" fill="#ffd23f"/><circle cx="114" cy="190" r="5" fill="#66bb6a"/>`;
    case 'abrigo':
      return `<path d="${camiseta}" fill="${ropa.color}"/>
        <path d="M82 142 Q100 168 118 142 L126 154 Q100 184 74 154 Z" fill="${ropa.color2}"/><path d="M100 168 V200" stroke="#a31515" stroke-width="3"/>
        <circle cx="106" cy="178" r="4" fill="#ffd23f" stroke="#a31515" stroke-width="1.5"/><circle cx="106" cy="194" r="4" fill="#ffd23f" stroke="#a31515" stroke-width="1.5"/>`;
    case 'princesa':
      return `<path d="M20 200 L60 156 C72 146 86 144 100 144 C114 144 128 146 140 156 L180 200 Z" fill="${ropa.color}"/>
        <path d="M62 154 Q100 176 138 154 Q130 146 100 146 Q70 146 62 154 Z" fill="${ropa.color2}"/>
        <g fill="${ropa.color2}"><circle cx="50" cy="188" r="3.5"/><circle cx="76" cy="176" r="3"/><circle cx="104" cy="190" r="4"/><circle cx="130" cy="178" r="3"/><circle cx="154" cy="190" r="3.5"/></g>
        <path d="M30 200 Q100 186 170 200" fill="none" stroke="${ropa.color2}" stroke-width="3"/>`;
    case 'hada':
      return `<path d="M40 200 L66 154 C76 146 88 144 100 144 C112 144 124 146 134 154 L160 200 L146 190 L132 200 L118 190 L100 200 L82 190 L68 200 L54 190 Z" fill="${ropa.color}"/>
        <path d="M80 146 Q100 162 120 146 Q100 154 80 146 Z" fill="${ropa.color2}"/><polygon points="100,166 104,176 114,177 106,184 109,194 100,188 91,194 94,184 86,177 96,176" fill="${ropa.color2}" opacity="0.9"/>`;
    case 'sirena':
      return `<path d="${camiseta}" fill="${ropa.color}"/>
        <g fill="${ropa.color2}" stroke="${ropa.color}" stroke-width="2">${[0, 1, 2].map((f) => [0, 1, 2, 3, 4].map((k) => `<path d="M${54 + k * 22 + (f % 2) * 11} ${164 + f * 12} a11 11 0 0 0 22 0 Z"/>`).join('')).join('')}</g>
        <path d="M70 148 Q100 168 130 148 L126 144 Q100 158 74 144 Z" fill="#ffd23f"/>`;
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
    case 'trenzas':
      return [0, 1, 2, 3, 4].map((k) => `<ellipse cx="${50 - k * 1.5}" cy="${106 + k * 15}" rx="${11 - k}" ry="10" fill="${color}"/><ellipse cx="${150 + k * 1.5}" cy="${106 + k * 15}" rx="${11 - k}" ry="10" fill="${color}"/>`).join('')
        + `<circle cx="44" cy="178" r="5" fill="#ff5fa2"/><circle cx="156" cy="178" r="5" fill="#ff5fa2"/>`;
    case 'bob':
      return `<path d="M50 90 C46 38 154 38 150 90 L150 138 Q100 150 50 138 Z" fill="${color}"/>`;
    case 'ondas':
      return `<path d="M52 88 C48 38 152 38 148 88 C160 108 142 118 154 134 C160 150 142 156 150 172 Q100 182 50 172 C58 156 40 150 46 134 C58 118 40 108 52 88 Z" fill="${color}"/>`;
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
    case 'flor':
      return `<g>${[0, 72, 144, 216, 288].map((g) => { const r = ((g - 90) * Math.PI) / 180; return `<circle cx="${(62 + 11 * Math.cos(r)).toFixed(1)}" cy="${(56 + 11 * Math.sin(r)).toFixed(1)}" r="8" fill="#ff8fb8"/>`; }).join('')}<circle cx="62" cy="56" r="7" fill="#ffd23f"/></g>`;
    case 'gafassol':
      return `<g fill="#2d2a45" stroke="#2d2a45" stroke-width="3" stroke-linejoin="round"><rect x="64" y="80" width="32" height="24" rx="10"/><rect x="104" y="80" width="32" height="24" rx="10"/><path d="M96 88 H104" fill="none"/></g>
        <path d="M70 87 L80 87 M110 87 L120 87" stroke="#fff" stroke-width="3" opacity="0.55" stroke-linecap="round"/>`;
    case 'collar':
      return `<path d="M72 140 Q100 168 128 140" fill="none" stroke="#fff3e0" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6].map((k) => { const t = k / 6; return `<circle cx="${(72 + 56 * t).toFixed(1)}" cy="${(140 + 22 * Math.sin(Math.PI * t) + 2).toFixed(1)}" r="5" fill="${k === 3 ? '#ff6fa5' : '#fff'}" stroke="#d7ccc8" stroke-width="1.5"/>`; }).join('')}`;
    case 'gato':
      return `<g stroke="#3d3557" stroke-width="3" stroke-linejoin="round"><polygon points="58,62 56,22 88,46" fill="#6d5a8a"/><polygon points="142,62 144,22 112,46" fill="#6d5a8a"/>
        <polygon points="62,54 62,32 78,46" fill="#ffb3c6" stroke="none"/><polygon points="138,54 138,32 122,46" fill="#ffb3c6" stroke="none"/></g>`;
    case 'diadema':
      return `<path d="M58 70 Q100 24 142 70" fill="none" stroke="#6ab04c" stroke-width="5" stroke-linecap="round"/>${[[70, 56, '#ff8fb8'], [86, 42, '#ffd23f'], [100, 38, '#fff'], [114, 42, '#ff8fb8'], [130, 56, '#ffd23f']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#3d3557" stroke-width="2"/>`).join('')}`;
    case 'cocinero':
      return `<g fill="#fff" stroke="#cfd8dc" stroke-width="3" stroke-linejoin="round"><circle cx="78" cy="26" r="17"/><circle cx="100" cy="18" r="19"/><circle cx="122" cy="26" r="17"/><rect x="72" y="30" width="56" height="20" rx="4"/></g><rect x="72" y="42" width="56" height="5" fill="#e0e0e0"/>`;
    case 'antifaz':
      return `<path fill-rule="evenodd" fill="#7e57c2" d="M54 84 Q84 74 100 86 Q116 74 146 84 L148 102 Q124 114 108 102 Q100 96 92 102 Q76 114 52 102 Z M74 93 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0 Z M106 93 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0 Z"/>
        <path d="M144 86 C160 70 160 56 148 50 C148 64 142 72 134 80 Z" fill="#ff6fa5"/><circle cx="62" cy="92" r="2.8" fill="#ffd23f"/><circle cx="138" cy="94" r="2.8" fill="#ffd23f"/>`;
    case 'papanoel':
      return `<g stroke="#3d3557" stroke-width="3" stroke-linejoin="round"><path d="M56 64 C58 30 92 14 128 20 C116 30 120 44 142 64 Z" fill="#e53935"/><path d="M50 62 Q100 78 150 62 L152 76 Q100 92 48 76 Z" fill="#fff"/><circle cx="130" cy="20" r="10" fill="#fff"/></g>`;
    case 'bruja':
      return `<g stroke="#3d3557" stroke-width="3" stroke-linejoin="round"><ellipse cx="100" cy="56" rx="58" ry="11" fill="#4b2a8a"/><path d="M68 56 C84 52 90 28 102 4 C112 24 118 44 132 56 Z" fill="#6a3fb5"/><path d="M82 48 Q100 58 118 48 L116 36 Q100 44 84 36 Z" fill="#ffb300"/></g>`;
    case 'tiara':
      return `<path d="M64 56 L72 32 L86 46 L100 24 L114 46 L128 32 L136 56 Z" fill="#eceff1" stroke="#90a4ae" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="100" cy="42" r="5.5" fill="#ff6fa5" stroke="#c2185b" stroke-width="1.5"/><circle cx="80" cy="48" r="3.5" fill="#4fc3f7"/><circle cx="120" cy="48" r="3.5" fill="#4fc3f7"/>`;
    default:
      return '';
  }
}
