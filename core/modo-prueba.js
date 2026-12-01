// Modo prueba: para que un adulto pruebe la app sin tocar los datos de la niña.
//
// - Usa otra base de datos (ver MODO_PRUEBA en db.js): progreso, estrellas, avatar,
//   imágenes y ajustes de prueba van aparte y se pueden borrar.
// - Herramientas: ver la respuesta, darse estrellas, simular el fin del tiempo,
//   adelantar días (para probar el repaso espaciado).
// - Notas: el adulto apunta fallos o ideas desde cualquier pantalla; se guarda el contexto
//   (pantalla, pregunta, tamaño de pantalla, versión) y los errores técnicos se apuntan solos.
//   Las notas se copian para pegárselas a Claude.
import * as bd from './db.js';

export const enPrueba = () => bd.MODO_PRUEBA;

export function activarModoPrueba(activo) {
  try {
    if (activo) localStorage.setItem(bd.CLAVE_MODO_PRUEBA, '1');
    else localStorage.removeItem(bd.CLAVE_MODO_PRUEBA);
  } catch {
    alert('Este navegador no permite guardar el modo prueba.');
  }
}

// --- Notas
export async function notas() {
  return (await bd.leer('estado', 'notasPrueba')) || [];
}

export async function anotar(texto, contexto = {}) {
  const lista = await notas();
  lista.push({ fecha: new Date().toISOString(), texto, ...contexto });
  await bd.escribir('estado', lista, 'notasPrueba');
  return lista.length;
}

export async function borrarNotas() {
  await bd.escribir('estado', [], 'notasPrueba');
}

/** Texto listo para copiar y pegar en la conversación con Claude. */
export function notasComoTexto(lista, version) {
  const lineas = [`Notas del modo prueba de Estrellitas (versión ${version || '?'}):`, ''];
  lista.forEach((n, i) => {
    lineas.push(`${i + 1}. ${n.texto}`);
    const contexto = [
      n.pantalla && `pantalla: ${n.pantalla}`,
      n.pregunta && `pregunta: «${n.pregunta}»`,
      n.tamano && `tamaño: ${n.tamano}`,
      n.fecha && `fecha: ${n.fecha.slice(0, 16).replace('T', ' ')}`,
    ].filter(Boolean).join(' · ');
    if (contexto) lineas.push(`   (${contexto})`);
  });
  return lineas.join('\n');
}

// --- Herramientas
/** Adelanta el reloj del repaso: todo lo guardado pasa a ser de un día antes. */
export async function adelantarDia() {
  const DIA = 864e5;
  const atras = (iso) => (iso ? new Date(Date.parse(iso) - DIA).toISOString() : iso);
  for (const r of await bd.todos('progreso')) {
    r.fecha = atras(r.fecha);
    r.proximo = atras(r.proximo);
    await bd.escribir('progreso', r);
  }
  await bd.escribir('estado', null, 'tiempo'); // nuevo día: el tiempo de juego empieza de cero
}

/** Borra la base de datos de prueba entera (los datos reales no se tocan). */
export async function borrarDatosPrueba() {
  if (!enPrueba()) return;
  await bd.cerrar();
  await new Promise((resolver) => {
    const p = indexedDB.deleteDatabase(bd.NOMBRE_BD_PRUEBA);
    p.onsuccess = p.onerror = p.onblocked = () => resolver();
  });
}
