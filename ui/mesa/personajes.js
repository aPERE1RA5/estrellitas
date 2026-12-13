// Los personajes del tablero de «Adivina quién» (Jugamos en familia), dibujados en SVG por capas: piel, pelo, ropa y complemento.
// Ya NO es el avatar de la niña (ese es su ilustración: core/avatar.js y ui/yo.js): esto solo dibuja a los 12 personajes de ese
// juego. Se carga bajo demanda con el juego. No tiene tienda ni precios: no añadas aquí nada nuevo.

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
      { id: 'color-fucsia', valor: '#e91e8c', precio: 36 },
      { id: 'color-naranja', valor: '#ff9800', precio: 36 },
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
      { id: 'ropa-lunares', valor: { tipo: 'vestido', color: '#e53935', color2: '#ffffff' }, precio: 24 },
      { id: 'ropa-marinera', valor: { tipo: 'rayas', color: '#ffffff', color2: '#1e88e5' }, precio: 30 },
      { id: 'ropa-vestido-azul', valor: { tipo: 'vestido', color: '#42a5f5', color2: '#ffffff' }, precio: 30 },
      { id: 'ropa-bailarina', valor: { tipo: 'bailarina', color: '#f48fb1', color2: '#fce4ec' }, precio: 48 },
      { id: 'ropa-astronauta', valor: { tipo: 'astronauta', color: '#ffffff', color2: '#cfd8dc' }, precio: 60 },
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
      { id: 'comp-cinta', valor: 'cinta', precio: 18 },
      { id: 'comp-pendientes', valor: 'pendientes', precio: 24 },
      { id: 'comp-estrellas', valor: 'estrellas', precio: 27 },
      { id: 'comp-mariposa', valor: 'mariposa', precio: 33 },
      { id: 'comp-gorro', valor: 'gorro', precio: 36 },
      { id: 'comp-pirata', valor: 'pirata', precio: 42 },
      { id: 'comp-conejo', valor: 'conejo', precio: 48 },
      { id: 'comp-unicornio', valor: 'unicornio', precio: 66 },
    ],
  },
  // Una mascota que acompaña al personaje (se «adopta» con estrellas).
  mascota: {
    icono: '🐾',
    opciones: [
      { id: 'masc-ninguna', valor: 'ninguna', precio: 0 },
      { id: 'masc-pajaro', valor: 'pajaro', precio: 54 },
      { id: 'masc-hamster', valor: 'hamster', precio: 54 },
      { id: 'masc-perro', valor: 'perro', precio: 60 },
      { id: 'masc-gato', valor: 'gato', precio: 60 },
      { id: 'masc-conejo', valor: 'conejo', precio: 66 },
      { id: 'masc-tortuga', valor: 'tortuga', precio: 72 },
    ],
  },
};

// Los precios de arriba están en «unidades»; se multiplican para que los complementos cuesten más estrellas (pedido de la
// familia: se canjeaban demasiado rápido). Para ajustarlo, basta cambiar este factor.
export const FACTOR_PRECIO = 2;
for (const capa of Object.values(CATALOGO)) for (const o of capa.opciones) o.precio *= FACTOR_PRECIO;


export const AVATAR_INICIAL = {
  piel: 'piel-2',
  peloEstilo: 'pelo-largo',
  peloColor: 'color-castano',
  ropa: 'ropa-roja',
  complemento: 'comp-ninguno',
  mascota: 'masc-ninguna',
};

const valor = (capa, id) =>
  (CATALOGO[capa].opciones.find((o) => o.id === id) || CATALOGO[capa].opciones[0]).valor;

let contador = 0;
const TINTA = '#3a2f4d'; // color de los contornos (estilo cartoon)

