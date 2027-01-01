// Junta un cuento entero (motor, escenas, casas 3D, dibujos y voces) en un solo HTML para probarlo en Chrome sin la app.
//   node tools/cuentos/app/monta.mjs <cuento> <salida.html> [carpeta con las voces de la familia]
// Las frases que haya grabado la familia (01.mp3, caperucita-01.mp3…) salen con su voz y el tono de la app; las demás, con la voz de la app. Con voces de la familia, ese HTML nunca va al repositorio.
import { readFileSync as lee, writeFileSync, readdirSync, existsSync } from 'node:fs'; import path from 'node:path';
const [id, sale, propias] = process.argv.slice(2), R = path.resolve(import.meta.dirname, '../../..'), U = path.join(R, 'ui/cuentos'), im = path.join(R, 'cuentos', id), b = (f, m) => `data:${m};base64,${lee(f).toString('base64')}`;
const C = await import(path.join(R, 'core/cuentos.js')), cuento = C.cuentoPorId(id), { ESCENAS } = await cuento.modulo();
// Cada módulo, dentro de su función: M.<nombre>() lo prepara una vez y devuelve lo que exporta. Así no chocan los nombres.
const mods = new Map(), mete = async (n) => {
  if (mods.has(n)) return; mods.set(n, ''); let s = lee(path.join(U, `${n}.js`), 'utf8'); const salen = Object.keys(await import(path.join(U, `${n}.js`)));
  for (const [, m] of s.matchAll(/(?:from |import\()'\.\/([\w-]+)\.js'/g)) await mete(m);
  s = s.replace(/^import \{([^}]*)\} from '\.\/([\w-]+)\.js';/gm, (_, q, m) => `const {${q.replace(/ as /g, ': ')}} = M('${m}');`).replace(/import\('\.\/([\w-]+)\.js'\)/g, "Promise.resolve(M('$1'))").replace(/^export (?=const|let|function|async|class)/gm, '');
  if (/^(import|export) /m.test(s)) throw Error(`${n}: hay un import o un export que no sé juntar`); mods.set(n, `${s}\nreturn { ${salen} };`);
};
for (const n of ['motor', 'micro', id]) await mete(n);
const cajas = JSON.parse(lee(path.join(im, cuento.cajas || 'cajas.json'))), f = {}, tres = {}, nombres = new Set(ESCENAS.flatMap(([e]) => e.imgs));
for (const [e] of ESCENAS) if (e.en3d) { const o = await e.en3d(); [...o.imgs, o.archivo].forEach((n) => nombres.add(n)); Object.assign(cajas, o.cajas); tres[`#${o.archivo}.json`] = JSON.parse(lee(path.join(im, `${o.archivo}.json`))); }
for (const n of nombres) { const c = existsSync(path.join(im, `${n}.webp`)) ? n : null; if (c) f[n] = b(path.join(im, `${n}.webp`), 'image/webp') + (tres[`#${n}.json`] ? `#${n}.webp` : ''); else if (!cajas[n]?.de) throw Error(`falta ${n}`); }
const suyas = new Map((propias ? readdirSync(propias) : []).filter((x) => /\d+\.mp3$/.test(x)).map((x) => [Number(x.match(/(\d+)\.mp3$/)[1]), path.join(propias, x)])), frases = C.frasesDe(cuento);
const cuantas = Array.isArray(frases) ? frases.length : Object.keys(frases).length; for (let n = 1; n <= cuantas; n++) f[`voz-${n}`] = b(suyas.get(n) || path.join(im, 'voz', `${n}.mp3`), 'audio/mpeg');
const D = JSON.stringify({ sones: JSON.parse(lee(path.join(R, 'cuentos/sones/sones-2.json'), 'utf8')), cajas, tres, frases, f, suyas: [...suyas.keys()], tonos: C.TONOS, titulo: cuento.nombre });
const js = `const MODS={${[...mods].map(([n, s]) => `${JSON.stringify(n)}:function(M){${s}\n}`).join(',\n')}},HECHOS={},M=(n)=>HECHOS[n]??=MODS[n](M);const {crearMotor}=M('motor'),{abreMicro,hayMicro,pidePermiso}=M('micro'),{ESCENAS}=M(${JSON.stringify(id)});`;
writeFileSync(sale, lee(path.join(import.meta.dirname, 'prueba.html'), 'utf8').replace('/*DATOS*/', () => D.replaceAll('</', '<\\/')).replace('/*MODULOS*/', () => js)); console.log(id, (lee(sale).length / 1e6).toFixed(1), 'MB;', suyas.size, 'frases con la voz de la familia de', cuantas);
