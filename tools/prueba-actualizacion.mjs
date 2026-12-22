// Prueba de actualización: qué pasa en la tablet cuando se publica una versión nueva con la app ya instalada y abierta.
//   node tools/prueba-actualizacion.mjs _site
// 1. La versión nueva no vuelve a descargar las grabaciones de voz (van en su caché propia).
// 2. Mezcla de versiones: si lo cargado bajo demanda (Familia) es de la nueva y lo cargado al arrancar de la vieja, la app se
//    recarga sola (nota «does not provide an export named 'probarEfecto'», versión 5af17f57) y también al pasar a segundo plano.
import http from 'node:http';
import os from 'node:os';
import { readFile, stat, writeFile, cp, rm, mkdtemp } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { leerLista } from '../core/frases.js';

const base = path.resolve(process.argv[2] || '_site');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const swB = await readFile(path.join(base, 'sw.js'), 'utf8');
const sonidos = await readFile(path.join(base, 'core/sonidos.js'), 'utf8');
const familia = await readFile(path.join(base, 'ui/familia.js'), 'utf8');
const TOTAL_VOZ = leerLista(await readFile(path.join(base, 'audio/lista.txt'), 'utf8')).length;
const conVersion = (v) => swB.replace(/const VERSION = '[^']*';/, `const VERSION = '${v}';`);

let fallos = 0;
const comprobar = (ok, texto) => { console.log(`${ok ? '✔' : '✖'} ${texto}`); if (!ok) fallos++; };

/** Monta la versión A, abre la app ya instalada, publica la B y devuelve lo necesario para seguir. */
async function escenario() {
  const sitio = await mkdtemp(path.join(os.tmpdir(), 'estrellitas-act-'));
  await cp(base, sitio, { recursive: true });
  await writeFile(path.join(sitio, 'sw.js'), conVersion('A'));
  let mp3 = 0;
  const srv = http.createServer(async (q, r) => {
    let f = path.join(sitio, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    try {
      if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html');
      const d = await readFile(f);
      if (f.endsWith('.mp3')) mp3++;
      r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      r.end(d);
    } catch { r.writeHead(404); r.end(); }
  }).listen(0);
  const nav = await chromium.launch();
  const p = await (await nav.newContext({ viewport: { width: 1180, height: 820 } })).newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  let recargas = 0;
  p.on('framenavigated', (fr) => { if (fr === p.mainFrame()) recargas++; });
  // Nombre de cada caché y cuántas grabaciones hay en la de voz. Las demás no se abren: `caches.open` crea la que no existe, y abrir la
  // vieja justo cuando la app la borra la volvía a crear (la prueba creía que la versión nueva no había entrado).
  const cachés = () => p.evaluate(async () => {
    const r = {};
    for (const c of await caches.keys()) r[c] = c.startsWith('estrellitas-voz-') ? (await (await caches.open(c)).keys()).length : 0;
    return r;
  }).catch(() => ({}));
  const hasta = async (cond, ms = 60000) => {
    for (const fin = Date.now() + ms; Date.now() < fin;) { if (cond(await cachés())) return true; await p.waitForTimeout(400); }
    return false;
  };
  await p.goto(`http://127.0.0.1:${srv.address().port}/?sw`);
  await p.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 30000 });
  const vozLlena = await hasta((c) => c['estrellitas-voz-1'] === TOTAL_VOZ, 120000);
  await p.reload(); // como en la tablet: la app se abre ya instalada
  await p.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 30000 });
  await p.waitForSelector('.empezar');
  const publicarB = async ({ mezcla }) => {
    mp3 = 0;
    await writeFile(path.join(sitio, 'sw.js'), conVersion('B'));
    if (mezcla) {
      // La B trae algo nuevo en sonidos.js que Familia usa (como pasó con probarEfecto).
      await writeFile(path.join(sitio, 'core/sonidos.js'), `${sonidos}\nexport const soloB = 1;\n`);
      await writeFile(path.join(sitio, 'ui/familia.js'), `import { soloB } from '../core/sonidos.js';\nglobalThis.familiaB = soloB;\n${familia}`);
    }
    const antes = recargas;
    await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    const llegó = await hasta((c) => 'estrellitas-B' in c && !('estrellitas-A' in c));
    await p.waitForTimeout(500);
    return { llegó, antes };
  };
  const abrirConVersion = async (v) => {
    await writeFile(path.join(sitio, 'sw.js'), conVersion(v));
    await p.reload();
    return hasta((c) => `estrellitas-${v}` in c && !('estrellitas-B' in c), 30000);
  };
  const publicarVersion = async (v, datos) => {
    await writeFile(path.join(sitio, 'sw.js'), conVersion(v));
    await writeFile(path.join(sitio, 'version.json'), JSON.stringify({ version: v, ...datos }));
  };
  const cerrar = async () => { await nav.close(); srv.close(); await rm(sitio, { recursive: true, force: true }); };
  return { p, cachés, publicarB, abrirConVersion, publicarVersion, cerrar, errores, vozLlena, mp3: () => mp3, recargas: () => recargas };
}

