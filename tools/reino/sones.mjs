// Lo que usan todos los monta-*.mjs para meter en el HTML solo los sonidos que de verdad suenan en ese código. Devuelve el texto de `const GRABADOS = {…}` seguido de sones.js.
import { readFileSync, readdirSync, statSync } from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const aqui = import.meta.dirname, dir = path.join(aqui, 'sones'), js = readFileSync(path.join(aqui, 'sones.js'), 'utf8');
export function sonesPara(codigo) {
  const todos = readdirSync(dir).map((f) => f.slice(0, -4)), base = (n) => n.replace(/-\d+$/, ''), hay = new Set(todos.map(base)), usa = new Set(), citas = (t) => { for (const [, n] of t.matchAll(/'([a-z][a-z0-9-]*)'/g)) if (hay.has(n)) usa.add(n); };
  for (const [, t] of codigo.matchAll(/suena\(([^;]*)/g)) citas(t);
  for (const [, n] of codigo.matchAll(/suena\('([^']+)'/g)) if (!hay.has(n)) throw new Error(`No hay grabación de «${n}»`);
  const suelo = codigo.match(/hazSon\('(\w+)'\)/)?.[1]; if (suelo) { usa.add(`paso-${suelo}`); const son = new Function(`${js}; return hazSon('${suelo}');`)(); for (const [, m] of codigo.matchAll(/\bson\.(\w+)/g)) if (son[m]) citas(String(son[m])); else if (!(m in []) && !new RegExp(`\\b${m}: |son\\.${m} = `).test(codigo)) throw new Error(`Nadie sabe hacer son.${m}`); }
  const lista = todos.filter((n) => usa.has(base(n)) || n.startsWith('arpa.') && /notaArpa\(|arpegio\(|hazSon\(/.test(codigo));
  const alto = JSON.parse(readFileSync(path.join(aqui, 'sones-sonoro.json'), 'utf8')); for (const n of lista) if (alto[`${n}.ogg`]?.[1] !== statSync(path.join(dir, `${n}.ogg`)).size) throw new Error(`Sin medir: ${n}. Pasa python3 tools/reino/sonoro.py tools/reino/sones tools/reino/sones-sonoro.json momento`);
  return `const SONORO = ${JSON.stringify(Object.fromEntries(lista.map((n) => [n, alto[`${n}.ogg`][0]])))};
const GRABADOS = ${JSON.stringify(Object.fromEntries(lista.map((n) => [n, `data:audio/ogg;base64,${readFileSync(path.join(dir, `${n}.ogg`)).toString('base64')}`])))};\n${js}`;
}
/** Lo que hay que bajar cada voz de una carpeta para que todas se oigan igual (−20 LUFS, como las de la familia). Se mide una vez y se guarda en la carpeta; si hay una grabación vacía o rota, no se monta. */
export function altoDe(dir) {
  const f = path.join(dir, 'sonoro.json'); execFileSync('python3', [path.join(aqui, 'sonoro.py'), dir, f], { stdio: ['ignore', 'ignore', 'inherit'] }); const m = JSON.parse(readFileSync(f, 'utf8')), r = {};
  for (const [n, [v]] of Object.entries(m).sort(([a], [b]) => (a.endsWith('.ogg') ? 1 : 0) - (b.endsWith('.ogg') ? 1 : 0))) r[n.slice(0, -4)] = Math.round(Math.min(1, 10 ** ((-20 - v) / 20)) * 100) / 100; // si está en ogg y en mp3, manda el ogg
  return Object.fromEntries(Object.entries(r).filter(([, k]) => k < 0.97));
}
