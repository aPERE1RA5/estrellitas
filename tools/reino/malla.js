// Abre un modelo apretado con aprieta.mjs: devuelve los mismos bytes que tenía el .bin. Necesita terceros/meshopt_decoder.js (meshoptimizer, MIT)
window.abreMalla = async (b64) => {
  await MeshoptDecoder.ready; const u = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), b = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const n = new DataView(b.buffer).getUint32(0, true), { total, seg } = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), sale = new Uint8Array(total); let p = 4 + n;
  for (const [o, c, paso, t, largo] of seg) { const d = new Uint8Array(c * paso); MeshoptDecoder[t === 'i' ? 'decodeIndexBuffer' : 'decodeVertexBuffer'](d, c, paso, b.subarray(p, p + largo)); sale.set(d, o); p += largo; } return sale;
};
