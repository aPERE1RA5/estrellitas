// Imágenes propias: dibujos que la familia sube desde la tablet.
//
// Se guardan SOLO en la tablet (IndexedDB), ya recortadas y optimizadas, y nunca
// se suben a GitHub ni a ningún servidor. Si un hueco no tiene imagen propia,
// los juegos usan el dibujo que trae la app (el emoji del JSON).
//
// Cada imagen tiene una clave que dice dónde se usa:
//   vocales/a/abeja   -> el ejemplo "abeja" del ítem "a" de vocales
//   animales/vaca     -> el propio ítem (su campo "emoji")
//   favoritos/xxxx    -> «Personajes» (tipo Disney): premio al terminar, colorear en grande, fichas y juegos en familia
//   familia/xxxx      -> «Fotos de la familia»: fichas de cada jugador (con su nombre), memoria, puzle, dominó, bingo
//   dibujo/1f431      -> una foto que sustituye a ese dibujo (aquí, el gato 🐱) EN TODA LA APP
//   letra/A, letra/7  -> otro estilo para esa letra (mayúscula) o número cuando se MUESTRA en los juegos
//   yo/pie, yo/look-hada-pie, yo/mascota-gato, yo/comp-nube… -> «Mi personaje»: su ilustración (poses, looks, mascotas y compañeros)
//   mision/xxxx       -> foto de una misión hecha en casa (se lee bajo demanda: álbum y Familia)
//   foto/xxxx         -> las fotos que hace en su estudio («Mis fotos»)
//   dibujos/xxxx      -> lo que ella pinta en el taller de pintura («Mis cuadros»)
import * as bd from './db.js';
import { idAudio } from './frases.js';
import { claveEmoji } from './emoji.js';
import { temaActual, IDS_TEMAS } from './temporadas.js';
import { TODAS, PAGINA_AVENTURAS } from './coleccion.js';
import { imagenesDelAvatar, imagenesDelAvatarPuesto, avatarValido } from './avatar.js';

export const PREFIJO_FAVORITOS = 'favoritos/';
export const PREFIJO_DIBUJO = 'dibujo/';
export const PREFIJO_CUADROS = 'dibujos/';
export const PREFIJO_TEMA = 'tema/';
export const PREFIJO_FAMILIA = 'familia/';
export const PREFIJO_LETRAS = 'letra/';
export const PREFIJO_YO = 'yo/';
export const PREFIJO_MISION = 'mision/'; // fotos de las misiones en casa (core/misiones.js)
export const PREFIJO_FOTO = 'foto/'; // las fotos que hace ella en su estudio (ui/estudio.js): se leen al abrir el álbum o su cuarto
const PREFIJO_VOZ = 'voz/'; // la voz de la familia en los cuentos (core/cuentos.js): solo se lee al abrir uno
export const PREFIJO_CANCION = 'cancion/'; // canciones propias de la familia para la música de ambiente (se guardan como las imágenes)

const ESPERA_BAJA = 30000; // ms
/**
 * clave -> dirección de la imagen. Guarda el blob y crea la dirección (objectURL) la primera vez que se pide: crear 250 a la vez al
 * arrancar costaba ~550 ms con el procesador ×6 y casi ninguna se usa en la pantalla de inicio.
 */
