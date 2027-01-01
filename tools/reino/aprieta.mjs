// Aprieta los modelos 3D (`dibujos/<n>/<n>.bin` → `<n>.mo`) con meshoptimizer: los mismos puntos y los mismos triángulos en la tercera parte de sitio.
// Uso: npm i --no-save meshoptimizer@1.3.0 && node tools/reino/aprieta.mjs [modelo…]. Hay que pasarlo cada vez que Blender rehace un .bin (al montar, `apretado()` avisa si falta).
// Un .mo es gzip de: largo de la ficha (uint32), ficha { hash, total, seg: [[dónde, cuántos, paso, 'v'|'i', largo]] } y los trozos seguidos. En el juego lo abre `abreMalla` (malla.js).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { gunzipSync, gzipSync } from 'node:zlib'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const D = path.join(import.meta.dirname, 'dibujos'), hash = (b) => createHash('sha256').update(b).digest('hex').slice(0, 16), mallas = (m, B) => { const s = Object.values(m.mallas); return s.flatMap((q, i) => { const p = Math.floor(((s[i + 1]?.en ?? B.length) - q.en - q.indices * 2) / q.vertices / 4) * 4; return [[q.en, q.vertices, p, 'v'], [q.en + q.vertices * p, q.indices, 2, 'i']]; }); };
const plano = (v, p, i) => [[0, v, p, 'v'], [v * p, i, 2, 'i']]; // puntos y luego triángulos
const MODELOS = { barco: (m) => [...plano(m.vertices, 24, m.indices), [m.vertices * 24 + m.indices * 2, m.cuerdas, 28, 'v']], ballena: (m) => plano(m.v, 40, m.i), casco: (m, B) => plano(m.vertices, (B.length - m.indices * 2) / m.vertices, m.indices), cocina: (m) => plano(m.vertices, 12, m.indices), manta: mallas, mar: mallas, fieras: mallas, ciudad: mallas, hondo: mallas, vivo: mallas, nene: mallas, dragona: mallas, rescate: mallas };
const f = (n, x) => path.join(D, n, `${n}.${x}`), ficha = (n) => { const b = gunzipSync(readFileSync(f(n, 'mo'))); return JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); };
/** El modelo ya apretado, en base64, para meterlo en un HTML. Falla si el .bin ha cambiado después. */
export const apretado = (n) => { if (!existsSync(f(n, 'mo')) || ficha(n).hash !== hash(readFileSync(f(n, 'bin')))) throw new Error(`${n}: el modelo ha cambiado; pasa tools/reino/aprieta.mjs ${n}`); return readFileSync(f(n, 'mo')).toString('base64'); };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { MeshoptEncoder: E } = await import('meshoptimizer/encoder'); await E.ready;
  for (const n of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(MODELOS)) {
    const B = new Uint8Array(readFileSync(f(n, 'bin'))), seg = MODELOS[n](JSON.parse(readFileSync(f(n, 'json'))), B), trozos = []; let fin = 0;
    for (const s of seg) { const [o, c, p, t] = s, u = B.slice(o, o + c * p), e = t === 'i' ? E.encodeIndexBuffer(u, c, 2) : E.encodeVertexBuffer(u, c, p); if (o - fin > 3 || o < fin) throw new Error(`${n}: hay un hueco en ${fin}`); fin = o + c * p; s.push(e.length); trozos.push(Buffer.from(e)); }
    if (B.length - fin > 3) throw new Error(`${n}: sobran ${B.length - fin} bytes`); const j = Buffer.from(JSON.stringify({ hash: hash(B), total: B.length, seg })), l = Buffer.alloc(4); l.writeUInt32LE(j.length);
    writeFileSync(f(n, 'mo'), gzipSync(Buffer.concat([l, j, ...trozos]), { level: 9 })); console.log(n, (B.length / 1024).toFixed(0), '→', (readFileSync(f(n, 'mo')).length / 1024).toFixed(0), 'KB');
  }
}
