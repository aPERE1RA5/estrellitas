// Bancos de sonidos grabados (sonidos/*.json: nombre → mp3 en base64). Los hace tools/sones-app.py.
// Se descodifican sin esperar a que ella toque la pantalla (OfflineAudioContext no necesita permiso), así el primer toque ya suena.
const bancos = {};

/** Carga un banco una sola vez: { nombre → AudioBuffer }. Si falla (sin conexión la primera vez), se vuelve a intentar cuando se pida otra vez. */
export function cargarBanco(nombre) {
  return (bancos[nombre] ??= (async () => {
    const r = await fetch(new URL(`../sonidos/${nombre}.json`, import.meta.url));
    if (!r.ok) throw new Error(`sonidos/${nombre}.json: ${r.status}`);
    const datos = await r.json();
    const c = new (self.OfflineAudioContext || self.webkitOfflineAudioContext)(1, 1, 44100);
    const pares = await Promise.all(Object.entries(datos).map(async ([k, b]) => [k, await c.decodeAudioData(Uint8Array.from(atob(b), (x) => x.charCodeAt(0)).buffer)]));
    return Object.fromEntries(pares);
  })().catch((e) => { delete bancos[nombre]; throw e; }));
}

/** Notas de un instrumento del banco («flauta.72»…): devuelve la grabación más cercana y cuánto hay que acelerarla para que dé esa frecuencia. */
export function notaCercana(banco, instrumento, frec) {
  const midi = 69 + 12 * Math.log2(frec / 440);
  let mejor = null;
  for (const k of Object.keys(banco)) {
    const [ins, m] = k.split('.');
    if (ins === instrumento && m && (mejor === null || Math.abs(m - midi) < Math.abs(mejor - midi))) mejor = Number(m);
  }
  return mejor === null ? null : { grabacion: banco[`${instrumento}.${mejor}`], ritmo: 2 ** ((midi - mejor) / 12) };
}
