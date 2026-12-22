// Las escenas de «Encuentra las diferencias»: un fondo dibujado en SVG (400 × 340) y encima dibujos de la app.
// `fondo(color)` recibe el color de cada parte que puede cambiar. Las cosas no se pisan (hay prueba): tampoco donde se mueven.
export const ESCENAS = [
  {
    id: 'jardin',
    partes: [{ id: 'tejado', x: 78, y: 118, colores: ['#e57373', '#5c8ee6'] }, { id: 'puerta', x: 78, y: 196, colores: ['#8d6e63', '#ab47bc'] }],
    fondo: (c) => `<rect width="400" height="340" fill="#bfe6ff"/><ellipse cx="90" cy="250" rx="230" ry="80" fill="#a5d68a"/><ellipse cx="330" cy="260" rx="220" ry="90" fill="#8fcb78"/>
      <rect y="235" width="400" height="105" fill="#7cc06a"/><path d="M62 228 Q70 290 20 340 H110 Q120 280 96 228Z" fill="#f3dfb2"/>
      <rect x="30" y="140" width="96" height="90" rx="4" fill="#fff6e0"/><path d="M18 144 L78 88 L138 144Z" fill="${c.tejado}"/><rect x="62" y="172" width="32" height="58" rx="14" fill="${c.puerta}"/><circle cx="87" cy="203" r="3" fill="#ffe082"/>`,
    cosas: [
      { id: 'sol', e: '☀️', x: 350, y: 48, t: 70, cambios: ['otro', 'falta'], otro: '🌙' },
      { id: 'nube', e: '☁️', x: 178, y: 45, t: 72, cambios: ['falta', 'mueve'], a: [62, 45] },
      { id: 'pajaro', e: '🐦', x: 265, y: 66, t: 48, cambios: ['falta', 'grande', 'otro'], otro: '🦋' },
      { id: 'arbol', e: '🌳', x: 340, y: 158, t: 108, cambios: ['otro'], otro: '🌲' },
      { id: 'abeja', e: '🐝', x: 192, y: 122, t: 46, cambios: ['falta', 'grande'] },
      { id: 'flor', e: '🌷', x: 168, y: 216, t: 56, cambios: ['falta', 'grande', 'otro'], otro: '🌼' },
      { id: 'gato', e: '🐱', x: 248, y: 208, t: 58, cambios: ['falta', 'otro', 'mueve'], otro: '🐶', a: [50, 292] },
      { id: 'seta', e: '🍄', x: 138, y: 296, t: 50, cambios: ['falta', 'grande', 'otro'], otro: '🐞' },
      { id: 'pato', e: '🦆', x: 226, y: 296, t: 56, cambios: ['falta', 'otro'], otro: '🐸' },
      { id: 'conejo', e: '🐰', x: 334, y: 284, t: 60, cambios: ['falta', 'grande', 'otro'], otro: '🐼' },
    ],
  },
  {
    id: 'mar',
    partes: [{ id: 'alga', x: 372, y: 270, colores: ['#43a047', '#ec407a'] }, { id: 'roca', x: 212, y: 298, colores: ['#8d99ae', '#ffa94d'] }],
    fondo: (c) => `<rect width="400" height="340" fill="#4fc3f7"/><rect width="400" height="150" fill="#81d4fa"/><rect width="400" height="70" fill="#b3e5fc"/>
      <path d="M0 292 Q100 262 200 288 T400 280 V340 H0Z" fill="#ffe0a3"/><path d="M168 322 Q172 276 208 272 Q250 270 256 322Z" fill="${c.roca}"/>
      <path d="M360 318 Q346 280 362 256 Q372 232 362 212 M382 318 Q396 286 380 262 Q372 244 384 226" fill="none" stroke="${c.alga}" stroke-width="13" stroke-linecap="round"/>
      <g fill="#ffffff" opacity=".7"><circle cx="140" cy="140" r="6"/><circle cx="150" cy="122" r="4"/><circle cx="262" cy="190" r="6"/><circle cx="270" cy="172" r="4"/></g>`,
    cosas: [
      { id: 'pez', e: '🐠', x: 66, y: 118, t: 64, cambios: ['falta', 'grande', 'otro'], otro: '🐟' },
      { id: 'delfin', e: '🐬', x: 62, y: 38, t: 66, cambios: ['falta', 'otro', 'mueve'], otro: '🦈', a: [178, 40] },
      { id: 'ballena', e: '🐳', x: 340, y: 48, t: 76, cambios: ['falta', 'otro'], otro: '🦭' },
      { id: 'pulpo', e: '🐙', x: 318, y: 138, t: 82, cambios: ['falta', 'otro'], otro: '🐸' },
      { id: 'sirena', e: '🧜‍♀️', x: 202, y: 146, t: 92, cambios: ['falta', 'otro'], otro: '🧚' },
      { id: 'tortuga', e: '🐢', x: 60, y: 210, t: 62, cambios: ['falta', 'grande'] },
      { id: 'concha', e: '🐚', x: 46, y: 300, t: 46, cambios: ['falta', 'grande', 'otro'], otro: '🦆' },
      { id: 'ancla', e: '⚓', x: 122, y: 290, t: 52, cambios: ['falta', 'otro'], otro: '👑' },
      { id: 'diamante', e: '💎', x: 306, y: 296, t: 46, cambios: ['falta', 'grande', 'otro'], otro: '⭐' },
    ],
  },
  {
    id: 'juguetes',
    partes: [{ id: 'alfombra', x: 178, y: 302, colores: ['#f8a5c2', '#7ed6a5'] }, { id: 'cortina', x: 268, y: 84, colores: ['#ffd166', '#74b9ff'] }],
    fondo: (c) => `<rect width="400" height="340" fill="#fdebd3"/><rect y="225" width="400" height="115" fill="#d9a873"/><rect y="221" width="400" height="8" fill="#fff"/>
      <rect x="258" y="22" width="124" height="108" rx="6" fill="#fff"/><rect x="266" y="30" width="108" height="92" fill="#bfe6ff"/><path d="M318 30 V122 M266 76 H374" stroke="#fff" stroke-width="6"/>
      <path d="M250 16 H292 Q286 80 252 140Z" fill="${c.cortina}"/><path d="M390 16 H348 Q354 80 388 140Z" fill="${c.cortina}"/><rect x="242" y="10" width="156" height="10" rx="5" fill="#a1887f"/>
      <rect x="18" y="98" width="200" height="12" rx="4" fill="#a1887f"/><ellipse cx="178" cy="296" rx="120" ry="34" fill="${c.alfombra}"/><ellipse cx="178" cy="296" rx="92" ry="23" fill="none" stroke="#fff" stroke-width="5"/>`,
    cosas: [
      { id: 'unicornio', e: '🦄', x: 50, y: 66, t: 60, cambios: ['falta', 'otro'], otro: '🦁' },
      { id: 'libros', e: '📚', x: 122, y: 70, t: 54, cambios: ['falta', 'otro'], otro: '🎁' },
      { id: 'yoyo', e: '🪀', x: 190, y: 72, t: 46, cambios: ['falta', 'otro'], otro: '⏰' },
      { id: 'globo', e: '🎈', x: 214, y: 168, t: 62, cambios: ['falta', 'grande', 'mueve'], a: [320, 74] },
      { id: 'osito', e: '🧸', x: 56, y: 196, t: 88, cambios: ['falta', 'otro'], otro: '🐰' },
      { id: 'robot', e: '🤖', x: 140, y: 192, t: 66, cambios: ['falta', 'otro'], otro: '👸' },
      { id: 'tren', e: '🚂', x: 324, y: 204, t: 84, cambios: ['falta', 'otro'], otro: '🚗' },
      { id: 'pelota', e: '⚽', x: 112, y: 284, t: 48, cambios: ['falta', 'grande'] },
      { id: 'puzle', e: '🧩', x: 246, y: 284, t: 46, cambios: ['falta', 'grande', 'otro'], otro: '⭐' },
      { id: 'tambor', e: '🥁', x: 344, y: 292, t: 62, cambios: ['falta', 'otro'], otro: '🎨' },
    ],
  },
  {
    id: 'espacio',
    partes: [{ id: 'planeta', x: 62, y: 62, colores: ['#ff9f68', '#7ed6a5'] }, { id: 'suelo', x: 200, y: 312, colores: ['#b8b5d6', '#f3c969'] }],
    fondo: (c) => `<rect width="400" height="340" fill="#2d2a5e"/><circle cx="260" cy="120" r="130" fill="#3c3878"/>
      <g fill="#fff"><circle cx="140" cy="24" r="3"/><circle cx="256" cy="28" r="2.5"/><circle cx="386" cy="120" r="3"/><circle cx="20" cy="140" r="3"/><circle cx="230" cy="120" r="2.5"/><circle cx="130" cy="128" r="3"/><circle cx="285" cy="190" r="3"/><circle cx="14" cy="224" r="2.5"/></g>
      <circle cx="62" cy="62" r="32" fill="${c.planeta}"/><ellipse cx="62" cy="62" rx="54" ry="13" fill="none" stroke="#ffe7a3" stroke-width="7" transform="rotate(-18 62 62)"/>
      <path d="M0 268 Q110 232 210 262 T400 250 V340 H0Z" fill="${c.suelo}"/><g fill="#000" opacity=".12"><ellipse cx="190" cy="320" rx="26" ry="8"/><ellipse cx="270" cy="282" rx="18" ry="6"/><ellipse cx="20" cy="320" rx="20" ry="7"/></g>`,
    cosas: [
      { id: 'estrella', e: '🌟', x: 196, y: 58, t: 52, cambios: ['falta', 'grande', 'mueve'], a: [40, 165] },
      { id: 'tierra', e: '🌍', x: 334, y: 58, t: 78, cambios: ['falta', 'otro'], otro: '🌙' },
      { id: 'cohete', e: '🚀', x: 122, y: 168, t: 90, cambios: ['falta', 'otro'], otro: '✈️' },
      { id: 'astronauta', e: '👩‍🚀', x: 222, y: 204, t: 88, cambios: ['falta', 'otro'], otro: '👸' },
      { id: 'cometa', e: '⭐', x: 268, y: 102, t: 42, cambios: ['falta', 'grande', 'otro'], otro: '💎' },
      { id: 'robot', e: '🤖', x: 342, y: 184, t: 76, cambios: ['falta', 'otro'], otro: '🐻' },
      { id: 'perro', e: '🐶', x: 66, y: 268, t: 58, cambios: ['falta', 'otro'], otro: '🐱' },
      { id: 'pollito', e: '🐥', x: 142, y: 282, t: 46, cambios: ['falta', 'grande', 'otro'], otro: '🐸' },
      { id: 'helado', e: '🍦', x: 330, y: 288, t: 52, cambios: ['falta', 'grande', 'otro'], otro: '🎁' },
    ],
  },
];
