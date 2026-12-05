// Reduce el peso de las ilustraciones de imagenes/emoji con SVGO (herramienta de ordenador; la app no depende de ella).
//   npm i --prefix <carpeta> svgo && node tools/optimizar-svg.mjs --modulos <carpeta>/node_modules
// Es idempotente: se puede volver a ejecutar tras generar ilustraciones nuevas.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const i = process.argv.indexOf('--modulos');
if (i < 0) { console.error('Falta --modulos <carpeta con node_modules de svgo>'); process.exit(1); }
const { optimize } = await import(pathToFileURL(path.resolve(process.argv[i + 1], 'svgo/lib/svgo-node.js')).href).catch(() => import(pathToFileURL(path.resolve(process.argv[i + 1], 'svgo/lib/svgo.js')).href));
const carpeta = path.resolve('imagenes/emoji');
let antes = 0;
let despues = 0;
for (const f of (await readdir(carpeta)).filter((x) => x.endsWith('.svg'))) {
  const original = await readFile(path.join(carpeta, f), 'utf8');
  const con = (extra) => optimize(original, {
    multipass: true,
    floatPrecision: 1,
    plugins: [{ name: 'preset-default', params: { overrides: { removeViewBox: false, cleanupIds: false, ...extra } } }],
  });
  let r;
  try { r = con({}); } catch { r = con({ convertPathData: false }); } // SVGO falla con algún trazado raro
  antes += Buffer.byteLength(original);
  const nuevo = r.data.length < original.length ? r.data : original;
  despues += Buffer.byteLength(nuevo);
  if (nuevo !== original) await writeFile(path.join(carpeta, f), nuevo);
}
console.log(`Ilustraciones: ${(antes / 1024).toFixed(0)} KB → ${(despues / 1024).toFixed(0)} KB`);
