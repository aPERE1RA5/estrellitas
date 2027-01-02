// Envoltorio mínimo de IndexedDB con promesas.
// Todo se guarda en la propia tablet; nada sale del dispositivo.
// Si IndexedDB no está disponible (p. ej. navegación privada), se usa memoria
// para que la app siga funcionando, aunque sin guardar entre sesiones.

// Modo prueba (para adultos): usa una base de datos APARTE, así se puede probar todo
// sin tocar el progreso, las estrellas ni las imágenes de la niña. Se activa desde Familia
// y se recuerda en este navegador (localStorage) hasta que se desactiva.
export const CLAVE_MODO_PRUEBA = 'estrellitas-modo-prueba';
export const MODO_PRUEBA = (() => {
  try {
    return localStorage.getItem(CLAVE_MODO_PRUEBA) === '1';
  } catch {
    return false;
  }
})();

export const NOMBRE_BD_REAL = 'estrellitas';
export const NOMBRE_BD_PRUEBA = 'estrellitas-prueba';
const NOMBRE_BD = MODO_PRUEBA ? NOMBRE_BD_PRUEBA : NOMBRE_BD_REAL;
const VERSION_BD = 2; // 2: almacén de imágenes

// Almacenes:
//  - progreso: un registro por ítem ({ id: 'vocales/a', ... })
//  - estado:   pares clave-valor (ajustes, estrellas, avatar, desbloqueos)
//  - imagenes: dibujos subidos por la familia ({ clave: 'vocales/a/abeja', blob, fecha })
const ALMACENES = ['progreso', 'estado', 'imagenes'];

const conexiones = new Map(); // nombre de la base -> promesa de la conexión
let memoria = null; // respaldo en memoria

/** ¿Se está guardando de verdad en la tablet? (false: no se pudo abrir la base de datos y todo queda en memoria) */
export const guardadoDisponible = () => memoria === null;
const ESPERAS_REINTENTO = [150, 500, 1200]; // un fallo al abrir suele ser pasajero (la tablet ocupada, otra versión cerrándose)
const MAX_BLOQUEO = 5000;

// Leer un valor, cambiarlo y volver a escribirlo no debe mezclarse con otro cambio del mismo valor: se hacen de uno en uno.
const colas = new Map();
export function enSerie(clave, tarea) {
  const p = (colas.get(clave) || Promise.resolve()).then(tarea, tarea);
  const fin = p.catch(() => {});
  colas.set(clave, fin);
  fin.then(() => { if (colas.get(clave) === fin) colas.delete(clave); });
  return p;
}

// Las imágenes que sube la familia (y sus nombres) viven SIEMPRE en la base real, también en modo prueba:
// así no se pierden al borrar los datos de prueba ni al empezar de cero.
export const CLAVE_NOMBRES_IMAGENES = 'nombresImagenes';
// Lo mismo para los ajustes de Familia: nunca dependen del modo prueba ni se pierden al reiniciar el progreso.
export const CLAVES_DE_FAMILIA = [CLAVE_NOMBRES_IMAGENES, 'ajustes', 'misiones'];
const esDeFamilia = (nombre, clave) => nombre === 'imagenes' || (nombre === 'estado' && CLAVES_DE_FAMILIA.includes(clave));
// Segunda copia (pequeña) de los ajustes en localStorage, por si IndexedDB llegara a quedar vacía.
const espejo = (clave) => `estrellitas-espejo-${clave}`;
const leerEspejo = (clave) => { try { return JSON.parse(localStorage.getItem(espejo(clave))); } catch { return null; } };
const escribirEspejo = (clave, valor) => { try { localStorage.setItem(espejo(clave), JSON.stringify(valor)); } catch { /* no es grave */ } };
const baseDe = (nombre, clave) => (MODO_PRUEBA && esDeFamilia(nombre, clave) ? NOMBRE_BD_REAL : NOMBRE_BD);