// 1 y 2a: versión nueva con la app abierta; se abre Familia (cargada bajo demanda) → se recarga sola y después funciona.
{
  const e = await escenario();
  comprobar(e.vozLlena, `la voz (${TOTAL_VOZ} grabaciones) se guarda en segundo plano en su propia caché`);
  const { llegó, antes } = await e.publicarB({ mezcla: true });
  comprobar(llegó, 'la versión nueva se instala y sustituye a la anterior');
  const c = await e.cachés();
  comprobar(c['estrellitas-voz-1'] === TOTAL_VOZ && e.mp3() === 0, `la versión nueva no vuelve a descargar la voz (${e.mp3()} mp3; ${JSON.stringify(c)})`);
  comprobar(await e.p.evaluate(() => document.documentElement.dataset.versionNueva === 'si'), 'la app se da cuenta de que hay versión nueva');
  await e.p.evaluate(() => { setTimeout(() => import('./ui/familia.js')); }); // como al tocar Familia
  await e.p.waitForTimeout(2000);
  comprobar(e.recargas() - antes === 1, `al fallar la mezcla de versiones, se recarga sola una vez (${e.recargas() - antes})`);
  await e.p.waitForSelector('.empezar', { timeout: 20000 });
  const r = await e.p.evaluate(() => import('./ui/familia.js').then(() => globalThis.familiaB === 1 ? 'ok' : 'sin la versión nueva', (x) => x.message));
  comprobar(r === 'ok', `después de recargar, Familia se abre con la versión nueva (${r})`);
  comprobar(e.errores.length === 0, `sin errores en la página (${e.errores.join(' | ')})`);
  await e.cerrar();
}

// 2b: versión nueva con la app abierta; la tablet pasa a segundo plano → se recarga sin que se note.
{
  const e = await escenario();
  const { antes } = await e.publicarB({ mezcla: false });
  await e.p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await e.p.waitForTimeout(2000);
  comprobar(e.recargas() - antes === 1, `al pasar a segundo plano con versión nueva, se recarga (${e.recargas() - antes})`);
  // 3: lo normal en la tablet: se abre la app con otra versión ya publicada. Entra mientras la portada prepara los dibujos del mapa
  // (pedírselos al service worker viejo en ese momento lo tenía ocupado y la versión nueva se quedaba esperando).
  comprobar(await e.abrirConVersion('C'), 'al abrir la app con una versión nueva publicada, entra enseguida');
  await e.p.waitForFunction(() => performance.getEntriesByType('resource').some((r) => r.name.endsWith('/1f98b.svg')), null, { timeout: 20000 }).then(
    () => comprobar(true, 'y después siguen preparándose los dibujos del mapa'), () => comprobar(false, 'y después siguen preparándose los dibujos del mapa'));
  // 4: el peor momento: a la versión vieja le llega trabajo justo cuando la nueva ya está instalada y va a entrar. Chrome la dejaba
  // esperando para siempre y la app se colgaba al recargar (sw.js insiste hasta entrar). De paso, lo que usa Familia → Ajustes → Versión.
  await e.publicarVersion('D', { pr: 99, titulo: 'De prueba' });
  const r = await e.p.evaluate(async () => {
    const { leerVersion, traerVersion, estadoVersion } = await import('./core/version.js');
    const reg = await navigator.serviceWorker.getRegistration();
    const viejo = reg.active;
    reg.addEventListener('updatefound', () => {
      const nuevo = reg.installing;
      nuevo.addEventListener('statechange', () => {
        if (nuevo.state === 'installed') for (const ms of [0, 5, 15, 40]) setTimeout(() => viejo.postMessage('precalentar'), ms);
      });
    });
    const [instalada, publicada] = await Promise.all([leerVersion(), leerVersion({ red: true })]);
    return { antes: estadoVersion({ instalada, publicada }), pr: publicada?.pr, entra: await traerVersion(20000), ahora: (await leerVersion())?.version };
  });
  comprobar(r.antes === 'nueva' && r.pr === 99, `Familia sabe que hay una versión más nueva publicada (${JSON.stringify(r)})`);
  comprobar(r.entra && r.ahora === 'D', 'la versión nueva entra aunque la vieja reciba trabajo en el último momento');
  comprobar(await e.p.reload({ timeout: 15000 }).then(() => e.p.waitForSelector('.empezar', { timeout: 15000 })).then(() => true, () => false), 'y la app se vuelve a abrir sin quedarse colgada');
  await e.cerrar();
}

if (fallos) { console.log(`\n✖ ${fallos} comprobación(es) de la actualización fallida(s).`); process.exit(1); }
console.log('\n✔ La actualización con la app abierta funciona.');
