// Lo poco que no sale de las láminas del Bosque (orden AF): la llama, la huella de luz, el aro de ir de puntillas, los nudos de la tela y el arcoíris.
const ARCO = ['#f2667d', '#f79a4e', '#fbd65a', '#7fd58a', '#69b7ee', '#9a86e0'];
const DIBUJOS = {
  llama: [40, 64, '<defs><radialGradient id="f" cy=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd257"/><stop offset="1" stop-color="#f58a2a"/></radialGradient></defs><path fill="url(#f)" d="M20 2Q36 26 34 44Q32 62 20 62Q8 62 6 44Q6 28 20 2Z"/>'],
  huella: [80, 80, '<g fill="#fff"><ellipse cx="40" cy="52" rx="17" ry="14"/><ellipse cx="17" cy="33" rx="7" ry="10" transform="rotate(-24 17 33)"/><ellipse cx="32" cy="20" rx="7.5" ry="11"/><ellipse cx="50" cy="20" rx="7.5" ry="11"/><ellipse cx="65" cy="33" rx="7" ry="10" transform="rotate(24 65 33)"/></g>'],
  aro: [160, 160, '<circle cx="80" cy="80" r="70" fill="#fff" fill-opacity=".12"/><circle cx="80" cy="80" r="70" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="20 14"/>'],
  fila: [8, 32, '<defs><linearGradient id="h" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="8" height="32" fill="url(#h)"/>'],
  lisa: [64, 64, '<rect y="3" width="64" height="58" fill="#fff"/>'],
  arcoiris: [400, 210, ARCO.map((c, i) => `<path fill="none" stroke="${c}" stroke-opacity=".85" stroke-width="13" d="M${20 + i * 12} 210A${180 - i * 12} ${180 - i * 12} 0 0 1 ${380 - i * 12} 210"/>`).join('')],
  pulsera: [120, 60, ARCO.map((c, i) => `<ellipse cx="60" cy="${18 + i * 4.6}" rx="52" ry="13" fill="none" stroke="${c}" stroke-width="5"/>`).join('')],
  ...Object.fromEntries(Array.from({ length: 15 }, (_, i) => [`nudo-${i + 1}`, [100, 100, `<circle cx="50" cy="50" r="44" fill="#e9eefb" stroke="#39406b" stroke-width="5"/><circle cx="50" cy="50" r="36" fill="none" stroke="#b9c4ea" stroke-width="2.5" stroke-dasharray="7 5"/><text x="50" y="${i > 8 ? 68 : 71}" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="${i > 8 ? 50 : 60}" text-anchor="middle" fill="#2a2f5c">${i + 1}</text>`]])),
};
