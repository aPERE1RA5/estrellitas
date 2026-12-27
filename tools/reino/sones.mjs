// Lo que usan todos los monta-*.mjs para meter en el HTML solo los sonidos que de verdad suenan en ese código. Devuelve el texto de `const GRABADOS = {…}` seguido de sones.js.
import { readFileSync, readdirSync } from 'node:fs'; import path from 'node:path';
const aqui = import.meta.dirname, dir = path.join(aqui, 'sones'), js = readFileSync(path.join(aqui, 'sones.js'), 'utf8');
export function sonesPara(codigo) {
  const todos = readdirSync(dir).map((f) => f.slice(0, -4)), base = (n) => n.replace(/-\d+$/, ''), hay = new Set(todos.map(base)), usa = new Set(), citas = (t) => { for (const [, n] of t.matchAll(/'([a-z][a-z0-9-]*)'/g)) if (hay.has(n)) usa.add(n); };
  for (const [, t] of codigo.matchAll(/suena\(([^;]*)/g)) citas(t);
  for (const [, n] of codigo.matchAll(/suena\('([^']+)'/g)) if (!hay.has(n)) throw new Error(`No hay grabación de «${n}»`);
  const suelo = codigo.match(/hazSon\('(\w+)'\)/)?.[1]; if (suelo) { usa.add(`paso-${suelo}`); const son = new Function(`${js}; return hazSon('${suelo}');`)(); for (const [, m] of codigo.matchAll(/\bson\.(\w+)/g)) if (son[m]) citas(String(son[m])); else if (!(m in []) && !new RegExp(`\\b${m}: |son\\.${m} = `).test(codigo)) throw new Error(`Nadie sabe hacer son.${m}`); }
  const lista = todos.filter((n) => usa.has(base(n)) || n.startsWith('arpa.') && /notaArpa\(|arpegio\(|hazSon\(/.test(codigo));
  return `const GRABADOS = ${JSON.stringify(Object.fromEntries(lista.map((n) => [n, `data:audio/ogg;base64,${readFileSync(path.join(dir, `${n}.ogg`)).toString('base64')}`])))};\n${js}`;
}
