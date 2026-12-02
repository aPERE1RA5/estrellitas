// Láminas para colorear: dibujos de línea originales (hechos aquí, sin derechos de terceros).
//
// Cada lámina tiene `partes` (zonas que se pueden pintar, con su nombre para la voz: «Pinta la puerta de rojo»)
// y `lineas` (detalles que solo se dibujan, como ojos o bigotes). Todo en una caja de 200 × 160.
// Las partes se pintan en orden: una parte posterior queda ENCIMA de las anteriores (la puerta sobre el muro).
// Para añadir una lámina: un objeto más en LAMINAS con id único (el id no se guarda en ningún sitio).

/** Elipse (con giro opcional en grados) como trazado SVG. */
export function elipse(cx, cy, rx, ry, giro = 0) {
  const a = (giro * Math.PI) / 180;
  const dx = rx * Math.cos(a);
  const dy = rx * Math.sin(a);
  const f = (n) => +n.toFixed(2);
  return `M${f(cx - dx)} ${f(cy - dy)}a${rx} ${ry} ${giro} 1 0 ${f(2 * dx)} ${f(2 * dy)}a${rx} ${ry} ${giro} 1 0 ${f(-2 * dx)} ${f(-2 * dy)}Z`;
}
const circulo = (cx, cy, r) => elipse(cx, cy, r, r);

