// ¿Se ve siempre el suelo que pisan los objetos? Desde cualquier punto del paseo, cada metro de suelo debe verse más arriba que el anterior.
// Si no, el camino se esconde tras una cuesta y lo que hay encima parece flotar. Uso: node tools/reino/cuesta.mjs
import { readFileSync } from 'node:fs';
const lee = (f) => readFileSync(new URL(f, import.meta.url), 'utf8'), js = lee('./paseo.js') + lee('./comun.js'), H = new Function('sin', `return ${js.match(/H = (\(z\) => [^;]+);/)[1]}`)(Math.sin), k = +js.match(/- ([\d.]+) \* d \* d/)[1], y0 = +js.match(/cam: \{ x: 0, y: ([\d.]+)/)[1];
const glsl = js.match(/float H\(float z\)\{return ([^;]+);\}/)[1], HG = new Function('sin', 'z', `return ${glsl.replace(/(\d)\.(?!\d)/g, '$1')}`); let mal = 0, total = 0, cerca = 99, distinto = 0;
for (let z = -5; z < 390; z += 0.5) { let alto = -9; distinto = Math.max(distinto, Math.abs(H(z) - HG(Math.sin, z))); for (let d = 3; d < 90; d++) { const v = (H(z + d) - H(z) - y0 - k * d * d) / d; total++; if (v < alto) { mal++; cerca = Math.min(cerca, d); } else alto = v; } }
if (+js.match(/-\.0*(\d+)\*d\*d/)[0].slice(1, -4) !== k || distinto > 1e-6) { console.log('✗ La cuesta no es igual en el dibujo y en los toques'); process.exitCode = 1; }
console.log(mal ? `✗ Suelo escondido: ${(mal / total * 100).toFixed(0)} % (desde ${cerca} m)` : '✓ Todo el suelo se ve, hasta 90 m'); if (mal) process.exitCode = 1;