/** Devuelve el SVG (como texto) del avatar con la configuración dada. */
export function dibujarPersonaje(config = AVATAR_INICIAL, { dormido = false } = {}) {
  const c = { ...AVATAR_INICIAL, ...config };
  const piel = valor('piel', c.piel);
  const estilo = valor('peloEstilo', c.peloEstilo);
  const pelo = valor('peloColor', c.peloColor);
  const ropa = valor('ropa', c.ropa);
  const comp = valor('complemento', c.complemento);
  const mascota = valor('mascota', c.mascota);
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
  <g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  ${alasTraseras(comp)}
  ${capaTrasera(ropa)}
  ${peloTrasero(estilo, pelo)}
  ${cuerpo(ropa, piel, uid)}
  </g>
  <rect x="90" y="122" width="20" height="22" rx="6" fill="${piel}"/>
  <path d="M90 134 Q100 142 110 134 L110 144 L90 144 Z" fill="#000" opacity="0.08"/>
  <g stroke="${TINTA}" stroke-width="3">
  <circle cx="57" cy="92" r="9" fill="${piel}"/><circle cx="143" cy="92" r="9" fill="${piel}"/>
  <circle cx="100" cy="88" r="44" fill="${piel}"/>
  </g>
  ${cara(dormido, pelo)}
  <g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  ${peloDelantero(estilo, pelo)}
  </g>
  ${complemento(comp)}
  ${mascotaSvg(mascota)}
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
    case 'bailarina':
      return `<path d="${camiseta}" fill="${ropa.color}"/>${cuello}
        <path d="M30 200 Q40 168 100 168 Q160 168 170 200 Z" fill="${ropa.color2}"/><path d="M36 200 Q48 176 100 176 Q152 176 164 200" fill="none" stroke="${ropa.color}" stroke-width="3"/>
        <path d="M80 150 Q100 166 120 150" fill="none" stroke="#fff" stroke-width="4"/>`;
    case 'astronauta':
      return `<path d="${camiseta}" fill="${ropa.color}"/>${cuello}
        <path d="M78 144 Q100 166 122 144" fill="none" stroke="#90a4ae" stroke-width="7"/>
        <rect x="80" y="170" width="40" height="24" rx="6" fill="${ropa.color2}"/><circle cx="91" cy="182" r="4.5" fill="#ef5350"/><circle cx="109" cy="182" r="4.5" fill="#42a5f5"/>
        <rect x="40" y="188" width="14" height="6" fill="#ef5350" stroke="none"/>`;
    default:
      return `<path d="${camiseta}" fill="${ropa.color}"/>${cuello}`;
  }
}

