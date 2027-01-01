// Prepara la carpeta que se publica en GitHub Pages.
//   node tools/preparar-publicacion.mjs _site
// - Copia solo los archivos de la app (sin tools/, docs/, README…).
// - Genera audio/lista.txt (lista compacta) con las grabaciones que haya en /audio.
// - Compacta los JSON y junta todo el contenido en content/todo.json (una sola descarga al arrancar).
// - Rellena en sw.js la versión y la lista de archivos para funcionar sin conexión.
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { RAIZ, PUBLICOS, listar, grabaciones } from './comun.mjs';
import { comprimirLista } from '../core/frases.js';
import { datosDeCommit } from '../core/version.js';
import { EN_OBRAS } from '../core/cuentos.js';

const destino = path.resolve(process.argv[2] || '_site');
await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });

const archivos = (await Promise.all(PUBLICOS.map(listar))).flat().filter((f) => !f.endsWith('.md') && !EN_OBRAS.some((c) => f.startsWith(`cuentos/${c.id}/`))); // un cuento a medio montar no se publica
for (const f of archivos) {
  await mkdir(path.dirname(path.join(destino, f)), { recursive: true });
  await cp(path.join(RAIZ, f), path.join(destino, f));
}

// Minificar CSS y JS de lo publicado (la app sigue siendo código legible en el repositorio). Usa csso y terser si están instalados
// (en CI: npm install --no-save csso terser; en local, MODULOS_TOOLS=<carpeta>/node_modules); si no, publica sin minificar.
async function minificar() {
  const { createRequire } = await import('node:module');
  const base = process.env.MODULOS_TOOLS ? path.resolve(process.env.MODULOS_TOOLS) : path.join(RAIZ, 'node_modules');
  const requerir = createRequire(path.join(path.dirname(base), 'x.js'));
  let csso;
  let terser;
  try { csso = requerir('csso'); terser = requerir('terser'); } catch {
    console.log('ℹ csso y terser no están instalados: se publica sin minificar.');
    return;
  }
  let antes = 0;
  let despues = 0;
  for (const f of archivos) {
    if (f === 'sw.js' || !/\.(css|js)$/.test(f)) continue;
    const ruta = path.join(destino, f);
    const original = await readFile(ruta, 'utf8');
    const min = f.endsWith('.css')
      ? csso.minify(original).css
      : (await terser.minify(original, { module: true, compress: { passes: 2 }, mangle: true, format: { comments: false } })).code;
    if (!min) throw new Error(`No se pudo minificar ${f}`);
    antes += original.length;
    despues += min.length;
    await writeFile(ruta, min);
  }
  console.log(`✔ CSS y JS minificados: ${(antes / 1024).toFixed(0)} KB → ${(despues / 1024).toFixed(0)} KB`);
}
await minificar();

const audios = await grabaciones();
await mkdir(path.join(destino, 'audio'), { recursive: true });
for (const id of audios) await cp(path.join(RAIZ, 'audio', `${id}.mp3`), path.join(destino, 'audio', `${id}.mp3`));
await writeFile(path.join(destino, 'audio', 'lista.txt'), comprimirLista(audios));

// JSON sin espacios (en el repositorio siguen legibles): el contenido pesa la mitad.
let jsonAntes = 0;
let jsonDespues = 0;
for (const f of archivos.filter((x) => x.endsWith('.json'))) {
  const ruta = path.join(destino, f);
  const original = await readFile(ruta, 'utf8');
  const min = JSON.stringify(JSON.parse(original));
  jsonAntes += original.length;
  jsonDespues += min.length;
  await writeFile(ruta, min);
}
// Todo el contenido (índice, frases comunes y asignaturas) en un solo archivo: el mapa y el repaso lo necesitan entero al
// arrancar, y una descarga es más rápida que 16. core/contenido.js lo usa si existe (en local, sin publicar, lee cada archivo).
const deContenido = archivos.filter((f) => f.startsWith('content/') && f.endsWith('.json'));
const todo = {};
for (const f of deContenido) todo[f] = JSON.parse(await readFile(path.join(destino, f), 'utf8'));
await writeFile(path.join(destino, 'content', 'todo.json'), JSON.stringify(todo));
console.log(`✔ JSON compactados: ${(jsonAntes / 1024).toFixed(0)} KB → ${(jsonDespues / 1024).toFixed(0)} KB; contenido en content/todo.json`);

const version = (process.env.GITHUB_SHA || '').slice(0, 8) || new Date().toISOString().replace(/\D/g, '').slice(0, 14);
// Lo imprescindible se guarda al instalar; las ilustraciones (3 MB) se guardan después, en segundo plano, para que la primera carga sea rápida.
// Tampoco se instalan los iconos grandes de la app (los pide el navegador) ni las láminas del taller (solo se usan allí).
const esDiferido = (f) => f.startsWith('imagenes/emoji/') || f.startsWith('imagenes/laminas/') || f === 'sonidos/musica.json' || /^icons\/icono(-maskable)?-512\.png$/.test(f);
// Los cuentos (7 MB cada uno) ni se instalan ni se adelantan: se guardan al abrirlos, en su propia caché (sw.js).
const esCuento = (f) => f.startsWith('cuentos/');
const enCache = [...archivos.filter((f) => f !== 'sw.js' && !esCuento(f) && !esDiferido(f) && !deContenido.includes(f)), 'content/todo.json', 'version.json'];
const diferidos = archivos.filter(esDiferido);
const rutaSW = path.join(destino, 'sw.js');
let sw = await readFile(rutaSW, 'utf8');
sw = sw
  .replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`)
  .replace(/const ARCHIVOS = \[\];/, `const ARCHIVOS = ${JSON.stringify(enCache, null, 2)};`)
  .replace(/const DIFERIDOS = \[\];/, `const DIFERIDOS = ${JSON.stringify(diferidos)};`);
if (!sw.includes(version)) throw new Error('No se pudo escribir la versión en sw.js');
await writeFile(rutaSW, sw);
// La versión también se puede consultar desde la app (notas del modo prueba y Familia → Ajustes, con el PR del que sale).
let mensaje = '';
try { mensaje = execFileSync('git', ['log', '-1', '--format=%B'], { cwd: RAIZ, encoding: 'utf8' }); } catch { /* sin git: solo el código de versión */ }
await writeFile(path.join(destino, 'version.json'), JSON.stringify({ version, ...datosDeCommit(mensaje), fecha: new Date().toISOString() }) + '\n');

console.log(`✔ ${archivos.length} archivos y ${audios.length} grabaciones en ${destino} (versión ${version}).`);
