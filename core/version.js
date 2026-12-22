// Qué versión de la app hay en la tablet y cuál es la última publicada (Familia → Ajustes).
// version.json lo escribe tools/preparar-publicacion.mjs: { version, pr, titulo, fecha }.

/** Del mensaje del commit publicado: { pr, titulo }. Vale para «Merge pull request #36 from…» y para «Título (#36)». Función pura. */
export function datosDeCommit(mensaje = '') {
  const lineas = mensaje.split('\n').map((l) => l.trim()).filter(Boolean);
  const fusion = /^Merge pull request #(\d+) /.exec(lineas[0] || '');
  if (fusion) return { pr: Number(fusion[1]), titulo: lineas[1] || '' };
  const junto = /^(.*?)\s*\(#(\d+)\)$/.exec(lineas[0] || '');
  if (junto) return { pr: Number(junto[2]), titulo: junto[1] };
  return { pr: null, titulo: lineas[0] || '' };
}

/**
 * Cómo está la app (función pura): 'local' (sin publicar) · 'reiniciar' (la nueva ya está descargada, pero la app abierta es la vieja) ·
 * 'sin-conexion' (no se puede saber) · 'al-dia' · 'nueva' (hay otra publicada que aún no ha entrado).
 */
export function estadoVersion({ instalada, publicada, reiniciar = false }) {
  if (!instalada) return 'local';
  if (reiniciar) return 'reiniciar';
  if (!publicada) return 'sin-conexion';
  return instalada.version === publicada.version ? 'al-dia' : 'nueva';
}

/** La de la tablet (`red: false`, la guarda el service worker) o la publicada (`red: true`: siempre de internet, ver sw.js). null si no se puede. */
export async function leerVersion({ red = false } = {}) {
  try {
    const r = await fetch(`version.json${red ? `?red=${Date.now()}` : ''}`, { cache: 'no-store', signal: AbortSignal.timeout?.(10000) });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

/** Busca la versión nueva y espera a que entre. true = ya está (falta reiniciar la app); false = no ha entrado. */
export async function traerVersion(ms = 90000) {
  const sw = navigator.serviceWorker;
  const reg = await sw?.getRegistration();
  if (!reg) return true; // sin service worker, reiniciar ya trae lo último
  let entra;
  const haEntrado = new Promise((r) => { entra = () => r(true); });
  sw.addEventListener('controllerchange', entra, { once: true });
  try {
    await reg.update();
    if (!reg.installing && !reg.waiting) ms = 3000; // nada que instalar (o acaba de entrar)
    return await Promise.race([haEntrado, new Promise((r) => setTimeout(() => r(false), ms))]);
  } catch {
    return false;
  } finally {
    sw.removeEventListener('controllerchange', entra);
  }
}
