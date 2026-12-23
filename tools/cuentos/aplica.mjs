// Pone en la app lo que usa un cuento: recortes, sitios y voz provisional. Uso: node tools/cuentos/aplica.mjs <recortes> <voces> <cuento>
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const [im, vo, id] = process.argv.slice(2), raiz = path.join(import.meta.dirname, '../..'), sale = path.join(raiz, 'cuentos', id);
const { ESCENAS } = await import(path.join(raiz, 'ui/cuentos', `${id}.js`)), usadas = [...new Set(ESCENAS.flatMap(([e]) => e.imgs))].sort();
mkdirSync(path.join(sale, 'voz'), { recursive: true });
const cajas = JSON.parse(readFileSync(path.join(im, 'cajas.json')));
for (const n of usadas) copyFileSync(path.join(im, `${n}.webp`), path.join(sale, `${n}.webp`));
for (const n of ESCENAS.flatMap(([, v]) => v)) copyFileSync(path.join(vo, `${n}.mp3`), path.join(sale, 'voz', `${n}.mp3`));
writeFileSync(path.join(sale, 'cajas.json'), JSON.stringify(Object.fromEntries(usadas.filter((n) => cajas[n]).map((n) => [n, cajas[n]]))) + '\n');
console.log(usadas.length, 'imágenes');