export const LAMINAS = [
  {
    id: 'castillo', icono: '🏰',
    partes: [
      { id: 'cielo', nombre: 'el cielo', d: 'M0 0h200v150H0Z', fondo: true },
      { id: 'suelo', nombre: 'la hierba', d: 'M0 150h200v10H0Z' },
      { id: 'torre-i', nombre: 'una torre', d: 'M22 150V64h40v86Z' },
      { id: 'torre-d', nombre: 'una torre', d: 'M138 150V64h40v86Z' },
      { id: 'muro', nombre: 'el muro', d: 'M62 150V84h76v66Z' },
      { id: 'puerta', nombre: 'la puerta', d: 'M86 150v-28a14 14 0 0 1 28 0v28Z' },
      { id: 'tejado-i', nombre: 'un tejado', d: 'M16 64L42 26L68 64Z' },
      { id: 'tejado-d', nombre: 'un tejado', d: 'M132 64L158 26L184 64Z' },
      { id: 'bandera', nombre: 'la bandera', d: 'M158 8l24 8l-24 8Z' },
      { id: 'ventana-i', nombre: 'una ventana', d: 'M35 104v-12a7 7 0 0 1 14 0v12Z' },
      { id: 'ventana-d', nombre: 'una ventana', d: 'M151 104v-12a7 7 0 0 1 14 0v12Z' },
      { id: 'sol', nombre: 'el sol', d: circulo(100, 34, 14) },
    ],
    lineas: ['M158 26V6', 'M62 84h76', 'M100 122v28'],
  },
  {
    id: 'gato', icono: '🐱',
    partes: [
      { id: 'fondo', nombre: 'el fondo', d: 'M0 0h200v160H0Z', fondo: true },
      { id: 'cuerpo', nombre: 'el cuerpo', d: elipse(100, 132, 46, 30) },
      { id: 'cola', nombre: 'la cola', d: 'M140 140c26 0 38-20 30-44c-2-6 6-8 8-2c10 30-6 56-36 56Z' },
      { id: 'orejas', nombre: 'las orejas', d: 'M58 62L62 18L92 44ZM142 62L138 18L108 44Z' },
      { id: 'cara', nombre: 'la cara', d: elipse(100, 72, 46, 38) },
      { id: 'nariz', nombre: 'la nariz', d: 'M94 78h12l-6 7Z' },
      { id: 'lazo', nombre: 'el lazo', d: 'M100 112l-18-10v20Zm0 0l18-10v20Z' },
    ],
    lineas: [circulo(84, 66, 5), circulo(116, 66, 5), 'M100 85v5m0 0c-4 5-10 5-12 1m12-1c4 5 10 5 12 1',
      'M74 80l-24-4M74 84l-24 4M126 80l24-4M126 84l24 4'],
  },
  {
    id: 'magdalena', icono: '🧁',
    partes: [
      { id: 'fondo', nombre: 'el fondo', d: 'M0 0h200v160H0Z', fondo: true },
      { id: 'plato', nombre: 'el plato', d: elipse(100, 150, 70, 8) },
      { id: 'molde', nombre: 'el molde', d: 'M56 92h88l-12 56H68Z' },
      { id: 'nata', nombre: 'la nata', d: 'M50 94c-6-20 14-26 22-20c0-18 22-24 28-12c6-12 28-6 28 12c8-6 28 0 22 20Z' },
      { id: 'cereza', nombre: 'la cereza', d: circulo(100, 46, 11) },
      { id: 'grageas', nombre: 'las grageas', d: `${circulo(76, 80, 4)}${circulo(96, 72, 4)}${circulo(118, 80, 4)}${circulo(134, 88, 4)}${circulo(64, 88, 4)}` },
    ],
    lineas: ['M100 35c2-10 8-16 16-18', 'M78 94l4 54M100 94v54M122 94l-4 54'],
  },
  {
    id: 'pez', icono: '🐠',
    partes: [
      { id: 'agua', nombre: 'el agua', d: 'M0 0h200v160H0Z', fondo: true },
      { id: 'arena', nombre: 'la arena', d: 'M0 140c40-10 80 8 120 0s60-6 80 0v20H0Z' },
      { id: 'alga', nombre: 'el alga', d: 'M24 142c-10-20 10-30 0-50c-6-12 6-14 8-4c8 20-10 30 2 54Z' },
      { id: 'cola', nombre: 'la cola', d: 'M140 76l40-28v60Z' },
      { id: 'cuerpo', nombre: 'el cuerpo', d: elipse(98, 76, 50, 32) },
      { id: 'aleta', nombre: 'la aleta', d: 'M92 46c6-22 30-22 36-4Z' },
      { id: 'raya', nombre: 'la raya', d: 'M100 46c10 20 10 40 0 61c10 0 16-30 16-31s-6-24-16-30Z' },
      { id: 'burbujas', nombre: 'las burbujas', d: `${circulo(40, 50, 6)}${circulo(30, 30, 4)}${circulo(44, 16, 3)}` },
    ],
    lineas: [circulo(66, 70, 5), 'M52 86c6 4 12 4 16 0'],
  },
  {
    id: 'mariposa', icono: '🦋',
    partes: [
      { id: 'fondo', nombre: 'el fondo', d: 'M0 0h200v160H0Z', fondo: true },
      { id: 'alas', nombre: 'las alas grandes', d: elipse(66, 56, 36, 26, -30) + elipse(134, 56, 36, 26, 30) },
      { id: 'alas-p', nombre: 'las alas pequeñas', d: elipse(74, 108, 26, 18, 30) + elipse(126, 108, 26, 18, -30) },
      { id: 'cuerpo', nombre: 'el cuerpo', d: elipse(100, 84, 9, 46) },
      { id: 'lunares', nombre: 'los lunares', d: `${circulo(62, 54, 9)}${circulo(138, 54, 9)}${circulo(76, 110, 6)}${circulo(124, 110, 6)}` },
    ],
    lineas: ['M96 40c-6-14-14-22-22-24M104 40c6-14 14-22 22-24', circulo(73, 16, 3), circulo(127, 16, 3)],
  },
  {
    id: 'flor', icono: '🌷',
    partes: [
      { id: 'fondo', nombre: 'el fondo', d: 'M0 0h200v160H0Z', fondo: true },
      { id: 'maceta', nombre: 'la maceta', d: 'M72 124h56l-8 34H80Z' },
      { id: 'tallo', nombre: 'el tallo', d: 'M97 70h6v54h-6Z' },
      { id: 'hojas', nombre: 'las hojas', d: elipse(80, 102, 18, 7, 30) + elipse(120, 96, 18, 7, -30) },
      { id: 'petalos', nombre: 'los pétalos',
        d: [0, 72, 144, 216, 288].map((g) => {
          const a = ((g - 90) * Math.PI) / 180;
          return circulo(100 + 24 * Math.cos(a), 52 + 24 * Math.sin(a), 16);
        }).join('') },
      { id: 'centro', nombre: 'el centro', d: circulo(100, 52, 13) },
      { id: 'sol', nombre: 'el sol', d: circulo(170, 26, 14) },
    ],
    lineas: ['M72 124h56'],
  },
  {
    id: 'casa', icono: '🏠',
    partes: [
      { id: 'cielo', nombre: 'el cielo', d: 'M0 0h200v140H0Z', fondo: true },
      { id: 'hierba', nombre: 'la hierba', d: 'M0 140h200v20H0Z' },
      { id: 'chimenea', nombre: 'la chimenea', d: 'M126 30h16v34h-16Z' },
      { id: 'pared', nombre: 'la pared', d: 'M50 140V72h100v68Z' },
      { id: 'tejado', nombre: 'el tejado', d: 'M38 76L100 26L162 76Z' },
      { id: 'puerta', nombre: 'la puerta', d: 'M88 140v-36h24v36Z' },
      { id: 'ventana', nombre: 'la ventana', d: 'M60 90h20v20H60Z' },
      { id: 'ventana-2', nombre: 'la otra ventana', d: 'M120 90h20v20h-20Z' },
      { id: 'nube', nombre: 'la nube', d: 'M20 40c-8 0-8-12 2-12c0-10 16-12 20-4c6-6 18-2 16 8c8 0 8 8 0 8Z' },
    ],
    lineas: ['M70 90v20M60 100h20', 'M130 90v20M120 100h20', circulo(106, 124, 2)],
  },
  {
    id: 'corona', icono: '👑',
    partes: [
      { id: 'fondo', nombre: 'el fondo', d: 'M0 0h200v160H0Z', fondo: true },
      { id: 'cojin', nombre: 'el cojín', d: 'M24 140c0-14 152-14 152 0c0 14-152 14-152 0Z' },
      { id: 'corona', nombre: 'la corona', d: 'M40 122L30 50L70 86L100 36L130 86L170 50L160 122Z' },
      { id: 'banda', nombre: 'la banda', d: 'M40 122h120v-16H40Z' },
      { id: 'joya-1', nombre: 'la joya del centro', d: circulo(100, 114, 6) },
      { id: 'joyas', nombre: 'las joyas', d: `${circulo(64, 114, 5)}${circulo(136, 114, 5)}` },
      { id: 'puntas', nombre: 'las bolitas', d: `${circulo(30, 46, 7)}${circulo(100, 32, 7)}${circulo(170, 46, 7)}` },
    ],
    lineas: [],
  },
];

/** Partes con nombre único en su lámina (para pedirlas por su nombre sin confusiones). */
export const partesConNombreUnico = (lamina) =>
  lamina.partes.filter((p) => !p.fondo && lamina.partes.filter((q) => q.nombre === p.nombre).length === 1);