class Direcciones {
  #blobs = new Map();
  #urls = new Map();
  has(k) { return this.#blobs.has(k); }
  get(k) {
    if (!this.#blobs.has(k)) return undefined;
    if (!this.#urls.has(k)) this.#urls.set(k, URL.createObjectURL(this.#blobs.get(k)));
    return this.#urls.get(k);
  }
  set(k, blob) { this.delete(k); this.#blobs.set(k, blob); return this; }
  delete(k) {
    // La dirección vieja sigue valiendo un rato: algo en pantalla puede estar empezando a cargarla justo ahora.
    const vieja = this.#urls.get(k);
    if (vieja) setTimeout(() => URL.revokeObjectURL(vieja), ESPERA_BAJA);
    this.#urls.delete(k);
    return this.#blobs.delete(k);
  }
  keys() { return this.#blobs.keys(); }
  *values() { for (const k of this.#blobs.keys()) yield this.get(k); }
  *[Symbol.iterator]() { for (const k of this.#blobs.keys()) yield [k, this.get(k)]; }
  tiene(url) { for (const u of this.#urls.values()) if (u === url) return true; return false; }
  clear() { for (const u of this.#urls.values()) URL.revokeObjectURL(u); this.#urls.clear(); this.#blobs.clear(); }
}
const urls = new Direcciones();
/** ¿Sigue existiendo esta dirección? (al borrar o cambiar una imagen, su `blob:` deja de valer) */
export const urlVigente = (url) => !url.startsWith('blob:') || urls.tiene(url);
// Nombre opcional de una imagen («papá», «la abuela», «Elsa»): se dice en voz alta («le toca a papá»).
// Se guarda en el almacén «estado» (viaja en la copia de seguridad sin cambiar su formato).
const CLAVE_NOMBRES = bd.CLAVE_NOMBRES_IMAGENES;
let nombres = {};

export const claveItem = (asignatura, item) => `${asignatura}/${item}`;
// Si el ejemplo no tiene palabra, se usa el código del emoji (p. ej. "1f337").
const codigoEmoji = (e = '') => claveEmoji(e);
/** Clave de la foto que sustituye a un dibujo (emoji) en toda la app. */
export const claveDibujo = (emoji) => PREFIJO_DIBUJO + claveEmoji(emoji);
export const claveEjemplo = (asignatura, item, ejemplo) =>
  `${asignatura}/${item}/${(ejemplo.palabra && idAudio(ejemplo.palabra)) || codigoEmoji(ejemplo.emoji)}`;

function ponerUrl(clave, blob) {
  urls.set(clave, blob);
}

/** Cargar al arrancar la app. */
export async function cargarImagenes() {
  await bd.migrarImagenesDePrueba().catch(() => {}); // modo prueba: las imágenes de la familia viven en la base real
  // Las fotos de las misiones solo se leen al abrir el álbum o Familia (pueden ser muchas).
  // Lo de «Mi personaje» (yo/…, unos 33 KB cada imagen) se carga bajo demanda: al arrancar solo lo que lleva puesto.
  for (const r of await bd.todosSin('imagenes', PREFIJO_YO, PREFIJO_MISION, PREFIJO_VOZ, PREFIJO_FOTO)) if (r.blob) ponerUrl(r.clave, r.blob);
  nombres = (await bd.leer('estado', CLAVE_NOMBRES)) || {};
  if (!(await bd.leer('estado', 'subidasAjustadas'))) enReposo(() => ajustarSubidas()); // una sola vez, sin retrasar el arranque
  await asegurarYo([...imagenesDelAvatarPuesto(avatarValido(await bd.leer('estado', 'avatar'))), ...(temaActual() ? ['tema-' + temaActual()] : []), ...imagenesDeEstrellita()]);
}

/**
 * Las letras y números se subieron en cuadrados con margen: «11» se veía con un hueco enorme entre las cifras. En memoria se
 * usan recortadas a su contenido (la base de datos no se toca: la copia de seguridad guarda lo subido).
 */
async function recortarAlContenido(blob) {
  const bmp = await createImageBitmap(blob);
  const c = document.createElement('canvas');
  c.width = bmp.width;
  c.height = bmp.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0);
  bmp.close?.();
  const { data: d, width: w, height: h } = g.getImageData(0, 0, c.width, c.height);
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0 || (x1 - x0 + 1 >= w * 0.97 && y1 - y0 + 1 >= h * 0.97)) return null; // vacía o ya ajustada
  const [cw, ch] = [x1 - x0 + 1, y1 - y0 + 1];
  const o = document.createElement('canvas');
  o.width = cw;
  o.height = ch;
  o.getContext('2d').drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
  return new Promise((r) => o.toBlob(r, 'image/webp', 0.92));
}
/** Reduce un blob cuyo lado mayor pase de `max` (null si no hace falta). */
async function reducirA(blob, max) {
  const bmp = await createImageBitmap(blob);
  if (Math.max(bmp.width, bmp.height) <= max * 1.1) { bmp.close?.(); return null; }
  const k = max / Math.max(bmp.width, bmp.height);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return new Promise((r) => c.toBlob(r, 'image/webp', 0.88));
}

/**
 * Una sola vez, en reposo: lo subido antes de estas mejoras se deja como se sube ahora (letras sin margen, decorados a 256 y
 * dibujos a 384: decodificar un 512 para dibujarlo a 60 px gasta tiempo y memoria en la tablet). Lo nuevo ya se sube así.
 */
async function ajustarSubidas() {
  for (const k of [...urls.keys()]) {
    const max = k.startsWith(PREFIJO_TEMA) ? 256 : k.startsWith(PREFIJO_DIBUJO) ? 384 : 0;
    if (!max && !k.startsWith(PREFIJO_LETRAS)) continue;
    const r = await bd.leer('imagenes', k).catch(() => null);
    if (!r?.blob) continue;
    const nueva = await (max ? reducirA(r.blob, max) : recortarAlContenido(r.blob)).catch(() => null);
    if (nueva) await bd.escribir('imagenes', { ...r, blob: nueva }); // se estrena al siguiente arranque (cambiar la dirección ahora dejaría en blanco lo que ya se ve)
  }
  await bd.escribir('estado', true, 'subidasAjustadas');
}
const enReposo = (f) => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 8000 }) : setTimeout(f, 3000));

const yoVistas = new Set(); // ids de yo/… ya leídos de la base (estén o no subidos)
/** Lee de la base las imágenes de «Mi personaje» que aún no están en memoria. Hay que esperarla antes de dibujar algo nuevo. */
export async function asegurarYo(ids) {
  const faltan = [...new Set(ids)].filter((id) => !yoVistas.has(id));
  if (!faltan.length) return;
  const filas = await bd.leerVarios('imagenes', faltan.map((id) => PREFIJO_YO + id));
  for (const r of filas) if (r?.blob && !urls.has(r.clave)) ponerUrl(r.clave, r.blob);
  for (const id of faltan) yoVistas.add(id);
}

// Miniaturas (256 px) de las imágenes de «Mi personaje» para las rejillas de la tienda: decodificar 12 de 512 px costaba ~90 ms (CPU ×6).
// Se crean la primera vez que se ven y se guardan en la base (yo/mini/…; no entran en la copia de seguridad: se rehacen solas).
const PREFIJO_MINI = PREFIJO_YO + 'mini/';
const miniVistas = new Set();
export const urlYoMini = (id) => urls.get(PREFIJO_MINI + id) || null;
async function hacerMiniatura(blob) {
  const grande = await createImageBitmap(blob);
  const ancho = Math.min(256, grande.width);
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = Math.round((grande.height * ancho) / grande.width);
  lienzo.getContext('2d').drawImage(grande, 0, 0, lienzo.width, lienzo.height);
  grande.close?.();
  return new Promise((ok) => lienzo.toBlob(ok, 'image/webp', 0.85));
}
/** Deja listas en memoria las miniaturas de esas imágenes (creándolas si faltan). Si algo falla, se usa la imagen grande. */
export async function asegurarMiniaturas(ids) {
  const faltan = [...new Set(ids)].filter((id) => !miniVistas.has(id));
  if (!faltan.length) return;
  for (const id of faltan) miniVistas.add(id);
  const filas = await bd.leerVarios('imagenes', faltan.map((id) => PREFIJO_MINI + id));
  const sin = [];
  filas.forEach((r, i) => { if (r?.blob) ponerUrl(PREFIJO_MINI + faltan[i], r.blob); else sin.push(faltan[i]); });
  if (!sin.length) return;
  await asegurarYo(sin);
  for (const id of sin) {
    const grande = await bd.leer('imagenes', PREFIJO_YO + id).catch(() => null);
    if (!grande?.blob) continue;
    try {
      const mini = await hacerMiniatura(grande.blob);
      if (!mini) continue;
      await bd.escribir('imagenes', { clave: PREFIJO_MINI + id, blob: mini, fecha: grande.fecha });
      ponerUrl(PREFIJO_MINI + id, mini);
    } catch { /* se usará la grande */ }
  }
}
/** Imágenes que se ven pequeñas (islas del mapa, pegatinas, iconos de juegos, «Adivina quién»): usan su miniatura de 256 px. */
const PEGATINAS = [...TODAS, ...PAGINA_AVENTURAS.pegatinas];
export const CON_MINIATURA = /^(carta|isla|peg|juego|adivina|mesa|ficha|flota|topo|fruta|reino|oca|escaleras|parchis)-/;
/** La miniatura si ya está lista; si no, la imagen grande. */
export const urlIcono = (id) => urlYoMini(id) || urlYo(id);
async function olvidarMini(id) {
  miniVistas.delete(id);
  urls.delete(PREFIJO_MINI + id);
  await bd.borrar('imagenes', PREFIJO_MINI + id).catch(() => {});
}

/** Deja lista la imagen de ella vestida del tema de temporada de ahora (el tema puede cambiar desde Familia). */
export const asegurarTemaYo = () => Promise.all([
  asegurarYo([...(temaActual() ? ['tema-' + temaActual()] : []), ...IDS_PREMIOS]),
  asegurarMiniaturas([...IDS_ISLAS.map((i) => `isla-${i}`), ...IDS_JUEGOS.map((j) => `juego-${j}`), ...IDS_ICONOS_MESA]),
]);
/** Deja listos los fondos ilustrados de esas pantallas (por nombre de fondo: «letras», «fin»…) antes de `aplicarFondo`. */
export const asegurarFondos = (nombres) => asegurarYo(nombres.map((n) => `fondo-${n}`));
/** URL del fondo ilustrado de la familia para ese nombre, o null (se ve el degradado con dibujitos de la app). */
export const urlFondo = (nombre) => urlYo(`fondo-${nombre}`);
/** Deja listas las pegatinas ilustradas de esos ids del álbum (o todas si no se dice). */
export const asegurarPegatinas = (ids = PEGATINAS.map((x) => x.id)) => asegurarMiniaturas(ids.map((i) => `peg-${i}`));
/** URL de la ilustración de la familia (pegatina «peg-…», trofeo, regalo o personaje) o null. */
export const urlPremio = (id) => urlYo(id);
/** Lo que Estrellita necesita al arrancar (todo menos `duerme`, que se pide al ir a dormir). */
export const imagenesDeEstrellita = () => [...ESTADOS_ESTRELLA.filter((e) => e !== 'duerme').map((e) => `estrella-${e}`), ...(temaActual() ? [`estrella-${temaActual()}`] : [])];
/** Todas las de «Mi personaje» (para Mis imágenes, que las enseña todas). */
export const cargarTodoYo = () => asegurarYo(POSES_YO.map((p) => p.id));

/** Nombre que la familia ha puesto a una imagen (o ''). */
export const nombreImagen = (clave) => nombres[clave] || '';

export async function ponerNombre(clave, nombre) {
  const limpio = String(nombre || '').trim().slice(0, 30);
  nombres = { ...nombres };
  if (limpio) nombres[clave] = limpio; else delete nombres[clave];
  await bd.escribir('estado', nombres, CLAVE_NOMBRES);
}

/**
 * «Mi personaje»: su ilustración (hecha por la familia, solo en la tablet), una imagen por pose, look, mascota o compañero.
 * Cada una tiene su clave fija yo/<id>. Los ids no se cambian: son las claves de lo guardado.
 * Su look de siempre («base») usa las poses de abajo; cada look comprado, `look-<id>-pie` y `look-<id>-celebra`;
 * las mascotas, `mascota-<id>`, y los compañeros que flotan, `comp-<id>` (ver core/avatar.js).
 */
/** Estrellita (la mascota) en el estilo de ella: un estado por imagen, y una por tema de temporada con su accesorio. */
export const ESTADOS_ESTRELLA = ['idle', 'saluda', 'feliz', 'pensando', 'duerme', 'celebra'];
const NOMBRE_ESTADO = { idle: 'tranquila', saluda: 'saludando', feliz: 'muy feliz', pensando: 'pensando', duerme: 'durmiendo', celebra: 'celebrando' };
const ICONO_ESTADO = { idle: '🙂', saluda: '👋', feliz: '😄', pensando: '🤔', duerme: '😴', celebra: '🎉' };
const ICONO_TEMA = { colegio: '🎒', otono: '🍂', halloween: '🎃', navidad: '🎅', invierno: '⛄', carnaval: '🎭', primavera: '🌸', verano: '☀️' };
/** Lugares del mapa con isla ilustrada: el nombre del archivo es isla-<id>. */
export const IDS_ISLAS = ['repaso', 'vocales', 'letras', 'numeros', 'formas-colores', 'trazos', 'palabras', 'silabas-lectura', 'logica',
  'nociones-espaciales', 'calculo', 'taller', 'mesa', 'reino', 'ingles', 'animales-estaciones', 'cuerpo-emociones', 'cuerpo-humano'];
/** Todo lo del Reino de las Estrellas Perdidas (`reino-<id>`) y sus fondos (`fondo-reino-<pantalla>`). Aquí y no en core/reino.js, que no se carga al arrancar. */
const PARADAS_REINO = ['jardin', 'baile', 'picnic', 'lago', 'torre', 'dragon'];
export const IDS_REINO = [
  'princesa-0', 'princesa-1', 'princesa-2', 'princesa-3', 'princesa-4', 'princesa-5', 'princesa-6', 'princesa-corona', 'unicornio', 'unicornio-feliz',
  'dragon', 'dragon-feliz', 'castillo', 'llave', 'corona', 'joya-1', 'joya-2', 'joya-3', 'joya-4', 'joya-5', 'varita', 'zapatos', 'arcoiris', 'espejo', 'capa',
  'zapato', 'abanico', 'mochila', 'flor-1', 'flor-2', 'flor-3', 'flor-4', 'flor-5',
  'telon', 'lamina-castillo', 'lamina-unicornio', 'lamina-dragon', ...[...PARADAS_REINO, 'castillo'].map((p) => `parada-${p}`),
].map((x) => `reino-${x}`);
export const IDS_FONDOS_REINO = ['inicio', 'mapa', ...PARADAS_REINO, 'castillo'].map((x) => `fondo-reino-${x}`);
/** Pantallas sin asignatura que también pueden llevar un fondo de la familia (sin él, siguen como siempre). */
const FONDOS_PANTALLA = { mesa: 'Jugamos en familia', cuentos: 'la librería de cuentos', taller: 'el taller', album: 'el álbum', avatar: 'Mi avatar (la tienda)', cuarto: 'su cuarto', dormir: 'la pantalla de «a dormir»' };
/** Fondos de pantalla ilustrados: uno por asignatura, el del repaso, el del final de sesión, el del reino y los de las pantallas de arriba. */
export const IDS_FONDOS = ['vocales', 'letras', 'numeros', 'formas-colores', 'trazos', 'palabras', 'silabas-lectura', 'logica', 'calculo',
  'nociones-espaciales', 'cuerpo-humano', 'cuerpo-emociones', 'repaso', 'fin', 'reino', ...Object.keys(FONDOS_PANTALLA)];
/** Imagen entera de cada muñeco del cuerpo humano (`cuerpo-<figura>`): de ella se recorta cada pieza (ver ui/cuerpo.js). */
export const IDS_CUERPO = ['musculos', 'huesos', 'organos'];
/** La cara sin cejas, ojos ni boca y una cara por emoción (`cara-<id>`): de ellas se montan las caritas (ver ui/cuerpo.js). */
export const IDS_CARAS = ['base', 'contenta', 'triste', 'enfadada', 'asustada', 'sorprendida', 'tranquila'];
/** Premios y personajes ilustrados: trofeos, regalo y los 12 de «Adivina quién» (p1…p12). Las pegatinas son `peg-<id>`. */
export const IDS_PREMIOS = ['trofeo-medalla', 'trofeo-copa', 'regalo-cerrado', 'regalo-abierto'];
/** Un icono ilustrado por juego (`juego-<id del juego>`): la baldosa de cada juego al elegir qué jugar. */
export const IDS_JUEGOS = ['elegir', 'globos', 'contar', 'memoria', 'unir', 'clasificar', 'trazar', 'laberinto', 'unir-puntos', 'palabras', 'colorear', 'construir',
  'serie', 'sombras', 'ruta', 'ordenar', 'intruso', 'calcular', 'silabas', 'lugar', 'fabrica', 'escenas', 'busca', 'muneco', 'cara'];
/**
 * Jugamos en familia con dibujos de la familia: el icono de cada juego (`mesa-<id>`), el de sus opciones (`mesa-op-<nombre>`, por el
 * emoji que llevan hoy) y las fichas de la app (`ficha-<id>`). Si no están subidas, se ven los emojis de siempre.
 */
export const IDS_MESA = ['escaleras', 'oca', 'memoria-turnos', 'tres', 'cuatro', 'domino', 'bingo', 'adivina', 'carrera', 'puzle', 'flota', 'topo', 'fruta', 'parchis', 'diferencias'];
export const ICONOS_OPCION_MESA = {
  '🖼️': 'imagenes', '👪': 'familia', '📷': 'fotos', '👸': 'personajes', '🍓': 'dibujos', '🃏': 'cartas', '🎲': 'dado', '🎱': 'bola',
  '🔢': 'numeros', '🧩': 'puzle', '⚔️': 'duelo', '🤫': 'secreto', '🤖': 'tablet', '🙈': 'persona', '❓': 'pregunta', '🌀': 'laberinto',
  '🐣': 'pequeno', '🐥': 'mediano', '🦉': 'grande', '🚀': 'cohete', '🤝': 'equipo', '🕳️': 'agujero', '⏳': 'tiempo', '🧺': 'cesta', '♟️': 'ficha', '🔍': 'lupa', '🐢': 'tortuga', '🐰': 'conejo',
};
export const IDS_FICHAS = ['robot', 'unicornio', 'gato', 'perro', 'conejo', 'panda', 'zorro', 'rana', 'oso', 'princesa', 'hada', 'dragon', 'pollito'];
export const IDS_ICONOS_MESA = [...IDS_MESA.map((i) => `mesa-${i}`), ...Object.values(ICONOS_OPCION_MESA).map((n) => `mesa-op-${n}`), ...IDS_FICHAS.map((i) => `ficha-${i}`), 'carta-dorso'];
/** Id del icono de una opción de un juego de mesa a partir de su emoji (o null si no tiene). */
export const idIconoOpcionMesa = (emoji) => (ICONOS_OPCION_MESA[emoji] ? `mesa-op-${ICONOS_OPCION_MESA[emoji]}` : null);
/** Hundir la flota: los tres barcos (de 1, 2 y 3 casillas, de lado, proa a la derecha), el agua y el barco encontrado. */
export const IDS_FLOTA = ['flota-barco-1', 'flota-barco-2', 'flota-barco-3', 'flota-agua', 'flota-tocado'];
/** El topo y Atrapa la fruta: quien asoma por los agujeros y lo que cae sin ser fruta (las frutas son los dibujos de siempre). */
export const IDS_REFLEJOS = ['topo-normal', 'topo-fiesta', 'topo-nube', 'fruta-bota', 'fruta-calcetin'];
/** El fondo de cada escena de «Encuentra las diferencias» (400 × 340); encima van los dibujos de la app. */
export const IDS_ESCENAS = ['jardin', 'mar', 'juguetes', 'espacio'].map((e) => `escena-${e}`);
/** Los tableros de la oca, escaleras y toboganes y el parchís (ui/mesa/tableros.js). `oca-jardin` se guarda entera. */
export const IDS_TABLEROS = [...['oca', 'puente', 'dados', 'posada', 'pozo', 'carcel', 'laberinto', 'dragon', 'salida', 'jardin'].map((x) => `oca-${x}`),
  ...['castillo', 'salida', 'sube-1', 'sube-2', 'baja-1', 'baja-2'].map((x) => `escaleras-${x}`), ...['casa-1', 'casa-2', 'casa-3', 'casa-4', 'centro'].map((x) => `parchis-${x}`)];
export const IDS_ADIVINA = Array.from({ length: 24 }, (_, k) => `adivina-p${k + 1}`);
/** Cuidar a la mascota (ui/cuidar.js): `mascota-<id>-<postura>`, y los muebles de su cuarto, `cuarto-<cosa>`. */
export const MASCOTAS_CUIDADAS = ['pajaro', 'hamster', 'perro', 'gato', 'conejo', 'tortuga'];
export const POSTURAS_MASCOTA = [['come', 'comiendo', 'cuando le da de comer'], ['bano', 'mojada y contenta', 'en el baño'], ['feliz', 'riéndose', 'al cepillarla y al acabar'],
  ['corre', 'corriendo de lado', 'cuando juega a la pelota'], ['duerme', 'dormida', 'en su camita']];
export const COSAS_CUARTO = [['armario', 'el armario'], ['cama', 'la camita de la mascota'], ['marco', 'el marco de la foto'], ['camara', 'la cámara de fotos'], ['banera', 'la bañera'], ['cuenco', 'el cuenco']];
export const POSES_YO = [
  { id: 'pie', grupo: 'poses', icono: '🧍', nombre: 'De pie, sonriendo', uso: 'mapa, barra de los juegos, Mi avatar' },
  { id: 'look-base-celebra', grupo: 'poses', icono: '🙌', nombre: 'Brazos arriba (celebra)', uso: 'final de cada sesión, trofeos' },
  { id: 'saluda', grupo: 'poses', icono: '👋', nombre: 'Saludando', uso: 'portada y primer saludo' },
  { id: 'duerme', grupo: 'poses', icono: '😴', nombre: 'Con el conejito (duerme)', uso: 'pantalla de «a dormir» (con cualquier look)' },
  { id: 'tobogan', grupo: 'poses', icono: '🛝', nombre: 'En el tobogán', uso: 'reservada' },
  { id: 'mochila', grupo: 'poses', icono: '🎒', nombre: 'Andando con mochila', uso: 'portada (si no hay «saluda»)' },
  { id: 'canta', grupo: 'poses', icono: '🎤', nombre: 'Cantando', uso: 'reservada' },
  { id: 'lado', grupo: 'poses', icono: '👤', nombre: 'De lado', uso: 'reservada' },
  { id: 'espalda', grupo: 'poses', icono: '🔙', nombre: 'De espaldas', uso: 'reservada' },
  ...ESTADOS_ESTRELLA.map((e) => ({ id: `estrella-${e}`, grupo: 'estrellita', icono: ICONO_ESTADO[e], nombre: `Estrellita ${NOMBRE_ESTADO[e]}`, uso: 'la mascota: portada, mapa, final de sesión' })),
  ...IDS_TEMAS.map((t) => ({ id: `estrella-${t}`, grupo: 'estrellita', icono: ICONO_TEMA[t] || '🗓️', nombre: `Estrellita de temporada · ${t}`, uso: 'la mascota con el accesorio de esa época' })),
  // Ella andando con la mochila vestida de la temporada (una por tema de temporada, ver core/temporadas.js): portada y mapa.
  ...IDS_TEMAS.map((t) => ({ id: `tema-${t}`, grupo: 'temporada', icono: ICONO_TEMA[t] || '🗓️', nombre: `De temporada · ${t}`, uso: 'portada y mapa durante esa época' })),
  // Islas del mapa (medallones circulares): sustituyen al círculo de color y su icono en cada lugar.
  ...IDS_ISLAS.map((id) => ({ id: `isla-${id}`, grupo: 'islas', icono: '🏝️', nombre: `Isla · ${id}`, uso: id === 'reino' ? 'su botón en «Jugamos en familia»' : 'el lugar en el mapa' })),
  ...IDS_FONDOS.map((id) => ({ id: `fondo-${id}`, grupo: 'fondos', icono: '🖼️', nombre: `Fondo · ${id}`, uso: FONDOS_PANTALLA[id] || 'detrás de las preguntas de esa asignatura' })),
  ...PEGATINAS.map((x) => ({ id: `peg-${x.id}`, grupo: 'premios', icono: x.emoji, nombre: `Pegatina · ${x.nombre}`, uso: 'álbum y final de sesión' })),
  ...IDS_PREMIOS.map((id) => ({ id, grupo: 'premios', icono: id.startsWith('trofeo') ? '🏆' : '🎁', nombre: id.replace('-', ' · '), uso: 'trofeos y premio al terminar' })),
  ...IDS_CUERPO.map((id) => ({ id: `cuerpo-${id}`, grupo: 'cuerpo', icono: '🦴', nombre: `Muñeco · ${id}`, uso: 'las piezas del juego «muñeco» y sus preguntas (se recortan de esta imagen)' })),
  ...IDS_CARAS.map((id) => ({ id: `cara-${id}`, grupo: 'cuerpo', icono: '🙂', nombre: id === 'base' ? 'Carita · sin facciones' : `Carita · ${id}`, uso: 'el juego «caritas», sus preguntas y las lecciones de emociones (se recortan cejas, ojos y boca)' })),
  ...IDS_JUEGOS.map((id) => ({ id: `juego-${id}`, grupo: 'juegos', icono: '🎮', nombre: `Juego · ${id}`, uso: 'baldosa del juego al elegir qué jugar' })),
  ...IDS_MESA.map((id) => ({ id: `mesa-${id}`, grupo: 'mesa', icono: '🎲', nombre: `Jugamos en familia · ${id}`, uso: 'baldosa del juego en «Jugamos en familia»' })),
  ...Object.values(ICONOS_OPCION_MESA).map((n) => ({ id: `mesa-op-${n}`, grupo: 'mesa', icono: '🔘', nombre: `Opción · ${n}`, uso: 'botón de una opción al elegir cómo se juega en familia' })),
  ...IDS_FICHAS.map((id) => ({ id: `ficha-${id}`, grupo: 'mesa', icono: '♟️', nombre: `Ficha · ${id}`, uso: 'ficha de la app para jugar en familia (con su dibujo en el marcador y el tablero)' })),
  { id: 'carta-dorso', grupo: 'mesa', icono: '🃏', nombre: 'Cartas · por detrás', uso: 'el dorso de las cartas de la memoria (en las asignaturas y en familia)' },
  ...IDS_FLOTA.map((id) => ({ id, grupo: 'mesa', icono: '⚓', nombre: `Hundir la flota · ${id.slice(6)}`, uso: 'tablero de «Hundir la flota»' })),
  ...IDS_REFLEJOS.map((id) => ({ id, grupo: 'mesa', icono: '🐹', nombre: id.replace('-', ' · '), uso: id.startsWith('topo') ? 'juego «El topo»' : 'juego «Atrapa la fruta»' })),
  ...IDS_ESCENAS.map((id) => ({ id, grupo: 'mesa', icono: '🔍', nombre: `Diferencias · ${id.slice(7)}`, uso: 'fondo de «Las diferencias» (se guarda entero, sin recortar)' })),
  ...IDS_TABLEROS.map((id) => ({ id, grupo: 'mesa', icono: '🎲', nombre: id.replace(/-/g, ' · '), uso: 'el tablero de ese juego en «Jugamos en familia»' })),
  ...IDS_REINO.map((id) => ({ id, grupo: 'reino', icono: '🏰', nombre: id.slice(6).replace(/-/g, ' · '), uso: 'El Reino de las Estrellas Perdidas' })),
  ...IDS_FONDOS_REINO.map((id) => ({ id, grupo: 'reino', icono: '🖼️', nombre: `Fondo · ${id.slice(12)}`, uso: 'fondo de esa pantalla del reino (se guarda entero)' })),
  ...IDS_ADIVINA.map((id) => ({ id, grupo: 'premios', icono: '🧒', nombre: `Adivina quién · ${id.slice(8)}`, uso: 'personajes de «Adivina quién»' })),
  ...imagenesDelAvatar(),
  // Sus posturas mientras la cuida (si faltan, se usa la mascota de siempre).
  ...MASCOTAS_CUIDADAS.flatMap((m) => POSTURAS_MASCOTA.map(([p, nombre, uso]) => ({ id: `mascota-${m}-${p}`, grupo: 'mascotas', icono: '🐾', nombre: `${m} · ${nombre}`, uso }))),
  ...COSAS_CUARTO.map(([c, nombre]) => ({ id: `cuarto-${c}`, grupo: 'mascotas', icono: '🛏️', nombre: `Su cuarto · ${nombre}`, uso: 'su cuarto y cuidar a la mascota' })),
];
export const claveYo = (pose) => PREFIJO_YO + pose;
export const urlYo = (pose) => urls.get(PREFIJO_YO + pose) || null;
const ALIAS_YO = { celebra: 'look-base-celebra', 'look-base-pie': 'pie' };
/** «pie.png», «look-hada-celebra.jpg», «mascota-gato.png»… → su id; cualquier otro nombre → null. */
export function poseDeArchivo(nombre) {
  const base = normalizar(String(nombre).split(/[\\/]/).pop());
  const id = ALIAS_YO[base] || base;
  return POSES_YO.find((p) => p.id === id)?.id || null;
}

/** «deco-navidad-1.webp» … «deco-navidad-6» → 'deco-0'…'deco-5'; «deco-navidad-cae» → 'ambiente'. Devuelve { tema, hueco } o null. */
export function huecoTemaDeArchivo(nombre) {
  const m = /^deco-([a-z]+)-(\d|cae)$/.exec(normalizar(String(nombre).split(/[\\/]/).pop()));
  if (!m || !IDS_TEMAS.includes(m[1])) return null;
  if (m[2] === 'cae') return { tema: m[1], hueco: 'ambiente' };
  const k = Number(m[2]);
  return k >= 1 && k <= 6 ? { tema: m[1], hueco: `deco-${k - 1}` } : null;
}

/** Clave y URL del estilo propio de una letra (A-Z, Ñ) o de un número (0-9) cuando se muestra en los juegos. */
export const claveLetra = (c) => PREFIJO_LETRAS + c;
export const urlLetra = (c) => urls.get(PREFIJO_LETRAS + c) || null;
export const LETRAS_Y_NUMEROS = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789'];
/** «A.png», «a.jpg» o «7.png» -> 'A' o '7'; cualquier otro nombre -> null. */
export function letraDeArchivo(nombre) {
  const base = String(nombre).split(/[\\/]/).pop().replace(/\.[^.]+$/, '').trim();
  return /^[A-Za-zñÑ0-9]$/.test(base) ? base.toUpperCase() : null;
}

/** URL de la imagen propia para esa clave, o null si no hay (se usará la de la app). */
export function urlImagen(clave) {
  return urls.get(clave) || null;
}

/** Clave de una imagen propia para un tema de temporada: tema/navidad/deco-0, tema/navidad/ambiente, tema/navidad/visita. */
export const claveTema = (tema, hueco) => `${PREFIJO_TEMA}${tema}/${hueco}`;
/** Imagen propia de un hueco de un tema, o null (entonces se ve el dibujo de la app). */
export const urlTema = (tema, hueco) => urls.get(claveTema(tema, hueco)) || null;

/** Foto propia que sustituye a este dibujo en toda la app, o null. */
export const urlDibujo = (emoji) => urls.get(claveDibujo(emoji)) || null;

/** Claves de lo que ha pintado ella (de lo más nuevo a lo más antiguo). */
export const clavesCuadros = () => [...urls.keys()].filter((k) => k.startsWith(PREFIJO_CUADROS)).sort().reverse();

export async function nuevoCuadro(blob) {
  const clave = PREFIJO_CUADROS + Date.now().toString(36);
  await guardarImagen(clave, blob);
  return clave;
}

let fotosLeidas = false;
/** Las fotos de su estudio, de la más nueva a la más antigua. Antes de enseñarlas: `await asegurarFotosSuyas()`. */
export const clavesFotos = () => [...urls.keys()].filter((k) => k.startsWith(PREFIJO_FOTO)).sort().reverse();
export async function asegurarFotosSuyas() {
  if (fotosLeidas) return;
  for (const r of await bd.todosCon('imagenes', PREFIJO_FOTO)) if (r.blob && !urls.has(r.clave)) ponerUrl(r.clave, r.blob);
  fotosLeidas = true;
}
export async function nuevaFoto(blob) {
  const clave = PREFIJO_FOTO + Date.now().toString(36);
  await guardarImagen(clave, blob);
  return clave;
}

/** Quita artículos, tildes y signos: «El Plátano» → «platano». Sirve para reconocer fotos por su nombre. */
export function normalizar(texto) {
  return String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\.[a-z0-9]+$/, '') // extensión del archivo
    .replace(/[^a-zñ0-9]+/g, ' ').trim()
    .replace(/^(el|la|los|las|un|una|unos|unas) /, '')
    .replace(/ /g, '-');
}

/**
 * Emojis que la app dibuja pero que no son el ejemplo de ningún ítem (grupos de lógica, cálculo, flechas, botones…): la familia puede
 * sustituirlos por dibujos suyos con el nombre de archivo de esta lista (`cupcake.png`, `boton-altavoz.png`…). Nombre → emoji.
 */
export const DIBUJOS_EXTRA = [
  ['letra-a-roja', '🅰️'],
  ['cupcake', '🧁'],
  ['diamante-brillante', '💎'],
  ['galleta-con-pepitas', '🍪'],
  ['mariquita', '🐞'],
  ['pintalabios', '💄'],
  ['numeros-123', '🔢'],
  ['paleta-de-pintura', '🎨'],
  ['arcoiris', '🌈'],
  ['hueso', '🦴'],
  ['abecedario-abc', '🔤'],
  ['cerezas', '🍒'],
  ['donut', '🍩'],
  ['pizza', '🍕'],
  ['circulo-rojo', '🔴'],
  ['circulo-azul', '🔵'],
  ['circulo-verde', '🟢'],
  ['circulo-amarillo', '🟡'],
  ['circulo-morado', '🟣'],
  ['circulo-naranja', '🟠'],
  ['unas-pintadas', '💅'],
  ['vestido', '👗'],
  ['zapato-de-tacon', '👠'],
  ['anillo', '💍'],
  ['cara-de-vaca', '🐮'],
  ['autobus', '🚌'],
  ['bicicleta', '🚲'],
  ['sombrero-de-paja', '👒'],
  ['pantalon', '👖'],
  ['huevo-frito', '🍳'],
  ['cuchara', '🥄'],
  ['cuenco', '🥣'],
  ['piruleta', '🍭'],
  ['flechas-arriba-abajo', '↕️'],
  ['flecha-derecha', '➡️'],
  ['caja-de-carton', '📦'],
  ['carita-sonriente', '😊'],
  ['hojas-de-otono', '🍂'],
  ['boton-altavoz', '🔊'],
  ['boton-atras', '⬅️'],
  ['boton-play', '▶️'],
  ['boton-correcto', '✅'],
  ['boton-deshacer', '↩️'],
  ['boton-repetir', '🔁'],
  ['signo-menos', '➖'],
  ['copa-trofeo', '🏆'],
  ['cohete', '🚀'],
  ['aplauso', '👏'],
  ['cara-de-panda', '🐼'],
  ['ojos-mirando', '👀'],
  ['chispas', '✨'],
  ['estrella-brillante', '🌟'],
  ['remolino', '🌀'],
  ['candado', '🔒'],
  ['candado-abierto', '🔓'],
  ['lapiz-de-cera', '🖍'],
  ['pincel', '🖌'],
  ['esponja', '🧽'],
  ['bote-de-pintura', '🪣'],
  ['disquete-guardar', '💾'],
  ['papelera', '🗑'],
  ['lupa-zoom', '🔎'],
  ['bloques-de-construccion', '🧱'],
  ['corazon-brillante', '💖'],
  ['dragon-del-tablero', '🐉'],
  ['escalera-de-mano', '🪜'],
  ['tobogan-de-parque', '🛝'],
  ['oca', '🪿'],
  ['puente', '🌉'],
  ['agujero', '🕳'],
  ['nube-de-lluvia', '🌧'],
  ['zzz-dormir', '💤'],
  ['pollito-en-huevo', '🐣'],
  ['velero', '⛵'],
  ['aro-rojo', '⭕'],
  ['flecha-arriba', '⬆'],
  ['flecha-abajo', '⬇'],
  ['cruz-x', '✖'],
  ['mano-que-senala', '👆'],
  ['cesta', '🧺'],
  ['regla', '📏'],
  ['brujula', '🧭'],
  ['luna-media', '🌓'],
  ['abaco', '🧮'],
  ['noria', '🎡'],
  ['cara-pensando', '🧐'],
  ['flechas-girar', '🔄'],
  ['comodin', '🃏'],
  ['pez-tropical', '🐠'],
  ['margarita-suelta', '🌼'],
  ['concha', '🐚'],
  ['ancla', '⚓'],
  ['pila-de-libros', '📚'],
  ['despertador', '⏰'],
  ['robot-de-juguete', '🤖'],
  ['astronauta', '👩‍🚀'],
  ['cuadro', '🖼'],
  ['superheroe', '🦸'],
  ['camara-de-fotos', '📷'],
  ['huellas', '🐾'],
  ['abrazo-familia', '👪'],
  ['sin-nada', '🚫'],
  ['bolso', '👜'],
  ['caracol', '🐌'],
  ['pinguino', '🐧'],
  ['interrogacion', '❓'],
];

/**
 * Todos los dibujos (emojis) del contenido, sin repetir: [{ emoji, nombre, nombres: Set }].
 * `nombres` son las palabras con las que se puede reconocer una foto por el nombre de su archivo.
 */
export function dibujosDelContenido(asignaturas) {
  const porClave = new Map();
  const anotar = (emoji, nombre) => {
    if (!emoji) return;
    const k = claveEmoji(emoji);
    if (!porClave.has(k)) porClave.set(k, { emoji, nombre: nombre || '', nombres: new Set() });
    const d = porClave.get(k);
    if (nombre) {
      if (!d.nombre) d.nombre = nombre;
      d.nombres.add(normalizar(nombre));
    }
  };
  for (const a of asignaturas) {
    if (a.idioma && !a.idioma.startsWith('es')) continue; // los nombres en inglés no sirven para reconocer archivos
    for (const it of a.items || []) {
      anotar(it.emoji, it.decir);
      for (const ej of it.ejemplos || []) anotar(ej.emoji, ej.palabra);
    }
  }
  for (const [nombre, emoji] of DIBUJOS_EXTRA) anotar(emoji, nombre);
  return [...porClave.values()];
}

// Dos dibujos que en el contenido se llaman igual (🍰 y 🎂 son «tarta»): el segundo se reconoce por este nombre de archivo.
const ARCHIVO_DE_DIBUJO = { 'tarta-cumple': '🎂' };

/** Busca el dibujo que corresponde a un nombre de archivo («gato.jpg», «La fresa.png»). */
export function dibujoPorNombre(dibujos, archivo) {
  // «dibujo-pie» y «dibujo-mochila»: el dibujo, y no la imagen de ella que se llama igual (`poseDeArchivo` mira antes).
  const n = normalizar(archivo).replace(/^dibujo-/, '');
  if (!n) return null;
  const aparte = ARCHIVO_DE_DIBUJO[n];
  if (aparte) return dibujos.find((d) => claveEmoji(d.emoji) === claveEmoji(aparte)) || null;
  return dibujos.find((d) => d.nombres.has(n))
    || dibujos.find((d) => [...d.nombres].some((x) => x.replace(/-/g, '') === n.replace(/-/g, '')))
    || null;
}

/** URLs de los favoritos. */
export function favoritos() {
  return [...urls].filter(([k]) => k.startsWith(PREFIJO_FAVORITOS)).map(([, u]) => u);
}

export function clavesFavoritos() {
  return [...urls.keys()].filter((k) => k.startsWith(PREFIJO_FAVORITOS));
}

/** Fotos de la familia (claves y URLs). */
export const clavesFamilia = () => [...urls.keys()].filter((k) => k.startsWith(PREFIJO_FAMILIA));
export const fotosFamilia = () => clavesFamilia().map((k) => urls.get(k));

export async function nuevaFotoFamilia(blob) {
  const clave = PREFIJO_FAMILIA + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await guardarImagen(clave, blob);
  return clave;
}

export async function guardarImagen(clave, blob) {
  if (clave.startsWith(PREFIJO_LETRAS)) blob = (await recortarAlContenido(blob).catch(() => null)) || blob; // letras: sin margen
  await bd.escribir('imagenes', { clave, blob, fecha: new Date().toISOString() });
  ponerUrl(clave, blob);
  if (clave.startsWith(PREFIJO_YO) && !clave.startsWith(PREFIJO_MINI)) {
    const id = clave.slice(PREFIJO_YO.length);
    yoVistas.add(id);
    await olvidarMini(id); // la miniatura se rehace con la imagen nueva
    if (CON_MINIATURA.test(id)) await asegurarMiniaturas([id]).catch(() => {}); // al subirla, para no pagarla al abrir la pantalla
  }
}

/** Lee de la base las imágenes de esas claves que aún no estén en memoria (las que se cargan bajo demanda). */
export async function asegurarImagenes(claves) {
  const faltan = claves.filter((k) => !urls.has(k));
  if (!faltan.length) return;
  for (const r of await bd.leerVarios('imagenes', faltan)) if (r?.blob && !urls.has(r.clave)) ponerUrl(r.clave, r.blob);
}

/** Canciones propias (claves cancion/…), en el orden en que se subieron. */
export const clavesCanciones = () => [...urls.keys()].filter((k) => k.startsWith(PREFIJO_CANCION)).sort();

export async function nuevaCancion(blob, nombre) {
  const clave = PREFIJO_CANCION + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await guardarImagen(clave, blob);
  await ponerNombre(clave, nombre);
  return clave;
}

export async function nuevoFavorito(blob) {
  const clave = PREFIJO_FAVORITOS + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await guardarImagen(clave, blob);
  return clave;
}

export async function borrarImagen(clave) {
  await bd.borrar('imagenes', clave);
  urls.delete(clave);
  if (clave.startsWith(PREFIJO_YO)) await olvidarMini(clave.slice(PREFIJO_YO.length));
  if (nombres[clave]) await ponerNombre(clave, '');
}

/**
 * Sitios de una asignatura donde se puede poner un dibujo propio:
 * todo lo que en el JSON es un emoji (ítems y ejemplos).
 * Devuelve [{ clave, emoji, etiqueta }]
 */
export function huecos(asignatura) {
  const res = [];
  for (const it of asignatura.items || []) {
    if (it.emoji) res.push({ clave: claveItem(asignatura.id, it.id), emoji: it.emoji, etiqueta: it.decir || it.id });
    for (const ej of it.ejemplos || []) {
      if (ej.emoji) res.push({ clave: claveEjemplo(asignatura.id, it.id, ej), emoji: ej.emoji, etiqueta: ej.palabra || it.decir || it.id });
    }
  }
  return res;
}

// --- Copia de seguridad (las imágenes viajan dentro del .json, en base64) ---

function blobABase64(blob) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(String(lector.result).split(',')[1]);
    lector.onerror = () => rechazar(lector.error);
    lector.readAsDataURL(blob);
  });
}

function base64ABlob(datos, tipo) {
  const binario = atob(datos);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new Blob([bytes], { type: tipo });
}

export async function exportarImagenes() {
  const lista = [];
  for (const r of await bd.todos('imagenes')) {
    if (r.blob && !r.clave.startsWith(PREFIJO_MINI)) lista.push({ clave: r.clave, tipo: r.blob.type, fecha: r.fecha, datos: await blobABase64(r.blob) });
  }
  return lista;
}

/** Las imágenes de una copia, listas para guardar (no toca la base). Una imagen ilegible se salta: no debe impedir recuperar lo demás. */
export function imagenesDeCopia(lista) {
  const registros = [];
  for (const im of lista) {
    if (typeof im?.clave !== 'string' || !im.datos || im.clave.startsWith(PREFIJO_MINI)) continue;
    try {
      registros.push({ clave: im.clave, blob: base64ABlob(im.datos, im.tipo || 'image/jpeg'), fecha: im.fecha || new Date().toISOString() });
    } catch { /* ilegible */ }
  }
  return registros;
}

/** Olvida lo que había en memoria (tras sustituir todas las imágenes; la app se recarga después). */
export function olvidarImagenes() {
  urls.clear();
  yoVistas.clear();
  miniVistas.clear();
}
