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

let promesaBD = null;
let memoria = null; // respaldo en memoria

function abrir() {
  if (promesaBD) return promesaBD;
  promesaBD = new Promise((resolver) => {
    if (!('indexedDB' in self)) return resolver(null);
    let peticion;
    try {
      peticion = indexedDB.open(NOMBRE_BD, VERSION_BD);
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
      memoria = { progreso: new Map(), estado: new Map(), imagenes: new Map() };
    }
    return bd;
  });
  return promesaBD;
}

function aPromesa(peticion) {
  return new Promise((resolver, rechazar) => {
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error);
  });
}

async function almacen(nombre, modo) {
  const bd = await abrir();
  if (!bd) return null;
  return bd.transaction(nombre, modo).objectStore(nombre);
}

/** Lee un valor. En 'progreso' la clave es el id; en 'estado', la clave libre. */
export async function leer(nombre, clave) {
  const a = await almacen(nombre, 'readonly');
  if (!a) return structuredClone(memoria[nombre].get(clave));
  return aPromesa(a.get(clave));
}

/** Escribe un valor. En 'estado' hay que pasar la clave. */
export async function escribir(nombre, valor, clave) {
  const a = await almacen(nombre, 'readwrite');
  if (!a) {
    memoria[nombre].set(clave ?? valor.id ?? valor.clave, structuredClone(valor));
    return;
  }
  await aPromesa(clave === undefined ? a.put(valor) : a.put(valor, clave));
}

/** Devuelve todos los valores de un almacén. */
export async function todos(nombre) {
  const a = await almacen(nombre, 'readonly');
  if (!a) return [...memoria[nombre].values()].map((v) => structuredClone(v));
  return aPromesa(a.getAll());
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
  const a = await almacen(nombre, 'readwrite');
  if (!a) return memoria[nombre].delete(clave);
  await aPromesa(a.delete(clave));
}

/** Vacía un almacén por completo. */
export async function vaciar(nombre) {
  const a = await almacen(nombre, 'readwrite');
  if (!a) return memoria[nombre].clear();
  await aPromesa(a.clear());
}

/** Cierra la conexión (necesario antes de borrar la base de datos entera). */
export async function cerrar() {
  const bd = await promesaBD;
  bd?.close();
  promesaBD = null;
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