/** Un intento de abrir la base (null si no se puede). */
function intentarAbrir(nombreBD) {
  return new Promise((resolver) => {
    let peticion;
    try {
      peticion = indexedDB.open(nombreBD, VERSION_BD);
    } catch {
      return resolver(null);
    }
    peticion.onupgradeneeded = () => {
      const bd = peticion.result;
      if (!bd.objectStoreNames.contains('progreso')) {
        const p = bd.createObjectStore('progreso', { keyPath: 'id' });
        p.createIndex('asignatura', 'asignatura');
      }
      if (!bd.objectStoreNames.contains('estado')) bd.createObjectStore('estado');
      if (!bd.objectStoreNames.contains('imagenes')) bd.createObjectStore('imagenes', { keyPath: 'clave' });
    };
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => resolver(null);
    // Otra pestaña con la versión anterior: en cuanto se cierre, la petición sigue sola; solo se deja de esperar tras un rato.
    peticion.onblocked = () => setTimeout(() => resolver(null), MAX_BLOQUEO);
  });
}

function abrir(nombreBD = NOMBRE_BD) {
  if (conexiones.has(nombreBD)) return conexiones.get(nombreBD);
  const promesa = (async () => {
    if (!globalThis.indexedDB) return null;
    let bd = await intentarAbrir(nombreBD);
    for (const ms of ESPERAS_REINTENTO) {
      if (bd) break;
      await new Promise((r) => setTimeout(r, ms));
      bd = await intentarAbrir(nombreBD);
    }
    return bd;
  })().then((bd) => {
    if (!bd) {
      console.warn('IndexedDB no disponible: el progreso solo se guardará en memoria.');
      memoria ||= { progreso: new Map(), estado: new Map(), imagenes: new Map() };
    }
    return bd;
  });
  promesa.then((bd) => { if (bd) bd.onclose = () => conexiones.delete(nombreBD); }); // si el navegador la cierra, se vuelve a abrir
  conexiones.set(nombreBD, promesa);
  return promesa;
}

function aPromesa(peticion) {
  return new Promise((resolver, rechazar) => {
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error);
  });
}

async function almacen(nombre, modo, clave) {
  const bd = await abrir(baseDe(nombre, clave));
  if (!bd) return null;
  return bd.transaction(nombre, modo).objectStore(nombre);
}

/** Lee un valor. En 'progreso' la clave es el id; en 'estado', la clave libre. */
export async function leer(nombre, clave) {
  const a = await almacen(nombre, 'readonly', clave);
  const valor = a ? await aPromesa(a.get(clave)) : structuredClone(memoria[nombre].get(clave));
  if (valor === undefined && esDeFamilia(nombre, clave) && CLAVES_DE_FAMILIA.includes(clave)) return leerEspejo(clave) ?? undefined;
  return valor;
}

/** Escribe un valor. En 'estado' hay que pasar la clave. */
export async function escribir(nombre, valor, clave) {
  if (nombre === 'estado' && CLAVES_DE_FAMILIA.includes(clave)) escribirEspejo(clave, valor);
  const bd = await abrir(baseDe(nombre, clave));
  if (!bd) {
    memoria[nombre].set(clave ?? valor.id ?? valor.clave, structuredClone(valor));
    return;
  }
  // Se espera a que esté guardado de verdad: si no queda espacio, el fallo llega al cerrar la transacción.
  await enTransaccion(bd, [nombre], (t) => { const a = t.objectStore(nombre); if (clave === undefined) a.put(valor); else a.put(valor, clave); });
}

/** Escribe varios valores de 'estado' a la vez: o se guardan todos o ninguno. pares: [[clave, valor], …] (no vale para las claves de la familia). */
export async function escribirVarios(pares) {
  const bd = await abrir(NOMBRE_BD);
  if (!bd) { for (const [k, v] of pares) memoria.estado.set(k, structuredClone(v)); return; }
  await enTransaccion(bd, ['estado'], (t) => { for (const [k, v] of pares) t.objectStore('estado').put(v, k); });
}

/** Una transacción entera: se resuelve cuando todo está guardado de verdad; si algo falla, no cambia nada. */
function enTransaccion(bd, almacenes, tarea) {
  return new Promise((resolver, rechazar) => {
    const t = bd.transaction(almacenes, 'readwrite');
    t.oncomplete = () => resolver();
    t.onerror = t.onabort = () => rechazar(t.error || new Error('No se ha podido guardar.'));
    try { tarea(t); } catch (e) { try { t.abort(); } catch { /* ya estaba cerrada */ } rechazar(e); }
  });
}

