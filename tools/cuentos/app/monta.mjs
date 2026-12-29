// Junta motor, escenas, imagenes y voz en un solo HTML para verlo en el movil. Uso: node monta.mjs <imagenes> <voces> <salida.html> [cuento] [propia]
// propia = las voces las ha grabado la familia (01.mp3…, con frases.json al lado): se les cambia el tono como en la app. Ese HTML nunca va al repositorio.
import { readFileSync as lee, writeFileSync } from 'node:fs'; import path from 'node:path';
const [im, vo, sale, id = 'caperucita', propia] = process.argv.slice(2), aqui = import.meta.dirname, b = (f, m) => `data:${m};base64,${lee(f).toString('base64')}`;
const usaFiguras = lee(path.join(aqui, '../../../ui/cuentos', `${id}.js`), 'utf8').includes("from './figuras.js'");
const js = ['motor', ...(usaFiguras ? ['figuras'] : []), ...(id === 'caperucita' ? ['puente', 'caperucita-larga'] : []), id].map((n) => lee(path.join(aqui, '../../../ui/cuentos', `${n}.js`), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '')).map((s, i) => (i ? s.replace(/^const S = Math\.sin;$/m, '').replace(/^const S = Math\.sin, /m, 'const ') : s)).join('\n');
const todas = JSON.parse(lee(path.join(vo, 'frases.json'))), usa = Object.keys(todas);
const cajas = JSON.parse(lee(path.join(im, id === 'caperucita' ? 'cajas-2.json' : 'cajas.json'))), f = {}; const { ESCENAS } = await import(`../../../ui/cuentos/${id}.js`), nombres = [...new Set(ESCENAS.flatMap(([e]) => e.imgs))];
nombres.forEach((n) => { f[n] = b(path.join(im, `${n}.webp`), 'image/webp'); }); usa.forEach((n) => { f[`voz-${n}`] = b(path.join(vo, `${propia ? String(n).padStart(2, '0') : n}.mp3`), 'audio/mpeg'); });
const D = JSON.stringify({ sones: JSON.parse(lee(path.join(aqui, '../../../cuentos/sones/sones-2.json'), 'utf8')), cajas, frases: Object.fromEntries(usa.map((n) => [n, todas[n]])), f, tonos: propia ? (await import('../../../core/cuentos.js')).TONOS : null });
const h = lee(path.join(aqui, 'prueba.html'), 'utf8').replace('/*DATOS*/', () => D).replace('/*MODULOS*/', () => js); writeFileSync(sale, h); console.log(Math.round(h.length / 1024), 'KB');
