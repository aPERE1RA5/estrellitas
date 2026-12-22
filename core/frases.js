// Utilidades para las frases que se dicen en voz alta.
// Cada frase tiene un identificador de audio: el nombre del archivo en /audio
// sin la extensión. Se calcula a partir del texto (o se indica con "audio" en el JSON).
//   "¿Dónde está la a?"  ->  audio/donde-esta-la-a.mp3

export function idAudio(texto) {
  return String(texto)
    .toLowerCase()
    .replace(/ñ/g, 'ny') // «eñe» y «ene» no pueden dar el mismo archivo
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '') // quita tildes
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Sustituye {campo} o {campo.subcampo} con valores de `datos`. */
export function rellenar(plantilla, datos) {
  return plantilla.replace(/\{([\w.]+)\}/g, (_, ruta) => {
    const v = leerRuta(datos, ruta);
    return v == null ? '' : String(v);
  });
}

/** «Le toca a el gatito» → «Le toca al gatito». */
export const contraer = (t) => t.replace(/\ba el /g, 'al ').replace(/\bde el /g, 'del ');

export function leerRuta(obj, ruta) {
  return ruta.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/** Lo que se dice al tocar una asignatura cerrada (nombres: títulos de las que faltan). */
export const fraseCerrado = (nombres) => `Este lugar se abre cuando ganes el nivel dos en todos los juegos de ${nombres.join(' y de ')}.`;

/**
 * Lista de todas las frases que puede decir la app, sin repetir.
 * juegos: lista de módulos de juego (cada uno puede tener frases(asignatura)).
 * otras: más fuentes de frases por asignatura, (asignatura, comun) => [textos] (p. ej. las lecciones «Aprende»,
 *   frasesAprende de core/lecciones.js: se pasan desde fuera para que este archivo, que se carga al arrancar, no las arrastre).
 * sueltas: frases ya hechas [{ texto, origen }] (frasesApp de core/frases-app.js).
 * Devuelve [{ id, texto, idioma, origen }]
 */
export function todasLasFrases(asignaturas, comun, juegos, otras = [], sueltas = []) {
  const vistas = new Map();
  const anadir = (texto, idioma, origen) => {
    if (!texto) return;
    const id = idAudio(texto);
    if (!vistas.has(id)) vistas.set(id, { id, texto, idioma, origen });
  };
  for (const valor of Object.values(comun)) {
    for (const t of [].concat(valor)) anadir(t, 'es-ES', 'comunes');
  }
  for (const a of asignaturas) {
    anadir(a.presentacion, a.idioma || 'es-ES', a.titulo);
    for (const fuente of otras) for (const t of fuente(a, comun)) anadir(t, a.idioma || 'es-ES', a.titulo);
    for (const j of juegos) {
      if (!j.frases || !(a.juegos || []).includes(j.id) || !j.admite(a)) continue;
      for (const t of j.frases(a)) anadir(t, a.idioma || 'es-ES', a.titulo);
    }
  }
  for (const s of sueltas) anadir(s.texto, 'es-ES', s.origen);
  return [...vistas.values()];
}

// Lista de grabaciones compacta (audio/lista.txt): ordenada, una por línea, y cada línea empieza con cuántas letras comparte
// con la anterior (un carácter en base 36, hasta 35) seguido del resto. 62 KB → 28 KB. La misma lectura está copiada en sw.js.
export function comprimirLista(ids) {
  let anterior = '';
  return [...ids].sort().map((id) => {
    let k = 0;
    while (k < 35 && k < anterior.length && k < id.length && anterior[k] === id[k]) k++;
    anterior = id;
    return k.toString(36) + id.slice(k);
  }).join('\n');
}

export function leerLista(texto) {
  let anterior = '';
  return texto.split('\n').filter(Boolean).map((linea) => (anterior = anterior.slice(0, parseInt(linea[0], 36)) + linea.slice(1)));
}