function cara(dormido, pelo = '#6b4226') {
  const cejas = `<g stroke="${pelo}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.9">
    <path d="M73 78 Q84 71 94 77"/><path d="M106 77 Q116 71 127 78"/></g>`;
  const ojos = dormido
    ? `<g stroke="#3b2a20" stroke-width="3" fill="none" stroke-linecap="round">
        <path d="M76 92 Q84 99 92 92"/><path d="M108 92 Q116 99 124 92"/></g>`
    : `<g class="ojos">
  <ellipse cx="84" cy="92" rx="8" ry="9.5" fill="#fff" stroke="${TINTA}" stroke-width="2"/><ellipse cx="116" cy="92" rx="8" ry="9.5" fill="#fff" stroke="${TINTA}" stroke-width="2"/>
  <circle cx="85" cy="93" r="5.6" fill="#5b3a29"/><circle cx="115" cy="93" r="5.6" fill="#5b3a29"/>
  <circle cx="85" cy="93" r="2.8" fill="#1b1220"/><circle cx="115" cy="93" r="2.8" fill="#1b1220"/>
  <circle cx="87.4" cy="89.6" r="2" fill="#fff"/><circle cx="117.4" cy="89.6" r="2" fill="#fff"/></g>`;
  return `
  ${cejas}
  ${ojos}
  <path d="M98 101 Q100 105 103 102" stroke="#b97a5a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>
  <ellipse cx="72" cy="107" rx="8" ry="5" fill="#ff8fa3" opacity="0.5"/>
  <ellipse cx="128" cy="107" rx="8" ry="5" fill="#ff8fa3" opacity="0.5"/>
  <path d="M89 111 Q100 125 111 111 Q100 115 89 111 Z" fill="#b3363f" stroke="#6b3a2a" stroke-width="2.4" stroke-linejoin="round"/>
  <ellipse cx="100" cy="117.5" rx="5" ry="2.6" fill="#ff8fa3"/>`;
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
  return `<path d="M56 92 C52 50 76 38 100 38 C124 38 148 50 144 92 C138 72 128 62 116 60 C108 70 90 72 78 64 C68 70 60 80 56 92 Z" fill="${color}"/>
    <path d="M70 58 Q84 46 102 46" stroke="#fff" stroke-opacity="0.35" stroke-width="6" stroke-linecap="round" fill="none"/>`;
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
    case 'cinta':
      return `<path d="M56 74 Q100 26 144 74" fill="none" stroke="#e53935" stroke-width="9" stroke-linecap="round"/>
        <path d="M56 74 Q100 26 144 74" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 9" stroke-linecap="round"/>`;
    case 'pendientes':
      return `<g stroke="${TINTA}" stroke-width="2"><circle cx="55" cy="108" r="6" fill="#ffd23f"/><circle cx="145" cy="108" r="6" fill="#ffd23f"/></g>`;
    case 'estrellas':
      return [[70, 54, 9], [132, 52, 9], [100, 40, 6]].map(([x, y, r]) => `<polygon points="${Array.from({ length: 10 }, (_, k) => { const rr = (k % 2 ? 0.45 : 1) * r; const a = ((-90 + 36 * k) * Math.PI) / 180; return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}" fill="#ffd23f" stroke="#e0a100" stroke-width="2" stroke-linejoin="round"/>`).join('');
    case 'mariposa':
      return `<g stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"><path d="M140 52 C122 34 116 58 138 58 Z" fill="#ba68c8"/><path d="M140 52 C158 34 164 58 142 58 Z" fill="#ba68c8"/>
        <path d="M139 58 C126 74 144 78 140 62 Z" fill="#f48fb1"/><path d="M141 58 C154 74 136 78 140 62 Z" fill="#f48fb1"/><circle cx="140" cy="56" r="3" fill="${TINTA}"/></g>`;
    case 'gorro':
      return `<g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"><path d="M54 70 C54 22 146 22 146 70 Z" fill="#26a69a"/><rect x="50" y="62" width="100" height="18" rx="9" fill="#80cbc4"/>
        <circle cx="100" cy="22" r="10" fill="#fff"/></g><path d="M66 56 L66 68 M82 46 L82 62 M118 46 L118 62 M134 56 L134 68" stroke="#00897b" stroke-width="3" stroke-linecap="round"/>`;
    case 'pirata':
      return `<g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"><path d="M54 70 C56 28 144 28 146 70 Q100 56 54 70 Z" fill="#d32f2f"/>
        <path d="M144 62 L168 52 L162 74 L146 72 Z" fill="#d32f2f"/></g>
        <g fill="#fff"><circle cx="74" cy="52" r="3"/><circle cx="96" cy="44" r="3"/><circle cx="120" cy="50" r="3"/><circle cx="134" cy="62" r="2.6"/></g>`;
    case 'conejo':
      return `<g stroke="${TINTA}" stroke-width="3"><ellipse cx="78" cy="14" rx="12" ry="30" fill="#fff" transform="rotate(-10 78 14)"/><ellipse cx="122" cy="14" rx="12" ry="30" fill="#fff" transform="rotate(10 122 14)"/></g>
        <ellipse cx="78" cy="16" rx="5.5" ry="21" fill="#ffb3c6" transform="rotate(-10 78 16)"/><ellipse cx="122" cy="16" rx="5.5" ry="21" fill="#ffb3c6" transform="rotate(10 122 16)"/>`;
    case 'unicornio':
      return `<g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"><polygon points="100,0 88,46 112,46" fill="#ffe27a"/><path d="M95 30 L106 26 M92 40 L108 36" stroke="#e0a100" stroke-width="3" fill="none"/>
        <path d="M60 54 L56 30 L76 44 Z" fill="#fff"/><path d="M140 54 L144 30 L124 44 Z" fill="#fff"/></g>
        <path d="M62 50 L61 38 L70 45 Z" fill="#ffb3c6"/><path d="M138 50 L139 38 L130 45 Z" fill="#ffb3c6"/>`;
    case 'tiara':
      return `<path d="M64 56 L72 32 L86 46 L100 24 L114 46 L128 32 L136 56 Z" fill="#eceff1" stroke="#90a4ae" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="100" cy="42" r="5.5" fill="#ff6fa5" stroke="#c2185b" stroke-width="1.5"/><circle cx="80" cy="48" r="3.5" fill="#4fc3f7"/><circle cx="120" cy="48" r="3.5" fill="#4fc3f7"/>`;
    default:
      return '';
  }
}

