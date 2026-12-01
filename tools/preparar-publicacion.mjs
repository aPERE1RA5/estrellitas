// Prepara la carpeta que se publica en GitHub Pages.
//   node tools/preparar-publicacion.mjs _site
// - Copia solo los archivos de la app (sin tools/, docs/, README…).
// - Genera audio/indice.json con las grabaciones que haya en /audio.
// - Rellena en sw.js la versión y la lista de archivos para funcionar sin conexión.
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RAIZ, PUBLICOS, listar, grabaciones } from './comun.mjs';

const destino = path.resolve(process.argv[2] || '_site');
await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });

const archivos = (await Promise.all(PUBLICOS.map(listar))).flat().filter((f) => !f.endsWith('.md'));
for (const f of archivos) {
  await mkdir(path.dirname(path.join(destino, f)), { recursive: true });
  await cp(path.join(RAIZ, f), path.join(destino, f));
}

const audios = await grabaciones();
await mkdir(path.join(destino, 'audio'), { recursive: true });
for (const id of audios) await cp(path.join(RAIZ, 'audio', `${id}.mp3`), path.join(destino, 'audio', `${id}.mp3`));
await writeFile(path.join(destino, 'audio', 'indice.json'), JSON.stringify({ archivos: audios }) + '\n');

const version = (process.env.GITHUB_SHA || '').slice(0, 8) || new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const enCache = [...archivos.filter((f) => f !== 'sw.js'), 'version.json'];
const rutaSW = path.join(destino, 'sw.js');
let sw = await readFile(rutaSW, 'utf8');
sw = sw
  .replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`)
  .replace(/const ARCHIVOS = \[\];/, `const ARCHIVOS = ${JSON.stringify(enCache, null, 2)};`);
if (!sw.includes(version)) throw new Error('No se pudo escribir la versión en sw.js');
await writeFile(rutaSW, sw);
// La versión también se puede consultar desde la app (se ve en las notas del modo prueba).
await writeFile(path.join(destino, 'version.json'), JSON.stringify({ version }) + '\n');

console.log(`✔ ${archivos.length} archivos y ${audios.length} grabaciones en ${destino} (versión ${version}).`);