/**
 * Sustituye de una vez todo el progreso y el estado (y, si se dan, las imágenes): importar una copia o empezar de cero.
 * Todo va en UNA transacción: si la app se cierra a mitad o un dato no vale, se queda exactamente lo que había.
 * progreso: registros; estado: { clave: valor }; imagenes: registros { clave, blob, … } o null (no se tocan).
 */
export async function reemplazar({ progreso = [], estado = {}, imagenes = null }) {
  if (MODO_PRUEBA && imagenes) throw new Error('En modo prueba no se sustituyen las imágenes de la familia.');
  const bd = await abrir(NOMBRE_BD);
  const deFamilia = Object.entries(estado).filter(([k]) => CLAVES_DE_FAMILIA.includes(k));
  if (!bd) {
    memoria.progreso = new Map(progreso.map((r) => [r.id, structuredClone(r)]));
    memoria.estado = new Map(Object.entries(structuredClone(estado)));
    if (imagenes) memoria.imagenes = new Map(imagenes.map((r) => [r.clave, r]));
  } else {
    await enTransaccion(bd, imagenes ? ALMACENES : ['progreso', 'estado'], (t) => {
      const p = t.objectStore('progreso');
      const e = t.objectStore('estado');
      p.clear();
      e.clear();
      for (const r of progreso) p.put(r);
      for (const [k, v] of Object.entries(estado)) e.put(v, k);
      if (imagenes) {
        const i = t.objectStore('imagenes');
        i.clear();
        for (const r of imagenes) i.put(r);
      }
    });
  }
  if (!MODO_PRUEBA) for (const [k, v] of deFamilia) escribirEspejo(k, v);
}

/** Lee de la base REAL aunque estemos en modo prueba (solo para que un adulto compruebe el estado de la partida de ella). */
export async function leerReal(nombre, clave) {
  const bd = await abrir(NOMBRE_BD_REAL);
  if (!bd) return undefined;
  return aPromesa(bd.transaction(nombre, 'readonly').objectStore(nombre).get(clave));
}

/** Cuántos registros tiene un almacén de la base REAL. */
export async function contarReal(nombre) {
  const bd = await abrir(NOMBRE_BD_REAL);
  return bd ? aPromesa(bd.transaction(nombre, 'readonly').objectStore(nombre).count()) : 0;
}

/** Escribe un valor de 'estado' en la base REAL (solo para volver a activar la introducción de ella). */
export async function escribirEstadoReal(valor, clave) {
  const bd = await abrir(NOMBRE_BD_REAL);
  if (bd) await aPromesa(bd.transaction('estado', 'readwrite').objectStore('estado').put(valor, clave));
}

/** Cuántos registros tiene un almacén (sin leerlos). */
export async function contar(nombre) {
  const a = await almacen(nombre, 'readonly');
  return a ? aPromesa(a.count()) : memoria[nombre].size;
}

/** Devuelve todos los valores de un almacén. */
export async function todos(nombre) {
  const a = await almacen(nombre, 'readonly');
  if (!a) return [...memoria[nombre].values()].map((v) => structuredClone(v));
  return aPromesa(a.getAll());
}

/** Todos los valores cuya clave (texto) NO empieza por ninguno de los `prefijos`: sirve para no leer de golpe lo que se carga bajo demanda. */
export async function todosSin(nombre, ...prefijos) {
  prefijos.sort();
  const a = await almacen(nombre, 'readonly');
  if (!a) return [...memoria[nombre].entries()].filter(([k]) => !prefijos.some((p) => String(k).startsWith(p))).map(([, v]) => structuredClone(v));
  // Los tramos entre un prefijo y el siguiente (antes del primero y después del último incluidos).
  const tramos = [IDBKeyRange.upperBound(prefijos[0], true),
    ...prefijos.map((p, k) => (prefijos[k + 1] ? IDBKeyRange.bound(`${p}\uffff`, prefijos[k + 1], true, true) : IDBKeyRange.lowerBound(`${p}\uffff`, true)))];
  return (await Promise.all(tramos.map((t) => aPromesa(a.getAll(t))))).flat();
}