/** Mascota que acompaña al personaje (abajo a la izquierda, a la mitad de tamaño). */
function mascotaSvg(tipo) {
  const dibujo = MASCOTAS[tipo];
  return dibujo ? `<g transform="translate(2 118) scale(0.8)" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${dibujo}</g>` : '';
}

// Cada mascota se dibuja en una caja de 100×100 con los pies hacia y = 95.
const MASCOTAS = {
  perro: `<path d="M74 74 Q94 64 90 48" fill="none" stroke="#a8693a" stroke-width="8"/>
    <ellipse cx="50" cy="76" rx="28" ry="18" fill="#c98f5a"/>
    <ellipse cx="34" cy="90" rx="7" ry="5" fill="#c98f5a"/><ellipse cx="62" cy="90" rx="7" ry="5" fill="#c98f5a"/>
    <ellipse cx="26" cy="44" rx="9" ry="17" fill="#8d5a34" transform="rotate(14 26 44)"/><ellipse cx="74" cy="44" rx="9" ry="17" fill="#8d5a34" transform="rotate(-14 74 44)"/>
    <circle cx="50" cy="46" r="25" fill="#d9a06a"/>
    <ellipse cx="50" cy="56" rx="13" ry="10" fill="#f6dcb9"/>
    <circle cx="40" cy="42" r="3.4" fill="#2b2030" stroke="none"/><circle cx="60" cy="42" r="3.4" fill="#2b2030" stroke="none"/>
    <ellipse cx="50" cy="51" rx="5" ry="3.6" fill="#2b2030"/><path d="M50 55 V59 M44 60 Q50 66 56 60" fill="none" stroke-width="2.4"/>
    <path d="M47 62 Q50 72 53 62 Z" fill="#ff8fa3" stroke-width="2"/>`,
  gato: `<path d="M76 80 Q98 74 92 52" fill="none" stroke="#7d84a3" stroke-width="8"/>
    <ellipse cx="50" cy="78" rx="26" ry="17" fill="#9aa0bd"/>
    <ellipse cx="36" cy="91" rx="7" ry="5" fill="#9aa0bd"/><ellipse cx="62" cy="91" rx="7" ry="5" fill="#9aa0bd"/>
    <polygon points="26,38 28,12 46,28" fill="#9aa0bd"/><polygon points="74,38 72,12 54,28" fill="#9aa0bd"/>
    <polygon points="30,32 31,19 41,28" fill="#ffb3c6" stroke="none"/><polygon points="70,32 69,19 59,28" fill="#ffb3c6" stroke="none"/>
    <circle cx="50" cy="48" r="25" fill="#9aa0bd"/>
    <path d="M42 26 V32 M50 24 V31 M58 26 V32" stroke="#6f7694" stroke-width="3" fill="none"/>
    <ellipse cx="40" cy="46" rx="4.4" ry="5.4" fill="#aee67a"/><ellipse cx="60" cy="46" rx="4.4" ry="5.4" fill="#aee67a"/>
    <ellipse cx="40" cy="46" rx="1.6" ry="4.2" fill="#2b2030" stroke="none"/><ellipse cx="60" cy="46" rx="1.6" ry="4.2" fill="#2b2030" stroke="none"/>
    <polygon points="47,54 53,54 50,58" fill="#ff8fa3" stroke-width="2"/><path d="M50 58 Q46 63 42 60 M50 58 Q54 63 58 60" fill="none" stroke-width="2.2"/>
    <path d="M30 54 L14 51 M30 58 L14 60 M70 54 L86 51 M70 58 L86 60" stroke-width="1.8" fill="none"/>`,
  conejo: `<ellipse cx="38" cy="22" rx="9" ry="22" fill="#fff"/><ellipse cx="62" cy="22" rx="9" ry="22" fill="#fff"/>
    <ellipse cx="38" cy="24" rx="4" ry="15" fill="#ffb3c6" stroke="none"/><ellipse cx="62" cy="24" rx="4" ry="15" fill="#ffb3c6" stroke="none"/>
    <ellipse cx="50" cy="78" rx="26" ry="17" fill="#fff"/><circle cx="76" cy="80" r="8" fill="#fff"/>
    <ellipse cx="36" cy="91" rx="8" ry="5" fill="#fff"/><ellipse cx="62" cy="91" rx="8" ry="5" fill="#fff"/>
    <circle cx="50" cy="52" r="23" fill="#fff"/>
    <circle cx="41" cy="49" r="3.4" fill="#2b2030" stroke="none"/><circle cx="59" cy="49" r="3.4" fill="#2b2030" stroke="none"/>
    <ellipse cx="50" cy="57" rx="4" ry="3" fill="#ff8fa3"/><path d="M50 60 V64 M44 65 Q50 70 56 65" fill="none" stroke-width="2.2"/>
    <ellipse cx="34" cy="60" rx="5" ry="3.4" fill="#ff8fa3" opacity="0.5" stroke="none"/><ellipse cx="66" cy="60" rx="5" ry="3.4" fill="#ff8fa3" opacity="0.5" stroke="none"/>`,
  pajaro: `<path d="M18 78 L4 88 L22 86 Z" fill="#26a69a"/>
    <ellipse cx="48" cy="62" rx="30" ry="28" fill="#ffd23f"/>
    <path d="M30 66 Q44 88 66 70 Q58 56 40 56 Z" fill="#ffb300"/>
    <circle cx="62" cy="48" r="4" fill="#2b2030" stroke="none"/><circle cx="63.4" cy="46.6" r="1.4" fill="#fff" stroke="none"/>
    <polygon points="72,54 90,58 72,64" fill="#ff7043"/>
    <path d="M44 34 Q40 22 48 20 Q50 28 54 34" fill="#ffb300"/>
    <path d="M40 90 V96 M54 90 V96 M36 96 H44 M50 96 H58" stroke="#ff7043" stroke-width="3" fill="none"/>`,
  hamster: `<ellipse cx="50" cy="72" rx="32" ry="24" fill="#e8b27a"/>
    <ellipse cx="50" cy="80" rx="20" ry="15" fill="#fff3e0" stroke="none"/>
    <circle cx="26" cy="46" r="9" fill="#e8b27a"/><circle cx="74" cy="46" r="9" fill="#e8b27a"/><circle cx="26" cy="46" r="4.4" fill="#ffb3c6" stroke="none"/><circle cx="74" cy="46" r="4.4" fill="#ffb3c6" stroke="none"/>
    <circle cx="50" cy="56" r="24" fill="#e8b27a"/>
    <ellipse cx="50" cy="64" rx="18" ry="12" fill="#fff3e0" stroke="none"/>
    <circle cx="40" cy="52" r="3.4" fill="#2b2030" stroke="none"/><circle cx="60" cy="52" r="3.4" fill="#2b2030" stroke="none"/>
    <ellipse cx="50" cy="60" rx="3.6" ry="2.6" fill="#ff8fa3"/><path d="M50 62 V66 M45 67 Q50 71 55 67" fill="none" stroke-width="2.2"/>
    <ellipse cx="33" cy="63" rx="5" ry="3.4" fill="#ff8fa3" opacity="0.55" stroke="none"/><ellipse cx="67" cy="63" rx="5" ry="3.4" fill="#ff8fa3" opacity="0.55" stroke="none"/>`,
  tortuga: `<ellipse cx="22" cy="78" rx="9" ry="7" fill="#8bc34a"/><circle cx="18" cy="62" r="2" fill="none" stroke="none"/>
    <path d="M78 76 L94 82 L78 84 Z" fill="#8bc34a"/>
    <ellipse cx="34" cy="92" rx="8" ry="5" fill="#8bc34a"/><ellipse cx="66" cy="92" rx="8" ry="5" fill="#8bc34a"/>
    <path d="M14 86 C14 40 86 40 86 86 Z" fill="#43a047"/>
    <path d="M32 84 C30 62 40 54 50 54 C60 54 70 62 68 84 M50 54 V84 M24 84 C24 72 28 66 34 62 M76 84 C76 72 72 66 66 62" fill="none" stroke="#2e7d32" stroke-width="3"/>
    <circle cx="82" cy="60" r="13" fill="#8bc34a"/><circle cx="86" cy="57" r="3.2" fill="#2b2030" stroke="none"/><path d="M84 66 Q90 68 93 64" fill="none" stroke-width="2.2"/>`,
};
