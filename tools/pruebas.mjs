// Pruebas rápidas de la lógica (sin navegador).   node tools/pruebas.mjs
import assert from 'node:assert/strict';
import { registroNuevo, actualizar, dominado, elegir } from '../core/repaso.js';
import { idAudio, rellenar } from '../core/frases.js';
import { modoValido, visualDe } from '../games/elegir.js';
import { huecos, claveEjemplo, urlImagen } from '../core/imagenes.js';
import { siguienteNivel } from '../core/dificultad.js';
import contar, { fraseContar } from '../games/contar.js';
import memoria from '../games/memoria.js';
import { planAsignatura } from '../core/planificador.js';
import { segundosRestantes, hoy } from '../core/tiempo.js';
import { leerJSON } from './comun.mjs';

const DIA = 864e5;
const t0 = Date.parse('2026-01-01T10:00:00Z');
let ok = 0;
const prueba = async (nombre, fn) => { await fn(); ok++; console.log("✔", nombre); };

await prueba('acertar varias veces el mismo día no domina un ítem', () => {
  const r = registroNuevo('vocales', 'a');
  for (let i = 0; i < 5; i++) actualizar(r, true, t0 + i * 1000);
  assert.equal(r.caja, 1);
  assert.equal(dominado(r), false);
  assert.equal(r.aciertos, 5);
});

await prueba('acertar en días distintos sube de caja hasta dominarlo', () => {
  const r = registroNuevo('vocales', 'a');
  actualizar(r, true, t0);
  actualizar(r, true, t0 + 1 * DIA);
  actualizar(r, true, t0 + 3 * DIA);
  assert.equal(r.caja, 3);
  assert.ok(dominado(r));
});

await prueba('un fallo devuelve el ítem a la caja 0 y toca repasarlo ya', () => {
  const r = registroNuevo('vocales', 'a');
  actualizar(r, true, t0);
  actualizar(r, false, t0 + 2 * DIA);
  assert.equal(r.caja, 0);
  assert.equal(r.fallos, 1);
  assert.ok(Date.parse(r.proximo) <= t0 + 2 * DIA);
});

await prueba('el repaso siempre incluye lo que se acaba de fallar', () => {
  const fallado = registroNuevo('v', 'a');
  actualizar(fallado, false, t0);
  const candidatos = ['a', 'e', 'i', 'o', 'u', 'm'].map((item) => ({ asignatura: 'v', item, reg: item === 'a' ? fallado : undefined }));
  for (let i = 0; i < 200; i++) assert.ok(elegir(candidatos, 3, { ahora: t0 }).some((c) => c.item === 'a'));
});

await prueba('si hay menos ítems que preguntas, se repiten sin ir seguidos', () => {
  const candidatos = ['a', 'e'].map((item) => ({ asignatura: 'v', item }));
  const plan = elegir(candidatos, 5, { ahora: t0 });
  assert.equal(plan.length, 5);
  for (let i = 1; i < plan.length; i++) assert.notEqual(plan[i].item, plan[i - 1].item);
});

await prueba('los nombres de audio quitan tildes y signos', () => {
  assert.equal(idAudio('¿Dónde está la a?'), 'donde-esta-la-a');
  assert.equal(idAudio('¡Uy, casi! Prueba otra vez.'), 'uy-casi-prueba-otra-vez');
  assert.equal(idAudio('¿De qué color es el plátano?'), 'de-que-color-es-el-platano');
});

await prueba('las plantillas se rellenan con campos del ítem y del ejemplo', () => {
  assert.equal(rellenar('¿Con qué letra empieza {ejemplo.palabra}?', { ejemplo: { palabra: 'oso' } }), '¿Con qué letra empieza oso?');
});

await prueba('un modo solo vale para ítems con los campos que usa', async () => {
  const a = await leerJSON('content/infantil-4/formas-colores.json');
  const [color, , forma] = a.elegir.modos;
  const rojo = a.items.find((i) => i.id === 'rojo');
  const circulo = a.items.find((i) => i.id === 'circulo');
  assert.ok(modoValido(color, rojo));
  assert.ok(!modoValido(color, circulo));
  assert.ok(modoValido(forma, circulo));
});

await prueba('cada emoji del contenido es un hueco para un dibujo propio, con clave estable', async () => {
  const a = await leerJSON('content/infantil-4/vocales.json');
  const h = huecos(a);
  const total = a.items.reduce((n, it) => n + (it.ejemplos || []).length, 0);
  assert.equal(h.length, total);
  assert.ok(h.some((x) => x.clave === 'vocales/a/abeja' && x.emoji === '🐝'));
  assert.equal(claveEjemplo('vocales', 'a', { emoji: '🌳', palabra: 'árbol' }), 'vocales/a/arbol');
  assert.equal(new Set(h.map((x) => x.clave)).size, h.length, 'claves repetidas');
});

