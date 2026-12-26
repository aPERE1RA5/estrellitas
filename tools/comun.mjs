// Utilidades compartidas por las herramientas de tools/ (se ejecutan con Node, no en la tablet).
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const RAIZ = fileURLToPath(new URL('..', import.meta.url));

/** Archivos y carpetas que forman la app publicada. */
export const PUBLICOS = ['index.html', 'manifest.webmanifest', 'sw.js', 'arranque.js', 'app.js', 'core', 'games', 'ui', 'content', 'styles', 'icons', 'imagenes', 'sonidos', 'cuentos'];

export async function leerJSON(relativa) {
  return JSON.parse(await readFile(path.join(RAIZ, relativa), 'utf8'));
}

export async function existe(relativa) {
  try {
    await stat(path.join(RAIZ, relativa));
    return true;
  } catch {
    return false;
  }
}

/** Lista recursiva de archivos (rutas relativas con "/"). */
export async function listar(relativa) {
  const abs = path.join(RAIZ, relativa);
  const s = await stat(abs);
  if (!s.isDirectory()) return [relativa];
  const res = [];
  for (const e of await readdir(abs, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    res.push(...(await listar(path.posix.join(relativa, e.name))));
  }
  return res;
}

export async function grabaciones() {
  if (!(await existe('audio'))) return [];
  return (await readdir(path.join(RAIZ, 'audio'))).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
}

/** Carga todo el contenido como lo hace la app. */
export async function cargarContenido() {
  const { cursos } = await leerJSON('content/indice.json');
  const asignaturas = [];
  for (const curso of cursos) {
    for (const id of curso.asignaturas) {
      const a = await leerJSON(`content/${curso.id}/${id}.json`);
      a.curso = curso.id;
      a.idioma ??= 'es-ES';
      a.items ??= [];
      asignaturas.push(a);
    }
  }
  return { cursos, asignaturas, comun: await leerJSON('content/comun.json') };
}

/** Frases de fuera de los juegos (álbum, trofeos, Jugamos en familia…): ver core/frases-app.js. */
export async function frasesSueltas(asignaturas, comun) {
  const [{ frasesApp }, { JUEGOS_MESA, GRUPOS_MESA }, { FICHAS_APP }, { PALETA_LIBRE }] = await Promise.all([
    import('../core/frases-app.js'), import('../ui/mesa/index.js'), import('../ui/mesa/comun.js'), import('../ui/colorear.js')]);
  return frasesApp(asignaturas, comun, { juegosMesa: JUEGOS_MESA, gruposMesa: GRUPOS_MESA.map((g) => g.nombre), fichas: FICHAS_APP, colores: PALETA_LIBRE.map(([n]) => n) });
}
