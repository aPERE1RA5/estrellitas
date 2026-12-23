// Junta motor, escenas, imagenes y voz en un solo HTML para verlo en el movil. Uso: node monta.mjs <imagenes> <voces> <salida.html>
import { readFileSync as lee, writeFileSync } from 'node:fs'; import path from 'node:path';
const [im, vo, sale] = process.argv.slice(2), aqui = import.meta.dirname, b = (f, m) => `data:${m};base64,${lee(f).toString('base64')}`;
const js = ['motor', 'caperucita'].map((n) => lee(path.join(aqui, `${n}.js`), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '')).map((s, i) => (i ? s.replace(/^const S = Math\.sin;$/m, '') : s)).join('\n');
const todas = JSON.parse(lee(path.join(vo, 'frases.json'))), usa = [...new Set([...js.matchAll(/e\.di\((\d+)\)/g)].map((m) => m[1]))];
const cajas = JSON.parse(lee(path.join(im, 'cajas.json'))), f = {}; const nombres = [...Object.keys(cajas), ...[1, 2, 3, 4, 5].map((n) => `${n}-fondo`)].filter((n) => !n.startsWith('o-') || js.includes(`'${n}'`) || js.includes(`['${n.slice(2)}',`));
nombres.forEach((n) => { f[n] = b(path.join(im, `${n}.webp`), 'image/webp'); }); usa.forEach((n) => { f[`voz-${n}`] = b(path.join(vo, `${n}.mp3`), 'audio/mpeg'); });
const D = JSON.stringify({ cajas, frases: Object.fromEntries(usa.map((n) => [n, todas[n]])), f });
const h = lee(path.join(aqui, 'prueba.html'), 'utf8').replace('/*DATOS*/', () => D).replace('/*MODULOS*/', () => js); writeFileSync(sale, h); console.log(Math.round(h.length / 1024), 'KB');