await prueba('sin dibujo propio se usa el emoji de la app', async () => {
  const a = await leerJSON('content/infantil-4/vocales.json');
  const item = a.items[0];
  assert.equal(urlImagen('vocales/a/abeja'), null);
  assert.deepEqual(visualDe('ejemplo.emoji', item, item.ejemplos[0], { asignatura: 'vocales' }), { tipo: 'emoji', valor: '🐝' });
});

await prueba('dificultad: sube si acierta casi todo, baja si le cuesta, sin salirse de 2–4', () => {
  const r = (aciertos, total) => Array.from({ length: total }, (_, i) => ({ acierto: i < aciertos }));
  assert.equal(siguienteNivel(3, r(5, 5)), 4);
  assert.equal(siguienteNivel(4, r(5, 5)), 4);
  assert.equal(siguienteNivel(3, r(1, 5)), 2);
  assert.equal(siguienteNivel(2, r(0, 5)), 2);
  assert.equal(siguienteNivel(3, r(3, 5)), 3);
  assert.equal(siguienteNivel(3, r(2, 2)), 3, 'con menos de 3 preguntas no cambia');
});

await prueba('tiempo: el límite diario y los minutos extra', () => {
  assert.equal(segundosRestantes({ segundos: 0 }, 0), Infinity);
  assert.equal(segundosRestantes({ segundos: 600 }, 15), 300);
  assert.equal(segundosRestantes({ segundos: 900 }, 15), 0);
  assert.equal(segundosRestantes({ segundos: 900, extraMinutos: 10 }, 15), 600);
  assert.equal(hoy(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

await prueba('la ñ no choca con la n en los nombres de audio', () => {
  assert.notEqual(idAudio('¿Dónde está la eñe?'), idAudio('¿Dónde está la ene?'));
});

await prueba('las ayudas explican con frases rellenadas y cuentan en voz alta', async () => {
  const n = await leerJSON('content/infantil-4/numeros.json');
  const juego = (await import('../games/elegir.js')).default;
  const frases = juego.frases(n);
  assert.ok(frases.includes('Hay tres. ¡Vamos a contarlos!'));
  assert.ok(frases.includes('uno') && frases.includes('diez'));
  assert.ok(n.items.some((i) => i.id === '20' && i.cantidad === 20));
});

await prueba('contar: frases con singular/plural y solo ítems con cantidad', async () => {
  const n = await leerJSON('content/infantil-4/numeros.json');
  const fresa = n.contar.objetos[0];
  const item = (id) => n.items.find((i) => i.id === id);
  assert.equal(fraseContar(item('1'), fresa), 'Pon una fresa en la cesta.');
  assert.equal(fraseContar(item('4'), fresa), 'Pon cuatro fresas en la cesta.');
  assert.equal(fraseContar(item('20'), fresa), 'Pon veinte fresas en la cesta.');
  assert.ok(contar.admite(n));
  assert.equal(contar.itemsValidos(n).length, 20);
  const letras = await leerJSON('content/infantil-4/letras.json');
  assert.ok(!contar.admite(letras), 'las letras no se cuentan');
});

await prueba('memoria: parejas válidas, sin repetidos y con máximo', async () => {
  const letras = await leerJSON('content/infantil-4/letras.json');
  assert.ok(memoria.admite(letras));
  const validos = memoria.itemsValidos(letras);
  assert.ok(validos.length > 10 && !validos.some((i) => i.id === 'enye'), 'la Ñ no tiene dibujo: no es válida');
  assert.ok(memoria.admiteItems(letras, validos.slice(0, 4)));
  assert.ok(!memoria.admiteItems(letras, [validos[0], validos[0]]), 'sin ítems repetidos');
  assert.ok(!memoria.admiteItems(letras, validos.slice(0, 1)), 'hacen falta al menos 2 parejas');
  const plan = planAsignatura(letras, new Map(), 8, { solo: new Set(validos.map((i) => i.id)), unicos: true });
  assert.equal(new Set(plan.map((p) => p.item.id)).size, plan.length, 'plan con ítems repetidos');
  const pocos = planAsignatura(letras, new Map(), 8, { solo: new Set(['m', 'p', 's']), unicos: true });
  assert.equal(pocos.length, 3, 'n no pasa del número de ítems válidos');
});

await prueba('el catálogo del avatar tiene de todo gratis para crear su personaje', async () => {
  const { CATALOGO } = await import('../core/avatar.js');
  for (const capa of ['piel', 'peloEstilo', 'peloColor', 'ropa']) {
    assert.ok(CATALOGO[capa].opciones.filter((o) => !o.precio).length >= 3, `pocas opciones gratis en ${capa}`);
  }
  const ids = Object.values(CATALOGO).flatMap((c) => c.opciones.map((o) => o.id));
  assert.equal(new Set(ids).size, ids.length, 'ids de avatar repetidos');
});

console.log(`\n${ok} pruebas correctas.`);