/** Todos los valores cuya clave empieza por ese prefijo. */
export async function todosCon(nombre, prefijo) {
  const a = await almacen(nombre, 'readonly');
  if (!a) return [...memoria[nombre].entries()].filter(([k]) => String(k).startsWith(prefijo)).map(([, v]) => structuredClone(v));
  return aPromesa(a.getAll(IDBKeyRange.bound(prefijo, `${prefijo}\uffff`)));
}

/** Lee varios valores por su clave, en una sola transacción (los que no existan salen como undefined). */
export async function leerVarios(nombre, claves) {
  const a = await almacen(nombre, 'readonly');
  if (!a) return claves.map((k) => structuredClone(memoria[nombre].get(k)));
  return Promise.all(claves.map((k) => aPromesa(a.get(k))));
}

/** Devuelve todas las parejas [clave, valor] de un almacén. */
export async function entradas(nombre) {
  const a = await almacen(nombre, 'readonly');
  if (!a) return [...memoria[nombre].entries()].map(([k, v]) => [k, structuredClone(v)]);
  const [claves, valores] = await Promise.all([aPromesa(a.getAllKeys()), aPromesa(a.getAll())]);
  return claves.map((k, i) => [k, valores[i]]);
}

/** Borra un valor. */
export async function borrar(nombre, clave) {
  const a = await almacen(nombre, 'readwrite', clave);
  if (!a) return memoria[nombre].delete(clave);
  await aPromesa(a.delete(clave));
}

/** Vacía un almacén por completo. */
export async function vaciar(nombre) {
  const a = await almacen(nombre, 'readwrite');
  if (!a) return memoria[nombre].clear();
  await aPromesa(a.clear());
}

/** Cierra la conexión de la base de prueba (necesario antes de borrarla entera). Las imágenes viven en la real y no se tocan. */
export async function cerrar() {
  const promesa = conexiones.get(NOMBRE_BD);
  (await promesa)?.close();
  conexiones.delete(NOMBRE_BD);
}

/** Modo prueba: pasa a la base real las imágenes que se subieron antes en la base de prueba (una sola vez) y las quita de ella. */
export async function migrarImagenesDePrueba() {
  if (!MODO_PRUEBA) return;
  const pruebas = await abrir(NOMBRE_BD_PRUEBA);
  if (!pruebas) return;
  const viejas = await aPromesa(pruebas.transaction('imagenes', 'readonly').objectStore('imagenes').getAll());
  if (viejas.length) {
    const real = await abrir(NOMBRE_BD_REAL);
    if (!real) return;
    const existentes = new Set(await aPromesa(real.transaction('imagenes', 'readonly').objectStore('imagenes').getAllKeys()));
    for (const r of viejas) if (!existentes.has(r.clave)) await aPromesa(real.transaction('imagenes', 'readwrite').objectStore('imagenes').put(r));
    await aPromesa(pruebas.transaction('imagenes', 'readwrite').objectStore('imagenes').clear());
  }
  const nombres = await aPromesa(pruebas.transaction('estado', 'readonly').objectStore('estado').get(CLAVE_NOMBRES_IMAGENES));
  if (nombres && Object.keys(nombres).length) {
    const real = await abrir(NOMBRE_BD_REAL);
    const propios = (await aPromesa(real.transaction('estado', 'readonly').objectStore('estado').get(CLAVE_NOMBRES_IMAGENES))) || {};
    await aPromesa(real.transaction('estado', 'readwrite').objectStore('estado').put({ ...nombres, ...propios }, CLAVE_NOMBRES_IMAGENES));
    await aPromesa(pruebas.transaction('estado', 'readwrite').objectStore('estado').delete(CLAVE_NOMBRES_IMAGENES));
  }
}

/** Pide al navegador que no borre los datos si falta espacio. */
export async function pedirPersistencia() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    /* no es grave */
  }
}
