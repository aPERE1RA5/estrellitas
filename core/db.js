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
export const ALMACENES = ['progreso', 'estado', 'imagenes'];

const conexiones = new Map(); // nombre de la base -> promesa de la conexión
let memoria = null; // respaldo en memoria

// Las imágenes que sube la familia (y sus nombres) viven SIEMPRE en la base real, también en modo prueba:
// así no se pierden al borrar los datos de prueba ni al empezar de cero.
export const CLAVE_NOMBRES_IMAGENES = 'nombresImagenes';
// Lo mismo para los ajustes de Familia: nunca dependen del modo prueba ni se pierden al reiniciar el progreso.
export const CLAVES_DE_FAMILIA = [CLAVE_NOMBRES_IMAGENES, 'ajustes'];
const esDeFamilia = (nombre, clave) => nombre === 'imagenes' || (nombre === 'estado' && CLAVES_DE_FAMILIA.includes(clave));
// Segunda copia (pequeña) de los ajustes en localStorage, por si IndexedDB llegara a quedar vacía.
const espejo = (clave) => `estrellitas-espejo-${clave}`;
const leerEspejo = (clave) => { try { return JSON.parse(localStorage.getItem(espejo(clave))); } catch { return null; } };
const escribirEspejo = (clave, valor) => { try { localStorage.setItem(espejo(clave), JSON.stringify(valor)); } catch { /* no es grave */ } };
const baseDe = (nombre, clave) => (MODO_PRUEBA && esDeFamilia(nombre, clave) ? NOMBRE_BD_REAL : NOMBRE_BD);

function abrir(nombreBD = NOMBRE_BD) {
  if (conexiones.has(nombreBD)) return conexiones.get(nombreBD);
  const promesa = new Promise((resolver) => {
    if (!('indexedDB' in self)) return resolver(null);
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
    peticion.onblocked = () => resolver(null);
  }).then((bd) => {
    if (!bd) {
      console.warn('IndexedDB no disponible: el progreso solo se guardará en memoria.');
      memoria ||= { progreso: new Map(), estado: new Map(), imagenes: new Map() };
    }
    return bd;
  });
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
  const a = await almacen(nombre, 'readwrite', clave);
  if (!a) {
    memoria[nombre].set(clave ?? valor.id ?? valor.clave, structuredClone(valor));
    return;
  }
  await aPromesa(clave === undefined ? a.put(valor) : a.put(valor, clave));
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

/** Todos los valores cuya clave (texto) NO empieza por `prefijo`: sirve para no leer de golpe lo que se carga bajo demanda. */
export async function todosSin(nombre, prefijo) {
  const a = await almacen(nombre, 'readonly');
  if (!a) return [...memoria[nombre].entries()].filter(([k]) => !String(k).startsWith(prefijo)).map(([, v]) => structuredClone(v));
  const [antes, despues] = await Promise.all([
    aPromesa(a.getAll(IDBKeyRange.upperBound(prefijo, true))),
    aPromesa(a.getAll(IDBKeyRange.lowerBound(`${prefijo}\uffff`, true))),
  ]);
  return [...antes, ...despues];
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
