// Lo poco que no sale de las láminas de la Bahía (órdenes AH, AI y AJ): palos, rayo de luna, pinturas de la cara y las cosas que no son de Tres Dientes.
const TRAZO = 'stroke-linecap="round" stroke-linejoin="round"', OSC = '#3a2a20';
const DIBUJOS = {
  ficha: [160, 160, '<ellipse cx="80" cy="88" rx="72" ry="70" fill="#3a2616" fill-opacity=".55"/><circle cx="80" cy="78" r="72" fill="#8a5a30" stroke="#4a2f1a" stroke-width="5"/><circle cx="80" cy="78" r="58" fill="#fdeecb" stroke="#b98646" stroke-width="4"/>'],
  aro2: [160, 160, '<circle cx="80" cy="80" r="70" fill="#fff" fill-opacity=".12"/><circle cx="80" cy="80" r="70" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="20 14"/>'],
  lisa: [64, 64, '<rect y="3" width="64" height="58" fill="#fff"/>'],
  // un palo del barco, de pie: madera redonda con sus zunchos y su cuerda
  palo: [80, 640, `<defs><linearGradient id="m"><stop offset="0" stop-color="#3b2616"/><stop offset=".3" stop-color="#8f6640"/><stop offset=".55" stop-color="#6f4b2c"/><stop offset="1" stop-color="#2c1a0e"/></linearGradient></defs><rect x="4" width="72" height="640" fill="url(#m)" stroke="#24150b" stroke-width="4"/><g fill="none" stroke="#2c1a0e" stroke-width="2" opacity=".6"><path d="M22 0V640M38 20V600M57 0V640M30 90V320M48 300V640"/></g>${[60, 250, 440, 590].map((y) => `<rect x="1" y="${y}" width="78" height="22" rx="5" fill="#3f4650" stroke="#1d2126" stroke-width="3"/><path d="M8 ${y + 7}H72" stroke="#9aa6b4" stroke-width="3" opacity=".6"/>`).join('')}`],
  // el rayo de luna: ancho abajo, estrecho arriba
  haz: [128, 256, '<defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient></defs><path fill="url(#a)" d="M46 0H82L128 256H0Z"/>'],
  burbuja: [64, 64, '<circle cx="32" cy="32" r="27" fill="#dff6ff" fill-opacity=".35" stroke="#fff" stroke-width="4"/><path d="M18 26Q22 15 33 14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'],
  hondo: [500, 334, '<defs><linearGradient id="h" x2="0" y2="1"><stop offset="0" stop-color="#5fd3d8"/><stop offset=".45" stop-color="#1f8fb0"/><stop offset="1" stop-color="#0f4d7c"/></linearGradient></defs><rect width="500" height="334" fill="url(#h)"/>'],
  soga: [40, 160, `<defs><linearGradient id="s"><stop offset="0" stop-color="#7a5a36"/><stop offset=".45" stop-color="#d6b27c"/><stop offset="1" stop-color="#6b4d2d"/></linearGradient></defs><rect x="3" width="34" height="160" fill="url(#s)"/><g stroke="#5a4026" stroke-width="4" fill="none">${[0, 20, 40, 60, 80, 100, 120, 140, 160].map((y) => `<path d="M3 ${y + 8}L37 ${y - 12}"/>`).join('')}</g><path d="M3 0V160M37 0V160" stroke="#3a2a20" stroke-width="4"/>`],
  // para pintarse la cara
  cicatriz: [90, 90, `<g fill="none" ${TRAZO}><path d="M20 14Q48 40 66 78" stroke="#b0414b" stroke-width="8"/><path d="M22 42L42 28M36 58L56 44M50 76L70 62" stroke="#7d2a35" stroke-width="5"/></g>`],
  barba: [120, 90, `<path ${TRAZO} fill="#4a3528" fill-opacity=".82" stroke="#33231a" stroke-width="3" d="M8 8Q14 58 34 72Q48 88 60 84Q72 88 86 72Q106 58 112 8Q96 34 78 32Q60 22 42 32Q24 34 8 8Z"/>`],
  pecas: [110, 60, `<g fill="#9a5a34">${[[14, 22, 5], [30, 36, 4], [26, 14, 4], [42, 24, 4.5], [70, 24, 4.5], [84, 14, 4], [82, 36, 4], [98, 22, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`],
  // lo que no es suyo
  raspa: [170, 60, `<g ${TRAZO} stroke="${OSC}" stroke-width="4" fill="#f3e9d2"><path d="M8 30Q24 6 46 16V44Q24 54 8 30Z"/><circle cx="26" cy="26" r="3" fill="${OSC}"/><path fill="none" d="M46 30H140M66 12L72 30L66 48M88 14L94 30L88 46M110 17L115 30L110 43"/><path d="M138 30L162 12V48Z"/></g>`],
  flauta: [180, 50, `<g ${TRAZO} stroke="${OSC}" stroke-width="4"><rect x="6" y="14" width="168" height="22" rx="9" fill="#c98f4e"/><path d="M14 20H164" stroke="#efc486"/><g fill="${OSC}"><circle cx="70" cy="25" r="4"/><circle cx="92" cy="25" r="4"/><circle cx="114" cy="25" r="4"/><circle cx="136" cy="25" r="4"/></g></g>`],
};
