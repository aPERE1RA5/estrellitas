// Pruebas rápidas de la lógica (sin navegador).   node tools/pruebas.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { registroNuevo, actualizar, dominado, elegir } from '../core/repaso.js';
import { idAudio, rellenar, comprimirLista, leerLista } from '../core/frases.js';
import { modoValido, visualDe } from '../games/elegir.js';
import { huecos, claveEjemplo, urlImagen, normalizar, dibujosDelContenido, dibujoPorNombre, claveDibujo, DIBUJOS_EXTRA } from '../core/imagenes.js';
import { abreOtras, fusionarRegistro, esVictoria, aplicarSesion, migrar, opcionesDeNivel, completada, VICTORIAS_PARA_SUBIR, registroDeJuego, resumenDeJuegos, claveNivel } from '../core/dificultad.js';
import contar, { fraseContar } from '../games/contar.js';
import trazar from '../games/trazar.js';
import laberinto, { generarLaberinto, azarConSemilla, caminoEntre, vecinosAbiertos, mejorLaberinto, decisiones } from '../games/laberinto.js';
import unirPuntos from '../games/unir-puntos.js';
import clasificar, { trocear } from '../games/clasificar.js';
import palabras from '../games/palabras.js';
import globos from '../games/globos.js';
import { remuestrear, longitud, seguir, puntoCercano } from '../core/geometria.js';
import { ABECEDARIO, nombreDeLetra, nombreNumero } from '../core/numeros.js';
import { laberintoJusto, colocarObjetos } from '../ui/mesa/carrera.js';
import { claveEmoji, emojisDe } from '../core/emoji.js';
import memoria, { cartasImagenes, cartasDe, PAREJAS_POR_NIVEL, modosDe } from '../games/memoria.js';
import { calcularPremios, elegirPegatinas, elegirPersonaje, premioPersonaje, personajesGanados, TODAS, PAGINAS, MAX_POR_SESION } from '../core/coleccion.js';
import { lugarSugerido, posicionesMapa } from '../ui/inicio.js';
import colorear from '../games/colorear.js';
import construir from '../games/construir.js';
import serie, { serieDe, letrasDe } from '../games/serie.js';
import sombras from '../games/sombras.js';
import ruta, { rutaMasCorta, ejecutar } from '../games/ruta.js';
import calcular, { fraseCalculo, resultado } from '../games/calcular.js';
import silabas from '../games/silabas.js';
import fabrica, { VOCALES } from '../games/fabrica.js';
import lugar from '../games/lugar.js';
import ordenar from '../games/ordenar.js';
import intruso from '../games/intruso.js';
import { LAMINAS, partesConNombreUnico } from '../ui/laminas.js';
import { svgDeTema, hayFondo } from '../ui/fondos.js';
import { temaPara, pascua, esCarnaval, TEMAS, IDS_TEMAS } from '../core/temporadas.js';
import { SPRITES, sprite } from '../ui/sprites.js';
import { APARIENCIA, patronDelTema, SITIOS_DECORADO } from '../ui/temas.js';
import { huecosDeTema } from '../ui/imagenes-tema.js';
import { bordes, engordar, rellenar as inundar, contar as contarMarcas } from '../core/relleno.js';
import { claveTema } from '../core/imagenes.js';
import { planAsignatura, planRepaso, planDeJuego } from '../core/planificador.js';
import { segundosRestantes, hoy, pantallaLibre, limitada } from '../core/tiempo.js';
import { leerJSON, cargarContenido } from './comun.mjs';
import { cargarJuegos } from '../games/indice.js';

await cargarJuegos();
import * as mesa from '../core/mesa.js';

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

await prueba('tiempo: el límite diario y los minutos extra', () => {
  assert.equal(segundosRestantes({ segundos: 0 }, 0), Infinity);
  assert.equal(segundosRestantes({ segundos: 600 }, 15), 300);
  assert.equal(segundosRestantes({ segundos: 900 }, 15), 0);
  assert.equal(segundosRestantes({ segundos: 900, extraMinutos: 10 }, 15), 600);
  assert.equal(hoy(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

await prueba('Jugamos en familia y el taller gastan tiempo o no según lo que elija la familia', () => {
  const en = (...c) => ({ contains: (x) => c.includes(x) });
  const libre = { limiteFamilia: false, limiteTaller: false }, con = { limiteFamilia: true, limiteTaller: true };
  for (const c of ['en-familia', 'reino', 'cuento', 'cuento-inicio', 'cuento-juego', 'cuentos-libreria', 'taller', 'pintar', 'colorear-libre', 'construir-libre', 'colorear-personaje']) {
    assert.equal(pantallaLibre(en('pantalla', c), {}, libre), true, c);
    assert.equal(pantallaLibre(en('pantalla', c), {}, con), false, c);
  }
  assert.equal(pantallaLibre(en('pantalla', 'sesion'), { adulto: true }, libre), false, 'aprender cuenta siempre');
  assert.equal(pantallaLibre(en('cuento'), { adulto: true }, con), true, 'abierto por un adulto desde Familia');
  assert.equal(pantallaLibre(en('pintar'), { adulto: true }, con), false);
  assert.equal(limitada('taller', {}), true);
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
  assert.ok(validos.length > 10 && validos.some((i) => i.id === 'enye'), 'la Ñ ya vale: las parejas son la misma letra, sin dibujo');
  assert.ok(memoria.admiteItems(letras, validos.slice(0, 4)));
  assert.ok(!memoria.admiteItems(letras, [validos[0], validos[0]]), 'sin ítems repetidos');
  assert.ok(!memoria.admiteItems(letras, validos.slice(0, 1)), 'hacen falta al menos 2 parejas');
  const plan = planAsignatura(letras, new Map(), 8, { solo: new Set(validos.map((i) => i.id)), unicos: true });
  assert.equal(new Set(plan.map((p) => p.item.id)).size, plan.length, 'plan con ítems repetidos');
  const pocos = planAsignatura(letras, new Map(), 8, { solo: new Set(['m', 'p', 's']), unicos: true });
  assert.equal(pocos.length, 3, 'n no pasa del número de ítems válidos');
});

await prueba('el catálogo del avatar: looks, mascotas y compañeros con ids y archivos únicos y precios altos', async () => {
  const { CATALOGO, CAPAS, AVATAR_INICIAL, avatarValido, opcionDe, imagenesDelAvatar } = await import('../core/avatar.js');
  assert.deepEqual(CAPAS, ['look', 'mascota', 'compania']);
  const ids = Object.values(CATALOGO).flatMap((c) => c.opciones.map((o) => o.id));
  assert.equal(new Set(ids).size, ids.length, 'ids de avatar repetidos');
  for (const capa of CAPAS) {
    const gratis = CATALOGO[capa].opciones.filter((o) => !o.precio);
    assert.equal(gratis.length, 1, `en ${capa} solo lo de inicio es gratis`);
    assert.equal(gratis[0].id, AVATAR_INICIAL[capa]);
  }
  assert.ok(CATALOGO.look.opciones.length >= 13 && CATALOGO.mascota.opciones.length >= 7 && CATALOGO.compania.opciones.length >= 7);
  const baratos = Object.values(CATALOGO).flatMap((c) => c.opciones).filter((o) => o.precio);
  assert.ok(Math.min(...baratos.map((o) => o.precio)) >= 60, 'lo más barato de la tienda debería costar al menos 60 estrellas');
  // Un guardado antiguo (otras capas, ids que ya no existen) se convierte en uno válido.
  assert.deepEqual(avatarValido({ piel: 'piel-3', ropa: 'ropa-roja', mascota: 'masc-gato', look: 'look-inexistente' }),
    { look: 'look-base', mascota: 'masc-gato', compania: 'compa-ninguno' });
  assert.equal(opcionDe('look', 'nada').id, 'look-base');
  // Nombres de archivo: únicos y reconocidos por «Añadir varias» (con alias para el look de siempre).
  const { POSES_YO, poseDeArchivo } = await import('../core/imagenes.js');
  const nombres = POSES_YO.map((p) => p.id);
  assert.equal(new Set(nombres).size, nombres.length, 'nombres de imagen repetidos');
  assert.equal(imagenesDelAvatar().length, 12 * 2 + 6 + 6, 'cada look lleva pie y celebra; cada mascota y compañero, una');
  for (const [archivo, id] of [['Pie.PNG', 'pie'], ['celebra.png', 'look-base-celebra'], ['look-hada-celebra.png', 'look-hada-celebra'],
    ['Mascota-Gato.jpg', 'mascota-gato'], ['comp-nube.png', 'comp-nube'], ['saluda.png', 'saluda'], ['duerme.png', 'duerme']]) {
    assert.equal(poseDeArchivo(archivo), id, archivo);
  }
  assert.equal(poseDeArchivo('gato.png'), null);
  // Carga bajo demanda: lo que hace falta para dibujar un avatar.
  const { imagenesDeOpcion, imagenesDelAvatarPuesto } = await import('../core/avatar.js');
  const base = imagenesDelAvatarPuesto(AVATAR_INICIAL);
  assert.ok(['pie', 'look-base-celebra', 'saluda', 'duerme'].every((id) => base.includes(id)), 'el look de siempre carga todas sus poses');
  assert.deepEqual(imagenesDeOpcion('look', 'look-hada'), ['look-hada-pie', 'look-hada-celebra']);
  assert.deepEqual(imagenesDeOpcion('mascota', 'masc-gato'), ['mascota-gato']);
  assert.deepEqual(imagenesDeOpcion('compania', 'compa-ninguno'), []);
  const puesto = imagenesDelAvatarPuesto({ look: 'look-hada', mascota: 'masc-gato', compania: 'compa-nube' });
  assert.ok(puesto.includes('look-hada-pie') && puesto.includes('mascota-gato') && puesto.includes('comp-nube') && puesto.includes('duerme'));
  assert.ok(!puesto.includes('look-sirena-pie'), 'solo lo puesto');
  const { IDS_TEMAS } = await import('../core/temporadas.js');
  assert.ok(IDS_TEMAS.every((t) => poseDeArchivo(`tema-${t}.png`) === `tema-${t}`), 'cada tema de temporada tiene su hueco de «ella de temporada»');
  assert.equal(poseDeArchivo('isla-vocales.webp'), 'isla-vocales');
  assert.equal(poseDeArchivo('fondo-nociones-espaciales.webp'), 'fondo-nociones-espaciales');
  assert.equal(poseDeArchivo('peg-unicornio.webp'), 'peg-unicornio');
  assert.equal(poseDeArchivo('trofeo-copa.webp'), 'trofeo-copa');
  assert.equal(poseDeArchivo('regalo-cerrado.webp'), 'regalo-cerrado');
  assert.equal(poseDeArchivo('adivina-p12.webp'), 'adivina-p12');
  assert.equal(poseDeArchivo('juego-unir-puntos.webp'), 'juego-unir-puntos');
  const { huecoTemaDeArchivo } = await import('../core/imagenes.js');
  assert.deepEqual(huecoTemaDeArchivo('deco-navidad-1.webp'), { tema: 'navidad', hueco: 'deco-0' });
  assert.deepEqual(huecoTemaDeArchivo('deco-verano-6.png'), { tema: 'verano', hueco: 'deco-5' });
  assert.deepEqual(huecoTemaDeArchivo('deco-otono-cae.webp'), { tema: 'otono', hueco: 'ambiente' });
  assert.equal(huecoTemaDeArchivo('deco-navidad-7.png'), null);
  assert.equal(huecoTemaDeArchivo('deco-marte-1.png'), null);
  assert.ok(['estrella-idle', 'estrella-celebra', ...IDS_TEMAS.map((t) => `estrella-${t}`)].every((id) => poseDeArchivo(`${id}.webp`) === id), 'Estrellita: sus estados y sus temas tienen hueco');
  assert.ok(POSES_YO.every((p) => nombres.includes(p.id)) && base.every((id) => nombres.includes(id)), 'todo id de imagen tiene hueco en Mis imágenes');
});

await prueba('geometría: remuestrear y seguir un trazo sin saltar a otra parte', () => {
  const recta = remuestrear([[0, 0], [10, 0]], 1);
  assert.equal(recta.length, 11);
  assert.ok(Math.abs(longitud(recta) - 10) < 1e-9);
  // Una «U»: sus dos brazos pasan muy cerca, pero no se puede saltar de uno a otro.
  const u = remuestrear([[10, 10], [10, 90], [20, 90], [20, 10]], 1);
  let i = 0;
  const arriba = seguir(u, i, [10, 12], 6);
  assert.ok(arriba.dentro && arriba.indice > 0);
  const salto = seguir(u, 0, [20, 12], 6); // el otro brazo, cerca en el espacio pero lejos en el trazo
  assert.ok(!salto.dentro, 'no debe saltar al otro brazo');
  assert.equal(seguir(u, 5, [90, 90], 6).dentro, false, 'fuera del camino');
  assert.equal(seguir(u, 20, [10, 5], 6).indice, 20, 'nunca retrocede');
  assert.equal(puntoCercano([[0, 0], [50, 50]], [48, 49], 8), 1);
  assert.equal(puntoCercano([[0, 0], [50, 50]], [30, 30], 8), -1);
});

await prueba('laberinto: perfecto (un solo camino), con solución y repetible con semilla', () => {
  for (const [c, f] of [[4, 3], [6, 5], [9, 7]]) {
    const lab = generarLaberinto(c, f, azarConSemilla(c * 100 + f));
    assert.equal(lab.pasos.size, c * f - 1, 'un laberinto perfecto tiene casillas-1 pasillos');
    const camino = caminoEntre(lab, 0, c * f - 1);
    assert.ok(camino && camino[0] === 0 && camino.at(-1) === c * f - 1, 'debe haber camino a la meta');
    for (let k = 1; k < camino.length; k++) assert.ok(vecinosAbiertos(lab, camino[k - 1]).includes(camino[k]), 'el camino atraviesa una pared');
    for (let celda = 0; celda < c * f; celda++) assert.ok(caminoEntre(lab, 0, celda), `casilla ${celda} sin alcanzar`);
  }
  const a = generarLaberinto(6, 5, azarConSemilla(7));
  const b = generarLaberinto(6, 5, azarConSemilla(7));
  assert.deepEqual([...a.pasos].sort(), [...b.pasos].sort(), 'la misma semilla debe dar el mismo laberinto');
  const largo = mejorLaberinto(9, 7, azarConSemilla(3));
  assert.ok(largo.solucion.length >= 25, `laberinto 9×7 demasiado fácil: solución de ${largo.solucion.length} casillas`);
  // Con ramas (niveles altos) sigue siendo perfecto y tiene cruces donde equivocarse en el camino bueno.
  const ramoso = mejorLaberinto(10, 8, azarConSemilla(5), 24, 0.35);
  assert.equal(ramoso.pasos.size, 10 * 8 - 1);
  assert.ok(decisiones(ramoso, ramoso.solucion) >= 6, `pocos cruces en el camino: ${decisiones(ramoso, ramoso.solucion)}`);
});

await prueba('clasificar: reparto de cajas en rondas de 2 o 3, sin rondas de una caja', () => {
  const casos = { '5,3': [3, 2], '5,2': [2, 3], '4,3': [2, 2], '7,3': [3, 2, 2], '2,3': [2], '3,2': [3], '6,3': [3, 3] };
  for (const [clave, esperado] of Object.entries(casos)) {
    const [n, k] = clave.split(',').map(Number);
    const tam = trocear(n, k);
    assert.deepEqual(tam, esperado, `trocear(${n}, ${k})`);
    assert.equal(tam.reduce((s, x) => s + x, 0), n);
    assert.ok(tam.every((x) => x >= 2));
  }
});

await prueba('contenido de trazos y palabras: bien formado y sin choques', async () => {
  const t = await leerJSON('content/infantil-4/trazos.json');
  const ids = t.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length, 'ids repetidos en trazos');
  for (const it of t.items.filter((i) => i.trazos)) {
    for (const tr of it.trazos) assert.ok(tr.length >= 2 && tr.every(([x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 100), it.id);
  }
  for (const it of t.items.filter((i) => i.puntos)) {
    const p = it.puntos;
    const min = Math.min(...p.flatMap((a, i) => p.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))));
    assert.ok(min >= 9, `${it.id}: puntos demasiado juntos (${min.toFixed(1)})`);
  }
  assert.ok(trazar.admite(t) && laberinto.admite(t) && unirPuntos.admite(t));
  const pal = await leerJSON('content/infantil-4/palabras.json');
  assert.ok(palabras.admite(pal));
  const letras = new Set(ABECEDARIO.map((l) => l.letra));
  for (const it of pal.items) {
    assert.ok([...it.texto].every((c) => letras.has(c)), `${it.id}: letra fuera del abecedario`);
    assert.equal(it.texto.toLowerCase(), it.id);
  }
  // El nivel de dificultad filtra por longitud: nunca se queda sin palabras.
  for (const nivel of [2, 3, 4]) assert.ok(palabras.itemsValidos(pal, { opciones: nivel }).length >= 5, `nivel ${nivel}`);
  assert.ok(palabras.itemsValidos(pal, { opciones: 2 }).every((i) => i.texto.length <= 3));
  assert.equal(nombreDeLetra('Ñ'), 'eñe');
});

await prueba('globos y clasificar: admitidos donde toca y con frases bien rellenadas', async () => {
  for (const f of ['vocales', 'letras', 'numeros', 'formas-colores']) {
    const a = await leerJSON(`content/infantil-4/${f}.json`);
    assert.ok(globos.admite(a), `globos en ${f}`);
    assert.ok(!globos.frases(a).some((x) => x.includes('{')), `frase sin rellenar en globos de ${f}`);
  }
  const num = await leerJSON('content/infantil-4/numeros.json');
  assert.ok(globos.frases(num).includes('¡Revienta los globos del cinco!'));
  assert.ok(!clasificar.admite(num), 'los números no se clasifican en cajas');
  for (const f of ['vocales', 'letras', 'formas-colores']) assert.ok(clasificar.admite(await leerJSON(`content/infantil-4/${f}.json`)), f);
});

await prueba('emojis: se reconocen, se nombran por sus códigos y existe la ilustración de cada uno', async () => {
  assert.equal(claveEmoji('🐻'), '1f43b');
  assert.equal(claveEmoji('☀️'), '2600', 'sin el selector de variación');
  assert.equal(claveEmoji('1️⃣'), '31-20e3');
  assert.deepEqual(emojisDe('hola 🐻 y ☀️, 1️⃣ ✓ ©'), ['🐻', '☀️', '1️⃣']);
  const indice = await leerJSON('imagenes/emoji/indice.json');
  assert.ok(indice.claves.length > 100);
  for (const e of ['👸', '🏰', '🍓', '⭐', '🐰', '🦄', '🧚']) assert.ok(indice.claves.includes(claveEmoji(e)), `falta la ilustración de ${e}`);
  assert.ok(indice.creditos.every((c) => c.nombre && c.autor && c.licencia), 'faltan créditos de las ilustraciones');
});

await prueba('fotos por su nombre: «La Fresa.jpg» o «platano.png» encuentran su dibujo', async () => {
  assert.equal(normalizar('La Fresa.JPG'), 'fresa');
  assert.equal(normalizar('el plátano.png'), 'platano');
  assert.equal(normalizar('Oso Panda.webp'), 'oso-panda');
  const asigs = [{ id: 'x', items: [{ id: 'r', decir: 'rojo', ejemplos: [{ emoji: '🍓', palabra: 'la fresa' }] },
    { id: 'a', decir: 'amarillo', ejemplos: [{ emoji: '🍌', palabra: 'el plátano' }] }] },
  { id: 'en', idioma: 'en-GB', items: [{ id: 'cat', decir: 'cat', emoji: '🐱' }] }];
  const d = dibujosDelContenido(asigs);
  assert.equal(dibujoPorNombre(d, 'Fresa.jpg')?.emoji, '🍓');
  assert.equal(dibujoPorNombre(d, 'PLATANO.png')?.emoji, '🍌');
  // Dos dibujos con la misma palabra («tarta»): el segundo se sube como «tarta-cumple».
  const tartas = dibujosDelContenido([{ id: 't', items: [{ id: 'a', decir: 'tarta', emoji: '🍰' }, { id: 'b', decir: 'tarta', emoji: '🎂' }] }]);
  assert.equal(dibujoPorNombre(tartas, 'tarta.webp')?.emoji, '🍰');
  assert.equal(dibujoPorNombre(tartas, 'tarta-cumple.webp')?.emoji, '🎂');
  assert.equal(dibujoPorNombre(d, 'cat.jpg'), null, 'los nombres en inglés no cuentan');
  assert.equal(dibujoPorNombre(d, 'vacaciones.jpg'), null);
  assert.equal(claveDibujo('🍓'), 'dibujo/1f353');
});

await prueba('colección: pegatinas por dominar temas y por practicar, sin pasarse ni repetir', () => {
  let { estado, nuevas } = calcularPremios({}, { dominados: 7 });
  assert.equal(nuevas, 2, 'bienvenida al álbum: 2 (lo dominado antes no se da de golpe)');
  assert.equal(estado.dominadosPremiados, 7);
  ({ estado, nuevas } = calcularPremios(estado, { dominados: 7 }));
  assert.equal(nuevas, 0, 'sin dominar nada nuevo y sin llegar a 3 sesiones: nada');
  ({ estado, nuevas } = calcularPremios(estado, { dominados: 7 }));
  assert.equal(nuevas, 1, 'tercera sesión terminada: una por practicar');
  ({ estado, nuevas } = calcularPremios(estado, { dominados: 12 }));
  assert.equal(nuevas, MAX_POR_SESION, 'como mucho 2 por sesión…');
  assert.equal(estado.pendientes, 3, '…y el resto espera a la siguiente');
  const ids = new Set(TODAS.map((x) => x.id));
  assert.equal(ids.size, TODAS.length, 'ids de pegatinas repetidos');
  const elegidas = elegirPegatinas([], 8, azarConSemilla(3));
  assert.equal(new Set(elegidas.map((x) => x.id)).size, 8);
  assert.equal(new Set(elegidas.map((x) => x.pagina)).size, PAGINAS.length, 'se reparten entre todas las páginas');
  assert.equal(elegirPegatinas(TODAS.map((x) => x.id), 3).length, 0, 'con el álbum lleno no hay más');
  const casiLleno = calcularPremios({ pegatinas: TODAS.slice(1).map((x) => x.id), dominadosPremiados: 0 }, { dominados: 9 });
  assert.equal(casiLleno.nuevas, 1);
  assert.equal(casiLleno.estado.pendientes, 0);
});

await prueba('colección: los personajes (favoritos) se ganan uno a uno y no se repiten', () => {
  const favs = ['favoritos/a', 'favoritos/b', 'favoritos/c'];
  let estado = { personajes: [] };
  const ganados = [];
  for (let i = 0; i < 3; i++) {
    const k = elegirPersonaje(estado, favs, () => 0);
    assert.ok(k && !ganados.includes(k), 'no repetir');
    ganados.push(k);
    estado = { personajes: [...estado.personajes, k] };
  }
  assert.equal(elegirPersonaje(estado, favs), null, 'ya están todos');
  assert.deepEqual(personajesGanados({ personajes: ['favoritos/a', 'favoritos/borrado'] }, favs), ['favoritos/a'], 'un favorito borrado no cuenta');
  assert.equal(elegirPersonaje({}, []), null, 'sin favoritos no hay personajes');
});

await prueba('colección: cada sesión terminada da un personaje, y el que se enseña siempre es suyo', () => {
  const favs = ['favoritos/a', 'favoritos/b', 'favoritos/c'];
  let estado = { personajes: [] };
  for (let i = 1; i <= 3; i++) {
    const p = premioPersonaje(estado, favs);
    estado = p.estado;
    assert.equal(p.nuevo, true, 'mientras falten, cada sesión da uno nuevo');
    assert.equal(estado.personajes.length, i);
    assert.ok(estado.personajes.includes(p.clave), 'el que sale en el final tiene que estar guardado');
  }
  const despues = premioPersonaje(estado, favs);
  assert.equal(despues.nuevo, false, 'con todos ganados, sale uno de los suyos');
  assert.ok(estado.personajes.includes(despues.clave));
  assert.deepEqual(despues.estado.personajes, estado.personajes);
  assert.equal(premioPersonaje({ personajes: ['favoritos/borrado'] }, []).clave, null, 'sin imágenes no sale nadie');
  assert.equal(premioPersonaje({}, ['favoritos/a']).clave, 'favoritos/a', 'vale con el registro de versiones antiguas');
});

await prueba('mesa: la frase del final nunca dice «empate» si hay una sola corona', () => {
  const j = (ficha, maquina = false) => ({ ficha, maquina });
  const jugadores = [j({ tipo: 'avatar', nombre: '' }), j({ tipo: 'imagen', nombre: '' }), j({ tipo: 'emoji', nombre: 'el panda' }), j({ tipo: 'imagen', nombre: '' }, true)];
  const de = (ganadores, equipo) => mesa.fraseFinal({ jugadores, ganadores, equipo });
  assert.equal(de([0]), 'mesaGanasTu');
  assert.equal(de([1]), 'mesaGanaCorona', 'ficha sin nombre: ha ganado, no es empate');
  assert.equal(de([2]), 'mesaGana');
  assert.equal(de([3]), 'mesaGanaTablet');
  assert.equal(de([]), 'mesaEmpate');
  assert.equal(de([0, 1]), 'mesaEmpate');
  assert.equal(de([], true), 'mesaEquipo');
});

await prueba('mapa: sugiere el primer sitio sin visitar o el que menos domina, y coloca todo dentro', () => {
  assert.equal(lugarSugerido([{ vistos: 3, porcentaje: 50 }, { vistos: 0, porcentaje: 0 }, { vistos: 0, porcentaje: 0 }]), 1);
  assert.equal(lugarSugerido([{ vistos: 3, porcentaje: 50 }, { vistos: 2, porcentaje: 10 }, { vistos: 4, porcentaje: 80 }]), 1);
  assert.equal(lugarSugerido([]), -1);
  for (const horizontal of [true, false]) {
    for (const n of [1, 2, 5, 8, 12]) {
      const pos = posicionesMapa(n, horizontal);
      assert.equal(pos.length, n);
      assert.ok(pos.every(([x, y]) => x >= 5 && x <= 95 && y >= 5 && y <= 95));
      assert.equal(new Set(pos.map((p) => p.join())).size, n, 'dos lugares en el mismo sitio');
    }
  }
});

await prueba('memoria de Formas y colores y Números: solo parejas de colores, nunca de imágenes sueltas', async () => {
  for (const f of ['formas-colores', 'numeros']) {
    const modos = modosDe(await leerJSON(`content/infantil-4/${f}.json`));
    assert.ok(modos.length >= 1 && modos.every((m) => m.id !== 'imagenes'), `${f}: sin modo «Imágenes»`);
  }
});

await prueba('colorear y construir: láminas válidas, ítems y frases', async () => {
  const formas = await leerJSON('content/infantil-4/formas-colores.json');
  const numeros = await leerJSON('content/infantil-4/numeros.json');
  assert.ok(colorear.admite(formas));
  assert.ok(colorear.itemsValidos(formas).every((it) => it.color));
  assert.ok(colorear.frases(formas).includes('Pinta la puerta de color rojo.'));
  assert.ok(LAMINAS.every((l) => partesConNombreUnico(l).length >= 3), 'cada lámina necesita 3 partes con nombre único');
  assert.equal(new Set(LAMINAS.map((l) => l.id)).size, LAMINAS.length);
  assert.ok(construir.admite(numeros) && construir.admite(formas));
  assert.ok(construir.itemsValidos(numeros).every((it) => it.cantidad <= 10));
  assert.ok(construir.frases(numeros).includes('Construye una torre de cinco bloques.'));
  assert.ok(!construir.admite({ items: formas.items }), 'sin "construir.modo" no se juega');
});

await prueba('lógica: series bien formadas, sombras válidas y rutas con solución', async () => {
  const lg = await leerJSON('content/infantil-4/logica.json');
  assert.ok(serie.admite(lg) && sombras.admite(lg) && ruta.admite(lg));
  // Series: dos vueltas completas más una letra, y el hueco se deduce del patrón.
  assert.deepEqual(serieDe('AB'), ['A', 'B', 'A', 'B', 'A']);
  assert.equal(serieDe('AAB').join(''), 'AABAABA');
  assert.deepEqual(letrasDe('ABAC'), ['A', 'B', 'C']);
  for (const it of serie.itemsValidos(lg)) {
    const sec = serieDe(it.serie.patron);
    assert.ok(sec.length >= it.serie.patron.length * 2, `${it.id}: pocas vueltas`);
    assert.equal(sec.at(-1), it.serie.patron[(sec.length - 1) % it.serie.patron.length]);
  }
  assert.ok(serie.itemsValidos(lg, { opciones: 2 }).length >= 3, 'en el nivel más bajo debe haber 3 series para jugar');
  assert.ok(serie.itemsValidos(lg, { opciones: 2 }).length < serie.itemsValidos(lg, { opciones: 4 }).length);
  assert.ok(lg.serie.conjuntos.every((c) => c.length >= 6 && new Set(c).size === c.length));
  // Sombras: emojis distintos.
  const its = sombras.itemsValidos(lg);
  assert.ok(its.length >= 8 && new Set(its.map((i) => i.emoji)).size === its.length);
  // Rutas: todas tienen solución corta, y ejecutar() la sigue sin chocar.
  for (const it of ruta.itemsValidos(lg)) {
    const sol = rutaMasCorta(it.ruta);
    assert.ok(sol && sol.length >= 2 && sol.length <= 8, `${it.id}: solución ${sol}`);
    const r = ejecutar(it.ruta, sol);
    assert.ok(r.llega && !r.bloqueado && r.pasos.length === sol.length);
  }
  assert.equal(ruta.itemsValidos(lg).length, lg.items.filter((i) => i.ruta).length, 'todas las rutas deben ser válidas');
  assert.ok(ruta.itemsValidos(lg, { opciones: 2 }).length >= 3, 'en el nivel más bajo debe haber 3 rutas');
  // Nota 7: los niveles altos tienen rutas largas y suficientes para una sesión de 5 sin repetir las fáciles.
  for (const o of [4, 5]) assert.ok(ruta.itemsValidos(lg, { opciones: o }).length >= 5, `ruta: nivel con ${o} opciones necesita 5 mapas`);
  assert.ok(ruta.itemsValidos(lg, { opciones: 5 }).every((it) => rutaMasCorta(it.ruta).length >= 7), 'ruta: el último nivel solo con rutas largas');
  const mapa = { cols: 3, filas: 3, salida: [0, 1], meta: [2, 1], obstaculos: [[1, 1]] };
  assert.equal(rutaMasCorta(mapa).length, 4);
  assert.deepEqual(ejecutar(mapa, 'DD'), { pasos: [], llega: false, bloqueado: true }, 'chocar con un árbol');
  assert.equal(ejecutar(mapa, 'III').bloqueado, true, 'salirse del tablero');
  assert.equal(ejecutar(mapa, 'AD').llega, false, 'quedarse a medias no es llegar');
  assert.equal(rutaMasCorta({ ...mapa, obstaculos: [[1, 0], [1, 1], [1, 2]] }), null, 'sin solución');
  assert.ok(!ruta.admiteItems(lg, [{ id: 'x', ruta: { cols: 3, filas: 3, salida: [0, 0], meta: [0, 0] } }]), 'salida y meta en el mismo sitio');
});

await prueba('fondos temáticos: cada asignatura activa tiene su fondo y es un SVG válido y ligero', async () => {
  const { asignaturas } = await (await import('./comun.mjs')).cargarContenido();
  for (const a of asignaturas.filter((x) => x.estado === 'activa')) assert.ok(hayFondo(a.id), `${a.id} no tiene fondo temático`);
  for (const n of ['vocales', 'letras', 'numeros', 'formas-colores', 'trazos', 'palabras', 'silabas-lectura', 'logica', 'repaso', 'fin', 'reino']) {
    const svg = svgDeTema(n);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>') && svg.length < 9000, `${n}: ${svg.length} bytes`);
    assert.ok(!/NaN|undefined/.test(svg), `${n}: valores raros`);
  }
  assert.equal(svgDeTema('base'), null);
});

await prueba('cálculo, sílabas, lugar, ordenar e intruso: contenido válido y frases correctas', async () => {
  const [ca, pa, ne, lg] = await Promise.all(['calculo', 'palabras', 'nociones-espaciales', 'logica'].map((n) => leerJSON(`content/infantil-4/${n}.json`)));
  // Cálculo
  assert.ok(calcular.admite(ca));
  assert.equal(calcular.itemsValidos(ca).length, ca.items.length, 'todos los cálculos deben ser válidos');
  assert.ok(calcular.itemsValidos(ca, { opciones: 2 }).length >= 3, 'el nivel más bajo necesita 3 cálculos (hasta 3)');
  assert.equal(fraseCalculo({ op: '+', a: 2, b: 1 }), 'Hay dos y uno más. ¿Cuántos hay en total?');
  assert.equal(fraseCalculo({ op: '-', a: 4, b: 1 }), 'Hay cuatro y se comen uno. ¿Cuántos quedan?');
  assert.equal(resultado({ op: '+', a: 3, b: 2 }), 5);
  assert.equal(resultado({ op: '-', a: 5, b: 2 }), 3);
  assert.ok(!calcular.admiteItems(ca, [{ id: 'x', calculo: { op: '-', a: 2, b: 3 } }]), 'resta con resultado negativo');
  assert.ok(!calcular.admiteItems(ca, [{ id: 'x', calculo: { op: '=', a: 3, b: 3 } }]), 'comparar dos montones iguales');
  assert.ok(calcular.frases(ca).includes('¿Dónde hay más?'));
  // Sílabas: juntas dan la palabra.
  assert.ok(silabas.admite(pa));
  for (const it of pa.items) assert.equal(it.silabas.join(''), it.texto.toLowerCase(), `${it.id}: sus sílabas no forman la palabra`);
  assert.ok(silabas.itemsValidos(pa, { opciones: 2 }).length >= 5, 'nivel bajo: 5 palabras de 1 o 2 sílabas');
  assert.ok(silabas.itemsValidos(pa, { opciones: 2 }).every((it) => it.silabas.length <= 2));
  // Fábrica de sílabas: cada consonante tiene sus cinco vocales y sus ejemplos empiezan por la sílaba.
  const sl = await leerJSON('content/infantil-4/silabas-lectura.json');
  assert.ok(fabrica.admite(sl) && fabrica.itemsValidos(sl).length === sl.items.length);
  for (const cons of new Set(sl.items.map((i) => i.consonante))) {
    assert.deepEqual(sl.items.filter((i) => i.consonante === cons).map((i) => i.vocal), VOCALES, `${cons}: faltan vocales`);
  }
  for (const it of sl.items) {
    assert.equal(it.texto, it.consonante + it.vocal, it.id);
    for (const ej of it.ejemplos || []) assert.ok(ej.palabra.normalize('NFD').replace(/[\u0300-\u036f]/g, '').startsWith(it.id), `${ej.palabra} no empieza por ${it.id}`);
  }
  // Lugar
  assert.ok(lugar.admite(ne) && lugar.itemsValidos(ne).length >= 5);
  assert.ok(lugar.frases(ne).includes('Pon el gato encima de la caja.'));
  assert.ok(lugar.itemsValidos(ne, { opciones: 2 }).length >= 3, 'nivel bajo: arriba, abajo y dentro');
  // Ordenar e intruso
  assert.ok(ordenar.admite(lg) && ordenar.itemsValidos(lg, { opciones: 2 }).length >= 1);
  assert.ok(intruso.admite(lg) && intruso.itemsValidos(lg).length >= 3);
  assert.ok(intruso.frases(lg).includes('Todos son animales.'));
  for (const g of lg.intruso.grupos) assert.equal(new Set(g.elementos).size, g.elementos.length, `${g.id}: elementos repetidos`);
  const todos = lg.intruso.grupos.flatMap((g) => g.elementos);
  assert.equal(new Set(todos).size, todos.length, 'un dibujo no puede estar en dos grupos (el intruso sería ambiguo)');
});

await prueba('temas de temporada: qué tema toca cada día, Pascua y Carnaval, y los ajustes de Familia', () => {
  const f = (a, m, d) => new Date(a, m - 1, d);
  assert.deepEqual(pascua(2026), { mes: 4, dia: 5 });
  assert.deepEqual(pascua(2027), { mes: 3, dia: 28 });
  assert.deepEqual(pascua(2025), { mes: 4, dia: 20 });
  const esperado = [
    [[2026, 9, 15], 'colegio'], [[2026, 10, 10], 'otono'], [[2026, 10, 23], 'otono'], [[2026, 10, 24], 'halloween'], [[2026, 11, 1], 'halloween'],
    [[2026, 11, 2], 'otono'], [[2026, 12, 3], 'navidad'], [[2026, 12, 31], 'navidad'], [[2027, 1, 6], 'navidad'], [[2027, 1, 7], 'invierno'],
    [[2027, 2, 2], 'invierno'], [[2027, 2, 3], 'carnaval'], [[2027, 2, 9], 'carnaval'], [[2027, 2, 10], 'invierno'],
    [[2026, 2, 17], 'carnaval'], [[2026, 2, 11], 'carnaval'], [[2026, 2, 10], 'invierno'], [[2026, 2, 18], 'invierno'],
    [[2027, 4, 10], 'primavera'], [[2027, 5, 31], 'primavera'], [[2027, 7, 15], 'verano'], [[2027, 8, 31], 'verano'],
  ];
  for (const [fecha, tema] of esperado) assert.equal(temaPara(f(...fecha)), tema, fecha.join('-'));
  assert.ok(esCarnaval(2027, 2, 9) && !esCarnaval(2027, 2, 10));
  // Ajustes: ninguno, fijo, y temas apagados (vuelve al del mes; sin Navidad, el de invierno).
  assert.equal(temaPara(f(2026, 12, 3), { tema: 'ninguno' }), null);
  assert.equal(temaPara(f(2026, 12, 3), { tema: 'verano' }), 'verano');
  assert.equal(temaPara(f(2026, 10, 28), { temasDesactivados: ['halloween'] }), 'otono');
  assert.equal(temaPara(f(2026, 12, 3), { temasDesactivados: ['navidad'] }), 'invierno');
  assert.equal(temaPara(f(2027, 2, 5), { temasDesactivados: ['carnaval'] }), 'invierno');
  assert.equal(temaPara(f(2026, 12, 3), { tema: 'tema-raro' }), 'navidad', 'un tema desconocido se trata como automático');
  // Todos los temas están completos y sus dibujos existen y son SVG sanos.
  assert.deepEqual(Object.keys(APARIENCIA).sort(), [...IDS_TEMAS].sort());
  for (const id of IDS_TEMAS) {
    const a = APARIENCIA[id];
    assert.equal(a.mapa.length, 4, id);
    assert.equal(a.deco.length, SITIOS_DECORADO.length, `${id}: faltan decorados`);
    for (const n of [...a.deco, ...a.patron, a.ambiente].filter((x) => x && !['confeti', 'petalo'].includes(x))) assert.ok(SPRITES[n], `${id}: falta el dibujo «${n}»`);
    assert.ok(TEMAS[id].particulas.length >= 4 && TEMAS[id].nombre && TEMAS[id].icono);
    const pat = patronDelTema(id);
    assert.ok(pat.startsWith('<svg') && pat.length < 60000 && !/NaN|undefined/.test(pat), `${id}: patrón raro (${pat.length})`);
  }
  // Imágenes propias de los temas: ocho temas x (6 decorados + ambiente + visita), con claves únicas.
  assert.equal(claveTema('navidad', 'deco-0'), 'tema/navidad/deco-0');
  const claves = IDS_TEMAS.flatMap((t) => huecosDeTema(t).map((h) => claveTema(t, h.id)));
  assert.equal(claves.length, IDS_TEMAS.length * 8);
  assert.equal(new Set(claves).size, claves.length);
  assert.ok(huecosDeTema('navidad').some((h) => h.id === 'visita') && huecosDeTema('navidad').some((h) => h.id === 'ambiente'));
  for (const n of Object.keys(SPRITES)) {
    const svg = sprite(n);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>') && !/NaN|undefined/.test(svg), n);
    assert.ok((svg.match(/<g/g) || []).length === (svg.match(/<\/g>/g) || []).length, `${n}: etiquetas sin cerrar`);
  }
});

await prueba('colorear personajes: bordes de una imagen, relleno entre líneas y engordar', () => {
  // Imagen de 20×20: fondo blanco con un cuadrado rojo (5..14) que tiene una línea azul vertical en x = 10.
  const W = 20;
  const rgba = new Uint8ClampedArray(W * W * 4).fill(255);
  const poner = (x, y, [r, g, b]) => { const i = (y * W + x) * 4; rgba[i] = r; rgba[i + 1] = g; rgba[i + 2] = b; };
  for (let y = 5; y <= 14; y++) for (let x = 5; x <= 14; x++) poner(x, y, x === 10 ? [0, 0, 255] : [255, 0, 0]);
  const b = bordes(rgba, W, W, 70);
  assert.ok(b[10 * W + 4] || b[10 * W + 5], 'el contorno izquierdo del cuadrado es borde');
  assert.ok(b[10 * W + 10] || b[10 * W + 9] || b[10 * W + 11], 'la línea azul interior es borde');
  assert.equal(b[2 * W + 2], 0, 'el fondo liso no es borde');
  assert.equal(b[10 * W + 7], 0, 'el interior liso no es borde');
  // Con máscara, la silueta también es borde aunque no haya cambio de color.
  const mascara = new Uint8Array(W * W).fill(1);
  const bm = bordes(new Uint8ClampedArray(W * W * 4).fill(255), W, W, 70, mascara);
  assert.equal(bm[0], 1);
  assert.equal(bm[5 * W + 5], 0);
  // Relleno: una pared vertical en x = 10 separa dos zonas; rellenar a un lado no pasa al otro.
  const barrera = new Uint8Array(W * W);
  for (let y = 0; y < W; y++) barrera[y * W + 10] = 1;
  const izq = inundar(barrera, W, W, 3, 3);
  assert.equal(contarMarcas(izq), 10 * W, 'la zona izquierda tiene 10 columnas');
  assert.equal(izq[5 * W + 12], 0);
  assert.equal(contarMarcas(inundar(barrera, W, W, 10, 5)), 0, 'tocar la línea no rellena nada');
  // Una zona cerrada dentro de otra: solo se rellena la de dentro.
  const b2 = new Uint8Array(W * W);
  for (let i = 5; i <= 14; i++) { b2[5 * W + i] = b2[14 * W + i] = b2[i * W + 5] = b2[i * W + 14] = 1; }
  assert.equal(contarMarcas(inundar(b2, W, W, 8, 8)), 8 * 8);
  assert.ok(contarMarcas(inundar(b2, W, W, 1, 1)) > 8 * 8, 'fuera del cuadro hay más');
  // Engordar: un punto pasa a ser una cruz de 5; respeta la zona permitida.
  const punto = new Uint8Array(W * W); punto[10 * W + 10] = 1;
  assert.equal(contarMarcas(engordar(punto, W, W, 1)), 5);
  const solo = new Uint8Array(W * W); solo[10 * W + 10] = solo[10 * W + 11] = 1;
  assert.equal(contarMarcas(engordar(punto, W, W, 1, solo)), 2, 'solo crece dentro de lo permitido');
});

await prueba('niveles con candado: se abre el siguiente al ganar 2 veces, nunca por encima del máximo', () => {
  const buenos = Array.from({ length: 5 }, () => ({ acierto: true }));
  const malos = Array.from({ length: 5 }, (_, i) => ({ acierto: i === 0 }));
  assert.ok(esVictoria(buenos) && !esVictoria(malos) && !esVictoria(buenos.slice(0, 2)), 'ganar = 2 de cada 3 y al menos 3 preguntas');
  // Niveles con menos de 3 cosas que preguntar (ordenar nivel 1, laberinto nivel 4…): basta con las que tenga.
  assert.ok(esVictoria(buenos.slice(0, 2), 2) && !esVictoria([], 0), 'con mínimo 2 bastan 2; sin preguntas nunca');
  // Una pareja de la memoria que costó («neutro») no impide ganar.
  assert.ok(esVictoria([{ neutro: true }, { neutro: true }, { acierto: true }]));
  // La «Dificultad máxima» de Familia solo limita lo que se ve: no borra lo ya abierto.
  assert.equal(fusionarRegistro({ desbloqueado: 4 }, { elegido: 2, desbloqueado: 2, ganadas: {}, maximo: 2 }).desbloqueado, 4);
  assert.equal(fusionarRegistro(undefined, { elegido: 1, desbloqueado: 2, ganadas: {} }).desbloqueado, 2);
  let reg = { elegido: 1, desbloqueado: 1, ganadas: {} };
  let r = aplicarSesion(reg, buenos, 1);
  assert.ok(r.gana && !r.sube && r.reg.ganadas[1] === 1 && r.reg.desbloqueado === 1);
  r = aplicarSesion(aplicarSesion(r.reg, malos, 1).reg, buenos, 1);
  assert.ok(r.sube && r.reg.desbloqueado === 2 && r.reg.elegido === 2, 'tras 2 victorias, nivel 2 abierto y elegido');
  assert.equal(VICTORIAS_PARA_SUBIR, 2);
  // Ganar en un nivel más fácil no abre nada; el máximo lo marca la edad.
  // Pedir una pista (💡) hace que la sesión no cuente como victoria: no se sube de nivel con ayuda.
  r = aplicarSesion(reg, buenos, 1, 4, { conPista: true });
  assert.equal(r.gana, false);
  assert.equal(r.reg.ganadas[1] || 0, 0);
  assert.equal(r.sube, false);
  r = aplicarSesion({ elegido: 1, desbloqueado: 2, ganadas: { 1: 5 } }, buenos, 1);
  assert.ok(!r.sube && r.reg.desbloqueado === 2);
  r = aplicarSesion({ elegido: 3, desbloqueado: 3, ganadas: { 3: 1 } }, buenos, 3, 3);
  assert.ok(!r.sube && r.reg.desbloqueado === 3, 'no hay nivel 4');
  r = aplicarSesion({ elegido: 2, desbloqueado: 2, ganadas: { 2: 1 } }, buenos, 2, 2);
  assert.ok(!r.sube && r.reg.desbloqueado === 2, 'con máximo 2 no se abre el 3');
  assert.deepEqual([1, 2, 3, 4].map((n) => opcionesDeNivel(n)), [2, 3, 4, 5]);
  r = aplicarSesion({ elegido: 3, desbloqueado: 3, ganadas: { 3: 1 } }, buenos, 3, 4);
  assert.ok(r.sube && r.reg.desbloqueado === 4, 'con máximo 4 se abre el nivel 4 (el reto extra)');
  assert.deepEqual(migrar(null, 4), { elegido: 3, desbloqueado: 3, ganadas: {} }, 'lo que ya tenía (4 opciones) pasa al nivel 3');
  assert.deepEqual(migrar(null, undefined), { elegido: 1, desbloqueado: 1, ganadas: {} });
});

await prueba('memoria: pocas parejas en el nivel 1 y muchas solo en los niveles altos', () => {
  assert.deepEqual([2, 3, 4, 5].map((o) => memoria.itemsPara(o)), [4, 6, 10, 15]);
  assert.ok(PAREJAS_POR_NIVEL[2] < PAREJAS_POR_NIVEL[3] && PAREJAS_POR_NIVEL[3] < PAREJAS_POR_NIVEL[4]);
});

await prueba('memoria: en letras y vocales la pareja es la MISMA letra; en palabras, la inicial y el dibujo', async () => {
  const letras = await leerJSON('content/infantil-4/letras.json');
  const vocales = await leerJSON('content/infantil-4/vocales.json');
  for (const asig of [letras, vocales]) {
    for (const it of memoria.itemsValidos(asig).slice(0, 5)) {
      const [a, b] = cartasDe(asig, it);
      assert.deepEqual(a.visual, b.visual, 'las dos cartas son la misma letra');
      assert.equal(a.decir, b.decir);
    }
  }
  const palabras = await leerJSON('content/infantil-4/palabras.json');
  assert.ok(memoria.admite(palabras), 'Primeras palabras tiene memoria');
  const sol = palabras.items.find((i) => i.id === 'sol');
  const sapo = palabras.items.find((i) => i.id === 'pan'); const pato = palabras.items.find((i) => i.id === 'pato');
  assert.ok(sol && sapo && pato, 'hay dos palabras con la misma inicial');
  const [letra, dibujo] = cartasDe(palabras, sol);
  assert.deepEqual(letra.visual, { tipo: 'texto', valor: 'S' });
  assert.equal(dibujo.visual.tipo, 'emoji');
  assert.ok(memoria.admiteItems(palabras, [sol, sapo]));
  assert.ok(!memoria.admiteItems(palabras, [pato, sapo]), 'dos palabras con la misma inicial se confundirían');
});

await prueba('memoria con imágenes: parejas idénticas, con fotos de la familia si las hay', async () => {
  const num = await leerJSON('content/infantil-4/numeros.json');
  const items = num.items.slice(0, 6);
  const cs = cartasImagenes(num, items, ['blob:a', 'blob:b'], () => 0.3);
  assert.equal(cs.length, 12);
  const porItem = new Map();
  for (const c of cs) porItem.set(c.item.id, [...(porItem.get(c.item.id) || []), JSON.stringify(c.visual)]);
  assert.equal(porItem.size, 6);
  for (const [, v] of porItem) assert.ok(v.length === 2 && v[0] === v[1], 'las dos cartas de una pareja son la misma imagen');
  const distintas = new Set([...porItem.values()].map((v) => v[0]));
  assert.equal(distintas.size, 6, 'cada pareja es una imagen distinta');
  assert.equal(cs.filter((c) => c.visual.tipo === 'imagen').length, 4, 'las 2 fotos disponibles entran (como mucho la mitad de las parejas), 2 cartas cada una');
  assert.equal(cartasImagenes(num, items, [], () => 0.3).filter((c) => c.visual.tipo === 'imagen').length, 0, 'sin fotos, solo dibujos');
});

await prueba('asignaturas cerradas hasta completar otras (completada, lugar sugerido)', () => {
  assert.equal(completada({ ganadas: { 1: 2, 2: 2 }, maximo: 4 }), false, 'faltan los niveles 3');
  assert.equal(completada({ ganadas: { 1: 2, 2: 2, 3: 1 }, maximo: 4 }), true, 'basta con ganar una vez el nivel 3');
  assert.equal(abreOtras({ ganadas: { 1: 2, 2: 2 }, maximo: 4 }), true, 'para abrir otras asignaturas basta el nivel 2');
  assert.equal(abreOtras({ ganadas: { 1: 2, 2: 1 }, maximo: 4 }), false);
  assert.equal(abreOtras({ ganadas: { 1: 2 }, maximo: 1 }), true, 'si la familia baja el máximo a 1, vale el 1');
  assert.equal(completada({ ganadas: { 1: 2, 2: 2, 3: 2 }, maximo: 4 }), true, 'el nivel 4 es un extra: no hace falta');
  assert.equal(completada({ ganadas: { 1: 2, 2: 2 }, maximo: 2 }), true, 'si la familia baja el máximo a 2, vale con ganar hasta el 2');
  assert.equal(completada(undefined, 4), false);
  const res = [{ vistos: 0, porcentaje: 0 }, { vistos: 0, porcentaje: 0 }, { vistos: 2, porcentaje: 40 }];
  assert.equal(lugarSugerido(res, [true, false, false]), 1, 'no se sugiere un lugar cerrado');
  assert.equal(lugarSugerido(res, [true, true, true]), -1);
});

await prueba('juegos en familia: escaleras y toboganes y la oca', () => {
  const { especiales, casillas } = mesa.ESCALERAS;
  for (const [de, e] of Object.entries(especiales)) {
    if (e.a == null) continue;
    assert.ok(!(e.a in especiales) && e.a >= 1 && e.a < casillas && Number(de) !== e.a, `salto ${de}->${e.a} sin encadenar`);
  }
  assert.ok(casillas >= 48, 'el camino de escaleras es largo');
  const tipos = new Set(Object.values(especiales).map((e) => e.tipo));
  for (const t of ['escalera', 'tobogan', 'otra', 'avanza', 'retrocede', 'pierde']) assert.ok(tipos.has(t), `falta ${t}`);
  assert.deepEqual(mesa.posCasilla(1), { fila: 0, col: 0 });
  assert.deepEqual(mesa.posCasilla(9, 8), { fila: 1, col: 7 }, 'la segunda fila va de derecha a izquierda');
  assert.deepEqual(mesa.moverEscaleras(0, 2), { camino: [1, 2], efecto: null, salto: null, final: 2, rebota: false, gana: false, otra: false, pierde: 0 });
  assert.equal(mesa.moverEscaleras(0, 3).final, 16, 'la escalera del 3 sube al 16');
  assert.equal(mesa.moverEscaleras(18, 4).final, 6, 'el tobogán del 22 baja al 6');
  const regalo = mesa.moverEscaleras(8, 4);
  assert.ok(regalo.otra && regalo.final === 12, 'el regalo deja tirar otra vez');
  assert.equal(mesa.moverEscaleras(6, 4).final, 8, 'la lluvia retrocede dos');
  assert.equal(mesa.moverEscaleras(1, 6).pierde, 1, 'el sueño hace descansar un turno');
  const fin = mesa.moverEscaleras(44, 4);
  assert.ok(fin.gana && fin.final === casillas && fin.camino.at(-1) === casillas, 'con el número exacto se llega al castillo');
  const pasado = mesa.moverEscaleras(44, 5);
  assert.ok(pasado.rebota && !pasado.gana && pasado.final === 47, 'si te pasas, rebotas');
  // La oca
  const o = mesa.OCA;
  assert.equal(o.casillas, 63);
  assert.equal(mesa.moverTablero(2, 3, o).final, 9, 'de oca a oca');
  assert.ok(mesa.moverTablero(2, 3, o).otra, 'y tiro porque me toca');
  assert.equal(mesa.moverTablero(0, 6, o).final, 12, 'el puente del 6 lleva al 12');
  assert.equal(mesa.moverTablero(23, 3, o).final, 53, 'de dado a dado');
  assert.equal(mesa.moverTablero(16, 3, o).pierde, 1, 'la posada');
  assert.equal(mesa.moverTablero(49, 3, o).pierde, 2, 'la cárcel: dos turnos');
  assert.equal(mesa.moverTablero(40, 2, o).final, 30, 'el laberinto vuelve atrás');
  assert.ok(mesa.moverTablero(55, 3, o).final === 40, 'el dragón travieso vuelve atrás');
  assert.ok(mesa.moverTablero(56, 3, o).gana, 'la última oca (59) lleva al jardín: gana');
  // En la oca hay que sacar el número exacto: si te pasas, rebotas y vuelves atrás (y te afecta la casilla en la que caes).
  assert.ok(mesa.moverTablero(61, 2, o).gana, 'el número exacto gana');
  const rebote = mesa.moverTablero(60, 6, o);
  assert.ok(rebote.rebota && !rebote.gana && rebote.final === 60, 'si te pasas, rebotas: 60 + 6 = 66 → vuelves a la 60');
  assert.deepEqual(rebote.camino, [61, 62, 63, 62, 61, 60], 'llega a la meta y vuelve atrás lo que sobra');
  const malo = mesa.moverTablero(62, 6, o);
  assert.ok(malo.rebota && malo.efecto?.tipo === 'dragon' && malo.final === 40, 'si al rebotar caes en el dragón, te lleva atrás');
  assert.ok(mesa.moverTablero(61, 6, o).gana, 'rebotar a la última oca (59) lleva al jardín: gana');
  // Con la meta exacta, las partidas siguen acabando en un tiempo razonable (dos jugadores).
  let semilla = 11;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  for (const t of [mesa.ESCALERAS, o]) {
    const tiradas = Array.from({ length: 1000 }, () => {
      const pos = [0, 0];
      for (let n = 1, j = 0; ; n++) {
        const m = mesa.moverTablero(pos[j], 1 + Math.floor(azar() * 6), t);
        pos[j] = m.final;
        if (m.gana) return n;
        if (!m.otra) j = 1 - j;
      }
    }).sort((a, b) => a - b);
    assert.ok(tiradas[500] < 60 && tiradas[950] < 140, `tiradas de una partida: ${tiradas[500]} de media, ${tiradas[950]} las largas`);
    if (process.env.MEDIR) console.log('tiradas', tiradas[500], tiradas[950]);
  }
});

await prueba('juegos en familia: tres en raya y cuatro en línea (la tablet lista gana y tapa; la fácil a veces no)', () => {
  const t = [0, 0, null, 1, 1, null, null, null, null];
  assert.deepEqual(mesa.ganadorTres([0, 0, 0, null, 1, 1, null, null, null]), { jugador: 0, linea: [0, 1, 2] });
  assert.equal(mesa.ganadorTres(t), null);
  assert.equal(mesa.jugadaTres(t, 1, 0, 'lista'), 5, 'gana si puede');
  assert.equal(mesa.jugadaTres([0, 0, null, 1, null, null, null, null, null], 1, 0, 'lista'), 2, 'tapa la raya del otro');
  assert.equal(mesa.jugadaTres(Array(9).fill(null), 1, 0, 'lista'), 4, 'empieza por el centro');
  const azar = (() => { let k = 0; return () => [0.99, 0.99, 0.0][k++ % 3]; })();
  assert.notEqual(mesa.jugadaTres(t, 1, 0, 'facil', azar), 5, 'la fácil puede no ver su raya');
  const dim = mesa.CUATRO;
  let c = Array(dim.cols * dim.filas).fill(null);
  for (const col of [0, 1, 2]) c = mesa.soltarCuatro(c, col, 0).tablero;
  assert.equal(c[(dim.filas - 1) * dim.cols], 0, 'la ficha cae abajo del todo');
  assert.equal(mesa.jugadaCuatro(c, 1, 0, 'lista'), 3, 'tapa el cuatro en línea');
  c = mesa.soltarCuatro(c, 3, 0).tablero;
  assert.deepEqual(mesa.ganadorCuatro(c)?.linea.length, 4);
  let col = Array(dim.cols * dim.filas).fill(null);
  for (let k = 0; k < dim.filas; k++) col = mesa.soltarCuatro(col, 0, k % 2).tablero;
  assert.equal(mesa.soltarCuatro(col, 0, 1).fila, -1, 'columna llena');
  assert.ok(!mesa.columnasLibres(col).includes(0));
});

await prueba('juegos en familia: memoria por turnos (la tablet usa lo que recuerda)', () => {
  const cartas = [{ par: 'a' }, { par: 'b' }, { par: 'a' }, { par: 'b' }];
  const memoria = new Map([[0, 'a'], [2, 'a']]);
  assert.equal(mesa.eleccionMemoria(cartas, memoria, null, () => 0), 0, 'si recuerda una pareja, la levanta');
  assert.equal(mesa.eleccionMemoria(cartas, memoria, 0, () => 0), 2);
  assert.equal(mesa.eleccionMemoria(cartas, new Map([[3, 'b']]), 1, () => 0), 3, 'si la segunda la recuerda, la busca');
  cartas[0].hecha = cartas[2].hecha = true;
  assert.ok([1, 3].includes(mesa.eleccionMemoria(cartas, memoria, null, Math.random)), 'nunca coge cartas ya hechas');
});

await prueba('juegos en familia: dominó', () => {
  const fichas = mesa.fichasDomino(5);
  assert.equal(fichas.length, 21);
  const { manos, pozo } = mesa.repartirDomino(fichas, 3, () => 0.4);
  assert.deepEqual(manos.map((m) => m.length), [5, 5, 5]);
  assert.equal(pozo.length, 6);
  let cadena = mesa.colocarDomino([], [2, 5], 'der');
  assert.deepEqual(mesa.encajesDomino([5, 1], cadena), ['der']);
  assert.deepEqual(mesa.encajesDomino([2, 5], cadena), ['izq', 'der']);
  cadena = mesa.colocarDomino(cadena, [1, 5], 'der');
  cadena = mesa.colocarDomino(cadena, [2, 3], 'izq');
  assert.deepEqual(cadena, [[3, 2], [2, 5], [5, 1]], 'las fichas se giran para encajar');
  assert.deepEqual(mesa.extremosDomino(cadena), [3, 1]);
  assert.deepEqual(mesa.jugadaDomino([[0, 0], [4, 4], [1, 4]], cadena, 'lista'), { indice: 2, lado: 'der' });
  assert.equal(mesa.jugadaDomino([[0, 0], [4, 4]], cadena), null);
  assert.ok(mesa.dominoCerrado([[[0, 0]], [[4, 4]]], cadena, []));
  assert.deepEqual(mesa.ganadoresPorMenos([2, 1, 1]), [1, 2]);
});

await prueba('niveles por juego: cada juego sube o repite por su cuenta y la asignatura se resume con el mejor', () => {
  assert.equal(claveNivel('vocales', 'memoria'), 'vocales/memoria');
  assert.equal(claveNivel('vocales'), 'vocales');
  const base = { elegido: 2, desbloqueado: 2, ganadas: { 1: 2 } };
  // Un juego que nunca se ha jugado parte del nivel que ya tenía la asignatura, sin victorias.
  assert.deepEqual(registroDeJuego(undefined, base), { elegido: 2, desbloqueado: 2, ganadas: {} });
  // Un juego se le da bien: gana dos veces en su nivel y sube; otro le cuesta: pierde y se queda donde estaba.
  let bien = registroDeJuego(undefined, base);
  const ganar = [{ acierto: true }, { acierto: true }, { acierto: true }, { acierto: true }];
  const perder = [{ acierto: false }, { acierto: false }, { acierto: true }, { acierto: false }];
  for (let k = 0; k < VICTORIAS_PARA_SUBIR; k++) bien = aplicarSesion(bien, ganar, bien.elegido, 4).reg;
  let cuesta = registroDeJuego(undefined, base);
  for (let k = 0; k < 4; k++) cuesta = aplicarSesion(cuesta, perder, cuesta.elegido, 4).reg;
  assert.equal(bien.desbloqueado, 3, 'el que se le da bien abre el nivel 3');
  assert.equal(cuesta.desbloqueado, 2, 'el que le cuesta se repite en el mismo nivel');
  assert.equal(cuesta.elegido, 2);
  // La asignatura se resume con lo mejor de sus juegos (para abrir asignaturas, trofeos y Familia).
  const resumen = resumenDeJuegos(base, [bien, cuesta], 3);
  assert.equal(resumen.desbloqueado, 3);
  assert.equal(resumen.ganadas[1], 0, 'cada juego cuenta sus propias victorias: lo ganado antes de separarlos no vale');
  assert.equal(completada(resumen), false);
  let tercero = { ...bien, elegido: 3 };
  for (let k = 0; k < VICTORIAS_PARA_SUBIR; k++) tercero = aplicarSesion(tercero, ganar, 3, 3).reg;
  assert.equal(completada(resumenDeJuegos(base, [tercero, cuesta], 3)), false, 'con un solo juego ganado en todos sus niveles, aún no');
  let otro = { ...cuesta, elegido: 3, desbloqueado: 3 };
  for (let k = 0; k < VICTORIAS_PARA_SUBIR; k++) otro = aplicarSesion(otro, ganar, 3, 3).reg;
  assert.equal(completada(resumenDeJuegos(base, [tercero, otro], 3)), true, 'cuando TODOS los juegos han ganado todos sus niveles, la asignatura está completada');
});

await prueba('juegos en familia: nombres de números hasta cien, cartones de 12 y laberinto con salidas a la misma distancia', () => {
  assert.deepEqual([1, 20, 21, 29, 30, 31, 45, 50, 99, 100].map(nombreNumero),
    ['uno', 'veinte', 'veintiuno', 'veintinueve', 'treinta', 'treinta y uno', 'cuarenta y cinco', 'cincuenta', 'noventa y nueve', 'cien']);
  const valores = Array.from({ length: 50 }, (_, i) => i + 1);
  const cartones = mesa.cartonesBingo(6, valores, 12);
  assert.equal(cartones.length, 6);
  assert.ok(cartones.every((c) => c.length === 12 && new Set(c).size === 12), 'cartones de 12 casillas distintas');
  for (const [cols, filas] of [[9, 7], [11, 9], [13, 11]]) {
    for (const jugadores of [1, 2, 3, 4]) {
      const lab = laberintoJusto(cols, filas, jugadores);
      const tesoro = mesa.centroLaberinto(cols, filas);
      assert.equal(lab.salidas.length, jugadores);
      assert.equal(new Set(lab.salidas).size, jugadores, 'cada uno sale de una casilla distinta');
      const pasos = lab.salidas.map((s) => caminoEntre(lab, s, tesoro).length - 1);
      assert.ok(pasos.every((n) => n === pasos[0] && n >= 10), `${cols}×${filas} con ${jugadores}: todos a la misma distancia (${pasos})`);
      // Cada uno sale de una punta (a 4 casillas de su esquina como mucho) y con 2 jugadores, de esquinas opuestas.
      const esquinas = lab.salidas.map((s) => [(s % cols) < cols / 2 ? 0 : 1, Math.floor(s / cols) < filas / 2 ? 0 : 1].join());
      assert.equal(new Set(esquinas).size, jugadores, `${cols}×${filas} con ${jugadores}: cada uno en una esquina distinta (${esquinas})`);
      if (jugadores === 2) assert.ok(esquinas[0][0] !== esquinas[1][0] && esquinas[0][2] !== esquinas[1][2], 'con dos, esquinas opuestas');
      const objetos = colocarObjetos(cols, filas, lab.salidas);
      assert.ok(objetos.some((o) => o.tipo === 'cohete') && objetos.some((o) => o.tipo === 'estrella'), 'hay estrellas y cohetes');
      assert.equal(new Set(objetos.map((o) => o.celda)).size, objetos.length, 'una cosa por casilla');
      assert.ok(objetos.every((o) => o.celda !== tesoro && !lab.salidas.includes(o.celda)), 'nada en la salida ni en el tesoro');
    }
  }
});

await prueba('asignaturas «suaves» (cuerpo humano): el nivel 1 y el 2 piden lo mismo y los siguientes, un escalón menos', () => {
  assert.deepEqual([1, 2, 3, 4].map((n) => opcionesDeNivel(n, true)), [2, 2, 3, 4]);
  assert.deepEqual([1, 2, 3, 4].map((n) => opcionesDeNivel(n)), [2, 3, 4, 5]);
});

await prueba('juegos en familia: todos sus iconos, opciones y fichas se pueden cambiar por dibujos de la familia', async () => {
  const { JUEGOS_MESA } = await import('../ui/mesa/index.js');
  const { FICHAS_APP } = await import('../ui/mesa/comun.js');
  const { IDS_MESA, IDS_FICHAS, ICONOS_OPCION_MESA, POSES_YO, poseDeArchivo } = await import('../core/imagenes.js');
  assert.deepEqual(JUEGOS_MESA.map((j) => j.id).sort(), [...IDS_MESA].sort(), 'cada juego de mesa tiene su icono cambiable');
  assert.deepEqual(FICHAS_APP.map((f) => f.id).sort(), [...IDS_FICHAS].sort(), 'cada ficha de la app tiene su dibujo cambiable');
  for (const j of JUEGOS_MESA) for (const o of j.opciones || []) for (const v of [o, ...o.valores]) {
    if (v.icono && !v.svg && !/^\d+$/.test(v.icono)) assert.ok(ICONOS_OPCION_MESA[v.icono], `${j.id}/${o.id}: el icono ${v.icono} necesita su nombre en ICONOS_OPCION_MESA`);
  }
  assert.equal(poseDeArchivo('mesa-carrera.webp'), 'mesa-carrera');
  assert.equal(poseDeArchivo('ficha-unicornio.png'), 'ficha-unicornio');
  assert.ok(POSES_YO.filter((p) => p.grupo === 'mesa').length >= 40);
});

await prueba('parchís: tablero de 68 iguales para todos, rebote hasta la última estrella y partidas que acaban', async () => {
  const P = await import('../core/parchis.js');
  // Cada lado recorre 64 casillas distintas, sale de la suya y acaba en la del centro de su borde, justo antes de su pasillo.
  assert.deepEqual([0, 1, 2, 3].map((l) => [P.casillaParchis(l, 1), P.casillaParchis(l, 64)]), [[39, 34], [22, 17], [5, 68], [56, 51]]);
  for (const l of [0, 1, 2, 3]) {
    const suyas = Array.from({ length: 64 }, (_, i) => P.casillaParchis(l, i + 1));
    assert.equal(new Set(suyas).size, 64);
    // Las estrellas caen en los mismos pasos la mire quien la mire.
    assert.deepEqual(suyas.flatMap((c, i) => (P.esSeguro(c) ? [i + 1] : [])), [1, 8, 13, 18, 25, 30, 35, 42, 47, 52, 59, 64]);
  }
  assert.deepEqual([0, 65, 72].map((x) => P.casillaParchis(2, x)), [null, null, null]);
  assert.deepEqual([1, 7, 8, 12, 64].map(P.ultimoSeguro), [1, 1, 8, 8, 64]);
  const lados = P.ladosParchis(2);
  let m = P.moverParchis([[0, 0], [0, 0]], lados, 0, 0, 3); // sale con cualquier número
  assert.deepEqual([m.camino, m.otra, m.fichas[0]], [[1, 2, 3], false, [3, 0]]);
  assert.ok(P.moverParchis([[0, 0], [0, 0]], lados, 0, 0, 6).otra, 'con un seis se tira otra vez');
  m = P.moverParchis([[2, 0], [38, 0]], lados, 0, 0, 2); // la 4 de uno es la 38 del otro: la comida vuelve a su última estrella
  assert.deepEqual([P.casillaParchis(2, 4), P.casillaParchis(0, 38), m.comidas, m.fichas[1]], [8, 8, [{ j: 1, k: 0, a: 35 }], [35, 0]]);
  assert.equal(P.moverParchis([[6, 0], [42, 0]], lados, 0, 0, 2).comidas.length, 0, 'en una estrella no se come');
  m = P.moverParchis([[70, 72], [0, 0]], lados, 0, 0, 6);
  assert.deepEqual([m.camino, m.rebota, m.llega, m.gana, m.otra], [[71, 72, 71, 70, 69, 68], true, false, false, true], 'si se pasa de la meta, rebota por el pasillo');
  m = P.moverParchis([[70, 72], [0, 0]], lados, 0, 0, 2);
  assert.deepEqual([m.camino, m.rebota, m.llega, m.gana, m.otra], [[71, 72], false, true, true, false], 'con el número exacto, llega y gana');
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const turnos = [];
  const ganadas = [0, 0];
  for (let partida = 0; partida < 400; partida++) {
    let f = [[0, 0], [0, 0]];
    let j = partida % 2;
    let n = 0;
    for (; n < 500; n++) {
      const d = 1 + Math.floor(azar() * 6);
      const r = P.moverParchis(f, lados, j, P.jugadaParchis(f, lados, j, d, j ? 'lista' : 'facil', azar), d);
      f = r.fichas;
      if (r.gana) { ganadas[j]++; break; }
      if (!r.otra) j = 1 - j;
    }
    turnos.push(n);
  }
  assert.ok(Math.max(...turnos) < 200, `todas las partidas acaban (${Math.max(...turnos)})`);
  assert.ok(ganadas[1] > ganadas[0], `la tablet «lista» gana más que la «fácil» (${ganadas})`);
});

await prueba('tableros: la espiral de la oca no se pisa y las casillas del parchís encajan en la cruz', async () => {
  const T = await import('../core/tableros.js');
  for (const m of [{ ancho: 1200, alto: 690, w: 99 }, { ancho: 800, alto: 1040, w: 100 }]) {
    const { casillas, dentro, paso } = T.espiralOca({ ...m, n: 62 });
    assert.equal(casillas.length, 62);
    assert.ok(paso > 0.8 * m.w && dentro.ancho > 2 * m.w && dentro.alto > 1.5 * m.w, 'casillas anchas y sitio para el jardín');
    for (const { borde } of casillas) for (const [x, y] of borde) assert.ok(x > -1 && y > -1 && x < m.ancho + 1 && y < m.alto + 1);
    casillas.forEach((a, i) => casillas.forEach((b, j) => i < j && assert.ok(Math.hypot(a.centro[0] - b.centro[0], a.centro[1] - b.centro[1]) > 0.7 * m.w, `la ${i + 1} y la ${j + 1} se pisan`)));
  }
  const centros = Array.from({ length: 68 }, (_, i) => T.centroParchis(i + 1));
  centros.forEach((a, i) => centros.forEach((b, j) => i < j && assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 40, `la ${i + 1} y la ${j + 1} se pisan`)));
  centros.forEach((a, i) => { const b = centros[(i + 1) % 68]; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 105, `la ${i + 1} y la siguiente están juntas`); });
});

await prueba('el topo y la fruta: agujeros libres, columnas distintas, ventaja para la niña y la tablet no toca lo que no vale', async () => {
  const R = await import('../core/reflejos.js');
  const tipos = new Set();
  let columna = -1;
  for (let k = 0; k < 2000; k++) {
    const t = R.siguienteTopo(6, [0, 3]);
    assert.ok([1, 2, 4, 5].includes(t.agujero));
    tipos.add(t.tipo);
    const f = R.siguienteFruta(columna);
    assert.notEqual(f.columna, columna);
    columna = f.columna;
    tipos.add(f.tipo);
    assert.equal(R.reflejoTablet('lista', 0), null);
  }
  assert.deepEqual([...tipos].sort(), ['arcoiris', 'bota', 'calcetin', 'fiesta', 'fruta', 'nube', 'topo']);
  assert.equal(R.siguienteTopo(4, [0, 1, 2, 3]).agujero, -1);
  // Las frutas van más rápido según se llena la cesta, y la ventaja las frena para la pequeña.
  const medio = () => 0.5;
  assert.ok(R.ritmoFruta(0, -1, 1, medio).cae < R.ritmoFruta(0, -1, 0, medio).cae && R.ritmoFruta(0, -1, 0, medio).cae <= 2500);
  const caida = (v) => R.ritmoFruta(0, -1, 0, medio, v);
  assert.ok(caida('tranquila').cae > caida('rapida').cae && caida('rapida').cae > caida('veloz').cae && caida('tranquila').cada > caida('veloz').cada, 'tres velocidades');
  assert.equal(R.ritmoFruta(0, 0, 0, medio).cada, R.ritmoFruta(1, 0, 0, medio).cada, 'con ventaja, al otro no le caen más frutas');
  assert.ok(R.ritmoFruta(0, 0, 0, medio).cae > R.ritmoFruta(1, 0, 0, medio).cae && R.PAUSA_FRUTA.ayuda < R.PAUSA_FRUTA.igual);
  const [ella, papa, tablet] = [{ ficha: { tipo: 'avatar' } }, { ficha: { tipo: 'imagen' } }, { maquina: true, ficha: { tipo: 'avatar' } }];
  assert.equal(R.jugadorConVentaja([papa, ella]), 1);
  assert.equal(R.jugadorConVentaja([tablet, papa]), 1);
  assert.deepEqual([0, 1].map((i) => R.tiempoDe(R.TIEMPO_TOPO, i, 1)), [1200, 2500]);
  assert.equal(R.tiempoDe(R.TIEMPO_TOPO, 0, -1), R.tiempoDe(R.TIEMPO_TOPO, 1, -1));
});

await prueba('las diferencias: siempre hay las pedidas, se pueden tocar todas y nada se pisa en las escenas', async () => {
  const D = await import('../core/diferencias.js');
  const { ESCENAS } = await import('../ui/mesa/diferencias-escenas.js');
  const { IDS_ESCENAS } = await import('../core/imagenes.js');
  assert.deepEqual(ESCENAS.map((e) => `escena-${e.id}`), IDS_ESCENAS);
  const [ancho, alto] = D.TAMANO_LAMINA;
  for (const e of ESCENAS) {
    const ids = [...e.cosas, ...e.partes].map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
    const sitios = e.cosas.flatMap((c) => [{ id: c.id, x: c.x, y: c.y, r: c.t / 2 }, ...(c.a ? [{ id: c.id, x: c.a[0], y: c.a[1], r: c.t / 2 }] : [])]);
    for (const s of sitios) assert.ok(s.x - s.r >= -4 && s.y - s.r >= -4 && s.x + s.r <= ancho + 4 && s.y + s.r <= alto + 4, `${e.id}/${s.id} se sale`);
    for (const a of sitios) for (const b of sitios) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * 0.86, `${e.id}: ${a.id} pisa a ${b.id}`);
    for (const c of e.cosas) for (const t of c.cambios) assert.ok({ falta: 1, grande: 1, otro: c.otro && c.otro !== c.e, mueve: c.a }[t], `${e.id}/${c.id}: ${t}`);
    for (const sinPartes of [false, true]) for (const n of [3, 4, 5]) for (let k = 0; k < 200; k++) {
      const dif = D.elegirDiferencias(sinPartes ? { ...e, partes: [] } : e, n);
      assert.equal(new Set(dif.map((d) => d.id)).size, n);
      const vistas = new Set();
      for (const d of dif) { // tocando justo en cada sitio se encuentra esa y no otra
        for (const [x, y] of d.puntos) assert.equal(D.diferenciaTocada(dif, vistas, x, y).id, d.id);
        vistas.add(d.id);
      }
      assert.equal(D.diferenciaTocada(dif, vistas, ...dif[0].puntos[0]), null);
    }
  }
});

await prueba('hundir la flota: flotas válidas, disparos y tablet que encuentra todos los barcos', async () => {
  for (const lado of [4, 5, 6]) {
    for (let k = 0; k < 200; k++) {
      const barcos = mesa.flotaAlAzar(lado);
      const todas = barcos.flatMap((b) => b.celdas);
      assert.equal(new Set(todas).size, todas.length, 'los barcos no se pisan');
      assert.deepEqual(barcos.map((b) => b.largo), mesa.FLOTAS[lado]);
      assert.ok(todas.every((x) => x >= 0 && x < lado * lado));
      for (const b of barcos) { // en línea recta y sin salirse del mar
        const filas = new Set(b.celdas.map((x) => Math.floor(x / lado)));
        const cols = new Set(b.celdas.map((x) => x % lado));
        assert.ok(filas.size === 1 || cols.size === 1);
      }
    }
  }
  assert.equal(mesa.casillasDeBarco(4, new Set(), 3, 2, false), null, 'no cabe en horizontal en el borde');
  assert.deepEqual(mesa.casillasDeBarco(4, new Set(), 3, 2, true), [3, 7]);
  assert.equal(mesa.casillasDeBarco(4, new Set([7]), 3, 2, true), null, 'no pisa otro barco');
  const flota = [{ largo: 2, celdas: [0, 1] }, { largo: 1, celdas: [10] }];
  assert.equal(mesa.disparo(flota, new Set(), 5).resultado, 'agua');
  assert.equal(mesa.disparo(flota, new Set(), 0).resultado, 'tocado');
  assert.equal(mesa.disparo(flota, new Set([0]), 1).resultado, 'hundido');
  assert.equal(mesa.disparo(flota, new Set(), 10).resultado, 'hundido');
  assert.ok(!mesa.flotaHundida(flota, new Set([0, 1])) && mesa.flotaHundida(flota, new Set([0, 1, 10])));
  // La tablet acaba siempre, sin repetir casilla; la «lista» necesita menos tiros que la «fácil».
  const media = { facil: 0, lista: 0 };
  for (const nivel of ['facil', 'lista']) {
    for (let k = 0; k < 150; k++) {
      const barcos = mesa.flotaAlAzar(5);
      const tiros = new Set();
      let n = 0;
      while (!mesa.flotaHundida(barcos, tiros)) {
        const tocadas = barcos.flatMap((b) => b.celdas.filter((x) => tiros.has(x) && !b.celdas.every((y) => tiros.has(y))));
        const i = mesa.tiroDeLaTablet(5, tiros, tocadas, nivel);
        assert.ok(!tiros.has(i), 'no repite casilla');
        tiros.add(i);
        n++;
      }
      media[nivel] += n / 150;
    }
  }
  assert.ok(media.lista < media.facil, `lista ${media.lista.toFixed(1)} < fácil ${media.facil.toFixed(1)}`);
  // Los dibujos extra de la app (cupcake, botones…) se reconocen por el nombre del archivo.
  const dib = dibujosDelContenido([]);
  for (const [nombre, emoji] of DIBUJOS_EXTRA) assert.equal(dibujoPorNombre(dib, `${nombre}.png`)?.emoji, emoji, nombre);
  // Ninguno se confunde con una pose de ella, una letra o un tema (iría a otro sitio al subirlo): «tobogan» es una pose reservada.
  const { poseDeArchivo: pose, letraDeArchivo: letra, huecoTemaDeArchivo: hueco } = await import('../core/imagenes.js');
  for (const [nombre] of DIBUJOS_EXTRA) assert.ok(!pose(`${nombre}.png`) && !letra(`${nombre}.png`) && !hueco(`${nombre}.png`), `${nombre} se confunde con otra imagen`);
});

await prueba('juegos en familia: bingo, adivina quién, carrera y puzle', () => {
  const valores = Array.from({ length: 20 }, (_, i) => i + 1);
  const cartones = mesa.cartonesBingo(4, valores, 6, Math.random);
  assert.equal(cartones.length, 4);
  for (const c of cartones) assert.equal(new Set(c).size, 6);
  assert.equal(new Set(cartones.map((c) => [...c].sort().join())).size, 4, 'cartones distintos');
  const cantadas = valores.slice(0, 19);
  assert.equal(mesa.siguienteBola(valores, cantadas), 20);
  assert.equal(mesa.siguienteBola(valores, valores), undefined);
  assert.ok(mesa.cartonLleno([1, 2], [2, 1, 5]) && !mesa.cartonLleno([1, 3], [1]));
  // Los cartones salen ordenados y la línea es una fila completa (como en el bingo de verdad).
  assert.ok(cartones.every((c) => c.every((v, i) => i === 0 || v > c[i - 1])), 'cartones ordenados de menor a mayor');
  assert.deepEqual(mesa.lineasBingo([1, 2, 3, 4, 5, 6], 3), [[1, 2, 3], [4, 5, 6]]);
  assert.equal(mesa.lineaCompleta([1, 2, 3, 4, 5, 6], [5, 4, 6, 1], 3), 1);
  assert.equal(mesa.lineaCompleta([1, 2, 3, 4, 5, 6], [1, 2, 4, 5], 3), -1);

  const ids = new Set(mesa.PERSONAJES_ADIVINA.map((p) => JSON.stringify([p.pelo, p.largo, p.nina, p.comp, p.piel])));
  assert.equal(ids.size, mesa.PERSONAJES_ADIVINA.length, 'no hay dos personajes iguales (siempre se puede adivinar)');
  assert.equal(mesa.personajesAdivina(4).length, 12);
  assert.equal(mesa.personajesAdivina(6).length, 24);
  assert.equal(mesa.PERSONAJES_ADIVINA.filter((p) => p.nina).length, 12, 'mitad niñas, mitad niños');
  // Todos los de cada tablero se descubren en pocas preguntas (4 con 12 personajes; 6 con 24), aunque se pregunte lo mejor posible.
  for (const [cuantas, tope] of [[4, 4], [6, 6], [8, 6]]) {
    const lista = mesa.personajesAdivina(cuantas);
    let peor = 0;
    for (const secreto of lista) {
      let quedan = lista;
      const hechas = [];
      for (let k = 0; k < 12 && quedan.length > 1; k++) {
        const q = mesa.mejorPregunta(quedan, hechas, 'lista');
        hechas.push(q.id);
        quedan = mesa.filtrarAdivina(quedan, q, q.cumple(secreto));
      }
      assert.deepEqual(quedan, [secreto], 'preguntando bien, se llega al secreto');
      peor = Math.max(peor, hechas.length);
    }
    assert.ok(peor <= tope, `con ${lista.length} personajes bastan ${tope} preguntas (hacen falta ${peor})`);
  }
  assert.equal(mesa.mejorPregunta([mesa.PERSONAJES_ADIVINA[6]], [], 'lista'), null);

  // Carrera: un pasillo recto 0-1-2-3-4.
  const vecinos = (c) => [c - 1, c + 1].filter((x) => x >= 0 && x <= 4);
  const alc = mesa.alcanzables(vecinos, 0, 3);
  assert.deepEqual([...alc], [[1, 1], [2, 2], [3, 3]]);
  assert.equal(mesa.jugadaCarrera([0, 1, 2, 3, 4], alc, 'lista'), 3);
  assert.equal(mesa.centroLaberinto(9, 7), 31);
  assert.equal(new Set(mesa.salidasLaberinto(9, 7)).size, 4);

  const piezas = mesa.piezasPuzle(3);
  assert.equal(piezas.length, 9);
  assert.deepEqual(mesa.fondoPieza(piezas[8], 3), [100, 100]);
  assert.deepEqual(mesa.fondoPieza(piezas[1], 3), [50, 0]);
  assert.equal(mesa.siguienteTurno(2, 3), 0);
  assert.deepEqual(mesa.ganadoresPorPuntos([3, 5, 5]), [1, 2]);
});

await prueba('música de ambiente: melodías bien escritas y una por zona', async () => {
  const musica = await import('../core/musica.js');
  const { MELODIAS, ZONAS, MUSICA_POR_DEFECTO, leerPartitura, tiemposDe, frecuencia, melodiaDeZona, zonaDePantalla } = musica;
  assert.equal(Math.round(frecuencia('A4')), 440);
  assert.equal(Math.round(frecuencia('C4')), 262);
  assert.equal(Math.round(frecuencia('Bb4')), 466);
  for (const [id, m] of Object.entries(MELODIAS)) {
    const voz = tiemposDe(m.voz);
    assert.equal(voz, tiemposDe(m.bajo), `${id}: la voz y el bajo duran lo mismo`);
    const segundos = (voz * 60) / m.bpm;
    assert.ok(segundos >= 15 && segundos <= 60, `${id}: una vuelta dura ${segundos.toFixed(0)} s`);
    for (const n of leerPartitura(m.voz)) if (n.frec) assert.ok(n.frec > 250 && n.frec < 1600, `${id}: nota de la melodía fuera de rango (${n.frec.toFixed(0)} Hz)`);
    for (const n of leerPartitura(m.bajo)) if (n.frec) assert.ok(n.frec > 60 && n.frec < 200, `${id}: bajo fuera de rango`);
    assert.ok(m.nombre && m.icono, `${id}: con nombre e icono`);
  }
  const { MUSICA_TEMPORADA, SIN_TEMA } = musica;
  const { IDS_TEMAS } = await import('../core/temporadas.js');
  for (const t of IDS_TEMAS) assert.ok(MELODIAS[MUSICA_TEMPORADA[t]], `tema ${t}: con su melodía`);
  for (const zona of Object.keys(ZONAS)) assert.ok(melodiaDeZona(zona, { musica: true }, { tema: null }), `${zona}: con melodía por defecto`);
  // El mapa sigue al tema de temporada: copos en Navidad, calabazas en Halloween, paseo sin tema.
  assert.equal(melodiaDeZona('mapa', { musica: true }, { tema: 'navidad' }), 'copos');
  assert.equal(melodiaDeZona('mapa', { musica: true }, { tema: 'halloween' }), 'calabazas');
  assert.equal(melodiaDeZona('mapa', { musica: true }, { tema: null }), SIN_TEMA);
  assert.equal(melodiaDeZona('taller', { musica: true, musicaZonas: { taller: 'temporada' } }, { tema: 'verano' }), 'playa');
  assert.equal(melodiaDeZona('mapa', { musica: true, musicaZonas: { mapa: 'copos' } }, { tema: 'verano' }), 'copos');
  // Canción propia: suena si está en la tablet; si se borró, la de la zona por defecto.
  const conCancion = { musica: true, musicaZonas: { taller: 'cancion/abc' } };
  assert.equal(melodiaDeZona('taller', conCancion, { hayCancion: () => true }), 'cancion/abc');
  assert.equal(melodiaDeZona('taller', conCancion, { hayCancion: () => false }), MUSICA_POR_DEFECTO.taller);
  assert.equal(melodiaDeZona('taller', { musica: true, musicaZonas: { taller: 'ninguna' } }), null);
  assert.equal(melodiaDeZona('mapa', { musica: false }), null);
  assert.equal(melodiaDeZona(null, { musica: true }), null);
  const clases = (...c) => ({ contains: (x) => c.includes(x) });
  assert.equal(zonaDePantalla(clases('pantalla', 'inicio')), 'mapa');
  assert.equal(zonaDePantalla(clases('pantalla', 'en-familia', 'mesa-juego')), 'mesa');
  assert.equal(zonaDePantalla(clases('pantalla', 'pintar')), 'taller');
  assert.equal(zonaDePantalla(clases('pantalla', 'sesion')), null, 'nunca mientras aprende');
  assert.equal(zonaDePantalla(clases('pantalla', 'dormir')), null);
});

await prueba('trofeos: cuánto falta para la medalla coincide con lo que la da', async () => {
  const { faltaParaMedalla, completada, resumenDeJuegos } = await import('../core/dificultad.js');
  const d = (desbloqueado, ganadas, maximo = 4) => ({ elegido: 1, desbloqueado, ganadas, maximo });
  const juegos = { elegir: d(3, { 1: 2, 2: 2, 3: 1 }), globos: d(1, { 1: 1 }), memoria: d(3, { 1: 2, 2: 2 }) };
  assert.deepEqual(faltaParaMedalla(juegos), { nivel: 3, total: 3, ganados: 1, faltan: [{ juego: 'memoria', nivel: 3 }, { juego: 'globos', nivel: 1 }] });
  // Si la familia baja el máximo a 2, basta ese nivel.
  assert.deepEqual(faltaParaMedalla({ elegir: d(2, { 1: 2, 2: 1 }, 2) }), { nivel: 2, total: 1, ganados: 1, faltan: [] });
  // La misma cuenta que la medalla: sin nada pendiente ⇔ completada.
  for (const g of [0, 1, 2]) {
    const js = { a: d(3, { 1: 2, 2: 2, 3: 1 }), b: d(3, { 1: 2, 2: 2, 3: g }) };
    assert.equal(faltaParaMedalla(js).faltan.length === 0, completada(resumenDeJuegos(js.a, Object.values(js), 4)));
  }
});

await prueba('diario: junta lo de cada día, olvida lo antiguo y no salta días', async () => {
  const { anotar, diasHasta, DIAS_GUARDADOS } = await import('../core/diario.js');
  let d = anotar({}, '2026-12-22', { tema: 'vocales/a', acierto: true, nuevo: true });
  d = anotar(d, '2026-12-22', { tema: 'vocales/a', acierto: false });
  d = anotar(d, '2026-12-22', { segundos: 300 });
  d = anotar(d, '2026-12-22', { segundos: 200 });
  assert.deepEqual(d, { '2026-12-22': { s: 300, t: { 'vocales/a': [1, 1] }, n: ['vocales/a'], d: [] } });
  for (const f of diasHasta('2027-03-31', 60)) d = anotar(d, f, { segundos: 60 });
  assert.equal(Object.keys(d).length, DIAS_GUARDADOS);
  assert.ok(d['2027-03-31'] && !d['2026-12-22']);
  assert.deepEqual(diasHasta('2027-03-01', 3), ['2027-02-27', '2027-02-28', '2027-03-01']);
  assert.equal(new Set(diasHasta('2027-03-31', 60)).size, 60, 'el cambio de hora no repite ni salta días');
});

await prueba('resumen de la semana: solo 7 días, qué repasar y qué domina', async () => {
  const { resumenSemana } = await import('../core/diario.js');
  const reg = (id, caja, aciertos = 1, fallos = 0) => [id, { id, caja, aciertos, fallos }];
  const regs = new Map([reg('vocales/a', 3), reg('letras/b', 0, 1, 3), reg('letras/c', 1), reg('numeros/6', 0, 0, 4)]);
  const diario = {
    '2026-12-10': { s: 900, t: { 'numeros/6': [0, 4] }, n: ['numeros/6'], d: [] },
    '2026-12-20': { s: 600, t: { 'vocales/a': [2, 0], 'letras/b': [0, 2] }, n: ['letras/b'], d: ['vocales/a'] },
    '2026-12-22': { s: 0, t: { 'letras/b': [1, 1], 'letras/c': [3, 1] }, n: [], d: [] },
  };
  const r = resumenSemana({ diario, regs, fecha: '2026-12-22', segundosHoy: 300 });
  assert.deepEqual([r.minutos, r.diasJugados, r.preguntas, r.aLaPrimera], [15, 2, 10, 6]);
  assert.deepEqual(r.asignaturas, [{ id: 'letras', preguntas: 8 }, { id: 'vocales', preguntas: 2 }]);
  assert.deepEqual([r.nuevos, r.dominados, r.refuerzo], [['letras/b'], ['vocales/a'], ['letras/b']]);
  assert.deepEqual(r.dias.map((d) => d.minutos), [0, 0, 0, 0, 10, 0, 5]);
  // Sin nada esta semana, lo que más le cuesta de siempre.
  assert.deepEqual(resumenSemana({ diario: {}, regs, fecha: '2026-12-22' }).refuerzo, ['numeros/6', 'letras/b']);
});

await prueba('ideas para casa: todas las asignaturas activas y todos sus temas tienen, y sin huecos en el texto', async () => {
  const { IDEAS, ideasPara, nombreTema } = await import('../core/ideas.js');
  const { asignaturas } = await cargarContenido();
  const activas = asignaturas.filter((a) => a.estado === 'activa');
  const bien = (lista, donde) => { assert.ok(lista.length, `sin ideas: ${donde}`); for (const [icono, t] of lista) assert.ok(icono && t && !/undefined|null|NaN|\bde el\b|\ba el\b/.test(t), `${donde}: ${t}`); };
  for (const a of activas) {
    assert.ok(IDEAS[a.id], `la asignatura ${a.id} no tiene ideas en core/ideas.js`);
    bien(IDEAS[a.id].general, a.id);
    for (const it of a.items) { bien(IDEAS[a.id].tema(it), `${a.id}/${it.id}`); assert.ok(nombreTema(a, it)); }
  }
  const r = { refuerzo: ['letras/m', 'letras/b', 'numeros/6', 'nada/x'], asignaturas: [{ id: 'letras' }, { id: 'vocales' }] };
  assert.deepEqual(ideasPara(r, activas).map((i) => i.asignatura), ['letras', 'numeros', 'vocales']);
  assert.notDeepEqual(ideasPara(r, activas, 0), ideasPara(r, activas, 1), '«Otras ideas» debe cambiarlas');
  for (let v = 0; v < 12; v++) assert.equal(ideasPara({}, activas, v).length, 3);
});

await prueba('misiones en casa: las hechas no se repiten si quedan otras, y se cuentan por días', async () => {
  const { ideasPara, IDEAS } = await import('../core/ideas.js');
  const { hechasEn } = await import('../core/misiones.js');
  const { asignaturas } = await cargarContenido();
  const activas = asignaturas.filter((a) => a.estado === 'activa');
  const r = { refuerzo: ['letras/m'], asignaturas: [] };
  const hechas = new Set();
  const total = IDEAS.letras.tema(activas.find((a) => a.id === 'letras').items.find((i) => i.id === 'm')).length;
  for (let k = 0; k < total; k++) {
    const { texto } = ideasPara(r, activas, 5, 3, hechas)[0];
    assert.ok(!hechas.has(texto), `se repite una ya hecha: ${texto}`);
    hechas.add(texto);
  }
  assert.equal(ideasPara(r, activas, 5, 3, hechas).length, 3, 'con todas hechas, se vuelven a proponer');
  const m = ['2026-12-10', '2026-12-16', '2026-12-22'].map((fecha) => ({ fecha }));
  assert.equal(hechasEn(m, '2026-12-22', 7).length, 2);
  assert.equal(hechasEn(m, '2026-12-22', 30).length, 3);
});

await prueba('el trofeo más cercano: el más avanzado y, a igualdad, el que menos le falta; sin empezar, ninguno', async () => {
  const { masCercaDeTrofeo } = await import('../core/dificultad.js');
  const x = (id, hechos, total) => ({ id, tipo: 'copa', hechos, total });
  assert.equal(masCercaDeTrofeo([x('a', 1, 4), x('b', 3, 5), x('c', 0, 1)]).id, 'b');
  assert.equal(masCercaDeTrofeo([x('a', 5, 10), x('b', 1, 2)]).id, 'b');
  assert.equal(masCercaDeTrofeo([x('a', 0, 4), x('b', 0, 0)]), null);
});

await prueba('versión de la app: PR del que sale y si la tablet está al día', async () => {
  const { datosDeCommit, estadoVersion } = await import('../core/version.js');
  assert.deepEqual(datosDeCommit('Merge pull request #36 from uno/rama\n\nBarcos con tus dibujos\n'), { pr: 36, titulo: 'Barcos con tus dibujos' });
  assert.deepEqual(datosDeCommit('Mapa más rápido (#37)\n\n* detalle'), { pr: 37, titulo: 'Mapa más rápido' });
  assert.deepEqual(datosDeCommit('Un cambio suelto'), { pr: null, titulo: 'Un cambio suelto' });
  assert.deepEqual(datosDeCommit(), { pr: null, titulo: '' });
  const a = { version: 'a' };
  const b = { version: 'b' };
  assert.equal(estadoVersion({ instalada: a, publicada: { version: 'a' } }), 'al-dia');
  assert.equal(estadoVersion({ instalada: a, publicada: b }), 'nueva');
  assert.equal(estadoVersion({ instalada: b, publicada: b, reiniciar: true }), 'reiniciar', 'descargada, pero la app abierta es la vieja');
  assert.equal(estadoVersion({ instalada: a, publicada: null }), 'sin-conexion');
  assert.equal(estadoVersion({ instalada: null, publicada: a }), 'local');
});

await prueba('trofeos: medalla al ganar todos los niveles y copa al dominarlo todo, una sola vez', async () => {
  const { trofeosNuevos, trofeosDe } = await import('../core/trofeos.js');
  assert.deepEqual(trofeosNuevos({}, { asignatura: 'letras', completada: false, porcentaje: 40 }), []);
  assert.deepEqual(trofeosNuevos({}, { asignatura: 'letras', completada: true, porcentaje: 40 }), ['medalla']);
  assert.deepEqual(trofeosNuevos({}, { asignatura: 'letras', completada: true, porcentaje: 100 }), ['medalla', 'copa']);
  assert.deepEqual(trofeosNuevos({ 'letras/medalla': '2026-12-08' }, { asignatura: 'letras', completada: true, porcentaje: 100 }), ['copa']);
  assert.deepEqual(trofeosNuevos({ 'letras/medalla': 'x', 'letras/copa': 'y' }, { asignatura: 'letras', completada: true, porcentaje: 100 }), []);
  assert.deepEqual(trofeosNuevos({ 'numeros/medalla': 'x' }, { asignatura: 'letras', completada: true, porcentaje: 0 }), ['medalla'], 'cada asignatura tiene los suyos');
  assert.deepEqual(trofeosDe({ 'letras/copa': 'y' }, 'letras'), [{ tipo: 'medalla', ganado: false }, { tipo: 'copa', ganado: true }]);
});

await prueba('aprende: minilecciones con «mira» y «ahora tú», frases y configuración comprobada', async () => {
  const { escenasLeccion, frasesLeccion, erroresLecciones, nuevasDe, igualdad, frase, objetosLeccion, leccionesDe } = await import('../core/lecciones.js');
  const comun = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../content/comun.json', import.meta.url), 'utf8'));
  // Contar: primero la app pone los dibujos de uno en uno; después ella cuenta cada número de «practica».
  const contar15 = { id: 'x', tipo: 'contar', hasta: 5, practica: [3, 5], decir: 'Hola', icono: { tipo: 'texto', valor: '1-5' } };
  assert.deepEqual(escenasLeccion(contar15).map((e) => e.modo), ['mira', 'tu', 'tu']);
  assert.deepEqual(escenasLeccion(contar15)[1], { modo: 'tu', tipo: 'contar', base: 0, n: 3 });
  // Con base 10: «diez y tres: trece» (así se entienden los números del 11 al 20).
  const decenas = { ...contar15, base: 10, hasta: 20, practica: [12] };
  assert.ok(frasesLeccion(decenas, comun).includes('Diez y tres: trece.'));
  assert.ok(frasesLeccion(decenas, comun).includes('Aquí hay diez.'));
  // Sumar, restar y comparar: el primer ejemplo lo hace la app, los demás ella.
  const sumar = { id: 's', tipo: 'sumar', ejemplos: [[2, 1], [1, 2]], decir: 'Sumar es juntar.', icono: { tipo: 'texto', valor: '1+1' } };
  assert.deepEqual(escenasLeccion(sumar).map((e) => [e.modo, e.total]), [['mira', 3], ['tu', 3]]);
  assert.deepEqual(igualdad(comun, escenasLeccion(sumar)[0]), { partes: [2, '+', 1, '=', 3], frase: 'Dos más uno son tres.' });
  assert.equal(igualdad(comun, { tipo: 'restar', a: 4, b: 2, resto: 2 }).frase, 'Cuatro menos dos son dos.');
  assert.equal(escenasLeccion({ tipo: 'comparar', ejemplos: [[2, 5]] })[0].mayor, 'b');
  assert.equal(frase(comun, 'aprendeHay', { numero: 12 }), '¡Hay doce!');
  // Sin errores en las lecciones de verdad; y los errores típicos se detectan.
  assert.deepEqual(erroresLecciones({ juegos: ['calcular'], aprende: { lecciones: [sumar] } }), []);
  assert.equal(erroresLecciones({ juegos: [], aprende: { lecciones: [{ ...sumar, ejemplos: [[9, 5], [1, 1]] }] } }).length, 1, 'suma de más de 10');
  assert.equal(erroresLecciones({ juegos: [], aprende: { lecciones: [{ ...contar15, practica: [] }] } }).length, 1, 'contar sin práctica');
  assert.equal(erroresLecciones({ juegos: [], aprende: { lecciones: [sumar, sumar] } }).length, 1, 'lección repetida');
  assert.equal(erroresLecciones({ juegos: [], aprende: { lecciones: [{ ...sumar, juego: 'calcular' }] } }).length, 1, 'juego que no es de la asignatura');
  // Lecciones nuevas: las que aún no ha visto (para que la baldosa «Aprende» lata).
  const asig = { id: 'numeros', aprende: { lecciones: [contar15, { ...contar15, id: 'y' }] } };
  assert.deepEqual(nuevasDe({ 'numeros/x': 1 }, asig).map((l) => l.id), ['y']);
  assert.deepEqual(nuevasDe({}, { id: 'letras' }), []);
  assert.deepEqual(objetosLeccion({ calcular: { objetos: ['🍓', '🧁'] } }), ['🍓', '🧁']);
  const { asignaturas } = await (await import('./comun.mjs')).cargarContenido();
  for (const a of asignaturas) assert.deepEqual(erroresLecciones(a), [], a.id);
  assert.ok(asignaturas.find((a) => a.id === 'numeros').aprende.lecciones.length >= 3, 'números: 1-5, 6-10, 11-20');
  assert.ok(asignaturas.find((a) => a.id === 'calculo').aprende.lecciones.length >= 2, 'cálculo: sumar y restar');
  // Letras, sílabas y palabras: los datos salen de los ítems de la asignatura.
  const vocales = asignaturas.find((a) => a.id === 'vocales');
  const la = { id: 'la-a', tipo: 'letra', letra: 'a', con: ['e', 'o'], decir: 'x', icono: { tipo: 'texto', valor: 'A' } };
  const [mira, tu] = escenasLeccion(la, vocales);
  assert.deepEqual([mira.modo, mira.ejemplos.length, tu.modo, tu.otros.map((o) => o.decir)], ['mira', 3, 'tu', ['e', 'o']]);
  const fLetra = frasesLeccion(la, comun, vocales);
  assert.ok(fLetra.includes('Esta es la a.') && fLetra.includes('Elefante empieza por la e.'), 'frases de la letra');
  assert.equal(erroresLecciones({ items: vocales.items, juegos: [], aprende: { lecciones: [{ ...la, con: ['zz'] }] } }).length, 1, 'letra de «con» que no existe');
  const silabas = asignaturas.find((a) => a.id === 'silabas-lectura');
  const conM = escenasLeccion({ tipo: 'silabas', consonante: 'M' }, silabas);
  assert.deepEqual(conM.map((e) => [e.modo, e.silabas.map((x) => x.decir).join(' ')]), [['mira', 'ma me'], ['tu', 'ma me mi mo mu']]);
  assert.equal(erroresLecciones({ items: silabas.items, juegos: [], aprende: { lecciones: [{ ...la, tipo: 'silabas', consonante: 'Q' }] } }).length, 1, 'consonante sin sílabas');
  const palabras = asignaturas.find((a) => a.id === 'palabras');
  const trozos = { id: 't', tipo: 'palabra', palabras: ['gato', 'tomate'], decir: 'x', icono: { tipo: 'emoji', valor: '🐱' } };
  assert.deepEqual(escenasLeccion(trozos, palabras).map((e) => [e.modo, e.silabas.join('-')]), [['mira', 'ga-to'], ['tu', 'to-ma-te']]);
  assert.ok(frasesLeccion(trozos, comun, palabras).includes('Juntos: ¡tomate!'));
  assert.equal(erroresLecciones({ items: palabras.items, juegos: [], aprende: { lecciones: [{ ...trozos, palabras: ['gato'] }] } }).length, 1, 'una sola palabra');
  for (const id of ['vocales', 'letras', 'silabas-lectura', 'palabras']) assert.ok(leccionesDe(asignaturas.find((a) => a.id === id)).length >= 3, `${id}: lecciones`);
  // Formas y colores, series y «¿cuál sobra?».
  const fc = asignaturas.find((a) => a.id === 'formas-colores');
  const [mc, tc] = escenasLeccion({ tipo: 'color', color: 'rojo', con: ['amarillo', 'azul'] }, fc);
  assert.deepEqual([mc.modo, mc.ejemplos.length, tc.modo, tc.otros.length, tc.color], ['mira', 2, 'tu', 2, '#e53935']);
  assert.ok(frasesLeccion({ id: 'c', tipo: 'color', color: 'rojo', decir: 'x', icono: { tipo: 'color', valor: '#f00' } }, comun, fc).includes('La fresa es de color rojo.'));
  const [mf, tf] = escenasLeccion({ tipo: 'forma', forma: 'circulo' }, fc);
  assert.deepEqual([mf.modo, tf.modo, tf.otras.length, tf.decir], ['mira', 'tu', 2, 'el círculo'], 'sin «con», toma las dos formas siguientes');
  assert.equal(erroresLecciones({ items: fc.items, juegos: [], aprende: { lecciones: [{ id: 'x', tipo: 'color', color: 'circulo', decir: 'x', icono: { tipo: 'texto', valor: 'x' } }] } }).length >= 1, true, 'un color que no es color');
  const lg = asignaturas.find((a) => a.id === 'logica');
  const ser = escenasLeccion({ tipo: 'serie', series: ['AB', 'AAB'] }, lg);
  assert.deepEqual(ser.map((e) => [e.modo, e.patron]), [['mira', 'AB'], ['tu', 'AAB']]);
  const { serieDe, letrasDe } = await import('../core/lecciones.js');
  assert.deepEqual(serieDe('AAB'), ['A', 'A', 'B', 'A', 'A', 'B', 'A']);
  assert.deepEqual(letrasDe('ABAC'), ['A', 'B', 'C']);
  assert.equal(erroresLecciones({ ...lg, aprende: { lecciones: [{ id: 'x', tipo: 'serie', series: ['AA', 'AB'], decir: 'x', icono: { tipo: 'texto', valor: 'x' } }] } }).length, 1, 'serie con una sola letra');
  const sob = escenasLeccion({ tipo: 'intruso', grupos: ['frutas', 'animales'] }, lg);
  assert.deepEqual(sob.map((e) => [e.modo, e.grupo.id]), [['mira', 'frutas'], ['tu', 'animales']]);
  assert.ok(frasesLeccion({ id: 'i', tipo: 'intruso', grupos: ['frutas', 'animales'], decir: 'x', icono: { tipo: 'texto', valor: 'x' } }, comun, lg).includes('Todos son frutas.'));
  assert.equal(erroresLecciones({ ...lg, aprende: { lecciones: [{ id: 'x', tipo: 'intruso', grupos: ['frutas', 'noexiste'], decir: 'x', icono: { tipo: 'texto', valor: 'x' } }] } }).length, 1, 'grupo que no existe');
  assert.ok(leccionesDe(fc).length >= 7 && leccionesDe(lg).length >= 3, 'formas, colores y lógica tienen lecciones');
});

await prueba('lista de grabaciones compacta: se lee igual que la original (también prefijos de más de 35 letras)', async () => {
  const ids = ['a', 'abeja', 'abeja-empieza-por-la-a', 'ahi-no', 'b', 'uno-dos-tres-cuatro-cinco-seis-siete-ocho', 'uno-dos-tres-cuatro-cinco-seis-siete-ocho-nueve', 'z'];
  const texto = comprimirLista([...ids].reverse());
  assert.deepEqual(leerLista(texto), ids);
  assert.ok(texto.length < ids.join('\n').length, 'ocupa menos');
  assert.deepEqual(leerLista(''), []);
});

await prueba('cuerpo humano y emociones: figuras con piezas únicas, caras completas y lecciones válidas', async () => {
  const { FIGURAS, IDS_FIGURAS, EMOCIONES_CARA, SLOTS_CARA, TROZOS_CARA } = await import('../ui/cuerpo.js');
  const { escenasLeccion, erroresLecciones, leccionesDe } = await import('../core/lecciones.js');
  const { readFile } = await import('node:fs/promises');
  const ch = JSON.parse(await readFile(new URL('../content/infantil-4/cuerpo-humano.json', import.meta.url)));
  const ce = JSON.parse(await readFile(new URL('../content/infantil-4/cuerpo-emociones.json', import.meta.url)));
  assert.deepEqual([...IDS_FIGURAS].sort(), ['huesos', 'musculos', 'organos']);
  const { IDS_CARAS } = await import('../core/imagenes.js');
  assert.deepEqual(IDS_CARAS, ['base', ...Object.keys(EMOCIONES_CARA)], 'una imagen de carita por emoción, más la base');
  for (const it of ch.items) {
    assert.ok(FIGURAS[it.figura]?.piezas[it.pieza], `${it.id}: su pieza existe en la figura ${it.figura}`);
    assert.ok(it.ejemplos?.[0]?.emoji && it.ejemplos[0].palabra, `${it.id}: tiene para qué sirve`);
  }
  assert.equal(new Set(ch.items.map((i) => i.id)).size, ch.items.length, 'ids únicos');
  for (const f of IDS_FIGURAS) assert.ok(ch.items.filter((i) => i.figura === f).length >= 3, `${f}: al menos 3 piezas para jugar`);
  for (const it of ce.items.filter((i) => i.cara)) {
    assert.ok(EMOCIONES_CARA[it.cara], `${it.id}: tiene su cara`);
    for (const slot of SLOTS_CARA) assert.ok(TROZOS_CARA[slot][EMOCIONES_CARA[it.cara][slot]] || EMOCIONES_CARA[it.cara][slot], `${it.id}: trozo ${slot}`);
  }
  assert.deepEqual(erroresLecciones(ch), [], 'lecciones del cuerpo válidas');
  assert.deepEqual(erroresLecciones(ce), [], 'lecciones de emociones válidas');
  const l = leccionesDe(ch).find((x) => x.tipo === 'pieza');
  const esc = escenasLeccion(l, ch);
  assert.equal(esc[0].modo, 'mira');
  assert.ok(esc.length >= 3 && esc.slice(1).every((e) => e.modo === 'tu'), 'una para mirar y varias para tocar');
});

await prueba('acierto: un fallo solo se perdona si había 4 cosas o más donde elegir', async () => {
  const { sabido } = await import('../core/acierto.js');
  assert.ok(sabido(0, 2) && sabido(1, 4) && !sabido(1, 3) && !sabido(1, 2) && !sabido(2, 6));
});

await prueba('repaso: todo ítem se puede preguntar él solo, y lo que ningún juego sabe preguntar no entra en el plan', async () => {
  const { sePuedePreguntar } = await import('../games/indice.js');
  const { asignaturas } = await cargarContenido();
  const activas = asignaturas.filter((a) => a.estado === 'activa');
  for (const a of activas) for (const it of a.items) assert.ok(sePuedePreguntar(a, it), `${a.id}/${it.id}: ningún juego lo pregunta (nunca se podría dominar)`);
  const plan = planRepaso(activas, new Map(), 5, { sirve: (a, it) => it.id !== activas[0].items[0].id });
  assert.ok(plan.length && plan.every((x) => x.item.id !== activas[0].items[0].id));
});

await prueba('niveles: todos los niveles de todos los juegos se pueden ganar', async () => {
  const { juegosDe } = await import('../games/indice.js');
  const { asignaturas } = await cargarContenido();
  for (const a of asignaturas.filter((x) => x.estado === 'activa')) for (const j of juegosDe(a)) for (let n = 1; n <= 4; n++) {
    const plan = planDeJuego(a, j, new Map(), { opciones: opcionesDeNivel(n, !!a.suave), preguntas: 5 });
    assert.ok(plan.length >= 1, `${a.id}/${j.id} nivel ${n}: sin preguntas`);
    assert.ok(esVictoria(plan.map(() => ({ acierto: true })), Math.min(3, plan.length)), `${a.id}/${j.id} nivel ${n}: no se puede ganar`);
  }
});

await prueba('memoria: las parejas de relleno hacen distintos los niveles y no son preguntas', async () => {
  const { rellenoDe, PAREJAS_POR_NIVEL } = await import('../games/memoria.js');
  const vocales = await leerJSON('content/infantil-4/vocales.json');
  assert.equal(rellenoDe(vocales).length + vocales.items.length, PAREJAS_POR_NIVEL[5], 'Vocales llega a 15 parejas');
  for (const id of ['formas-colores', 'cuerpo-emociones']) {
    const a = await leerJSON(`content/infantil-4/${id}.json`);
    assert.ok(rellenoDe(a).length >= 6 && rellenoDe(a).every((r) => r.item.id.startsWith('relleno-') && r.decir && r.visual), id);
  }
});

await prueba('«fuera» solo se compara con «dentro» (arriba o al lado también es fuera)', async () => {
  const { rivalesDe } = await import('../games/escenas.js');
  const a = await leerJSON('content/infantil-4/nociones-espaciales.json');
  const it = (id) => a.items.find((x) => x.id === id);
  assert.deepEqual(rivalesDe(a, it('fuera')).map((x) => x.id), ['dentro']);
  assert.ok(!rivalesDe(a, it('dentro')).some((x) => x.id === 'fuera') && !rivalesDe(a, it('arriba')).some((x) => x.id === 'fuera'));
});

await prueba('copia: se revisa entera antes de tocar nada; las antiguas valen y las dañadas no', async () => {
  const { revisarCopia } = await import('../core/copia.js');
  const formato = 'estrellitas-copia';
  const reg = { id: 'vocales/a', asignatura: 'vocales', item: 'a', caja: 2 };
  const buena = { formato, version: 1, progreso: [reg, { id: 'roto' }], estado: { estrellas: 7 } };
  const r = revisarCopia(buena);
  assert.deepEqual([r.progreso.length, r.estrellas, r.imagenes, r.progreso[0].aciertos], [1, 7, null, 0]);
  for (const mala of [null, [], {}, { ...buena, estado: null }, { ...buena, estado: [] }, { ...buena, progreso: 'x' }, { ...buena, progreso: [{ id: 'roto' }] }, { ...buena, version: 99 }]) {
    assert.throws(() => revisarCopia(mala));
  }
});

await prueba('guardar en serie: sumar estrellas a la vez no pierde ninguna y comprar gasta y desbloquea junto', async () => {
  const { sumarEstrellas, estrellas, comprar, desbloqueados } = await import('../core/tienda.js');
  const { CATALOGO } = await import('../core/avatar.js');
  const antes = await estrellas();
  await Promise.all(Array.from({ length: 20 }, () => sumarEstrellas(1)));
  assert.equal(await estrellas(), antes + 20);
  const barato = Object.values(CATALOGO).flatMap((c) => c.opciones).filter((o) => o.precio).sort((x, y) => x.precio - y.precio)[0];
  await sumarEstrellas(barato.precio);
  const tenia = await estrellas();
  const dos = await Promise.all([comprar(barato.id), comprar(barato.id)]);
  assert.equal(await estrellas(), tenia - barato.precio, 'dos toques seguidos no cobran dos veces');
  assert.ok(dos[0] && (await desbloqueados()).has(barato.id));
});

await prueba('pintar: el borrador guarda los trazos redondeados y los sellos de la familia por su clave', async () => {
  const { trazosParaGuardar, trazosGuardados } = await import('../ui/pintar.js');
  const trazos = [{ color: '#f00', grosor: 10, goma: false, puntos: [[1.23456, 2.34567, 0.98765]] }, { sello: '⭐', x: 1, y: 2, tam: 50 },
    { sello: 'blob:a', x: 1, y: 2, tam: 50 }, { sello: 'blob:sin-clave', x: 1, y: 2, tam: 50 }];
  const g = trazosParaGuardar(trazos, (u) => (u === 'blob:a' ? 'favoritos/x' : null));
  assert.deepEqual(g[0].puntos, [[1.2, 2.3, 0.99]]);
  assert.equal(g.length, 3);
  assert.ok(!JSON.stringify(g).includes('blob:'));
  assert.equal(trazosGuardados(g, () => 'blob:b')[2].sello, 'blob:b');
  assert.equal(trazosGuardados(g, () => null).length, 2, 'si la imagen ya no está, el sello se quita');
  assert.deepEqual(trazosGuardados(undefined), []);
});

await prueba('contracciones: «Le toca al gatito»', async () => {
  const { contraer } = await import('../core/frases.js');
  assert.equal(contraer('Le toca a el gatito.'), 'Le toca al gatito.');
  assert.equal(contraer('Le toca a la ranita.'), 'Le toca a la ranita.');
});

await prueba('reino: paradas, joyas, niveles y guardado', async () => {
  const r = await import('../core/reino.js');
  const { POSES_YO, poseDeArchivo, IDS_REINO, IDS_FONDOS_REINO } = await import('../core/imagenes.js');
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(r.joyasDe), [0, 1, 1, 2, 3, 4, 5]);
  assert.deepEqual(r.objetosDe(6), Object.keys(r.OBJETOS));
  assert.deepEqual([0, 1, 2, 3, 50].map(r.nivelReino), [1, 2, 3, 4, 4]);
  for (const malo of [undefined, null, {}, { hechas: 'x', aventuras: -2 }, { hechas: 99 }]) assert.ok(r.sanear(malo).hechas <= 6 && r.sanear(malo).aventuras === 0);
  for (const p of r.PARADAS) assert.ok(r.fraseAbre(p.id) && r.FRASES[p.id], `faltan frases de ${p.id}`);
  assert.equal(r.SITIOS.length, r.PARADAS.length + 1);
  for (const id of [...IDS_REINO, ...IDS_FONDOS_REINO]) assert.equal(poseDeArchivo(`${id}.png`), id);
  assert.equal(new Set(POSES_YO.map((x) => x.id)).size, POSES_YO.length, 'ids de imagen repetidos');
  assert.deepEqual(r.sanear({ hechas: 2, aventuras: 1 }), { hechas: 2, prueba: 0, aventuras: 1 }, 'lo guardado antes de haber pruebas sigue valiendo');
  assert.equal(r.sanear({ hechas: 1, prueba: 9 }).prueba, r.PRUEBAS - 1);
  assert.equal(r.sanear({ hechas: 6, prueba: 2 }).prueba, 0);
  // Guardado: solo avanza la parada que toca y tras ganar todas sus pruebas; el castillo suma una aventura y empieza limpia.
  const parada = async (i) => { let e; for (let k = 0; k < r.PRUEBAS; k++) e = await r.ganarPrueba(i); return e; };
  await r.empezarDeNuevo();
  const { aventuras } = await r.leerReino();
  assert.equal((await parada(3)).hechas, 0, 'no se puede saltar');
  assert.deepEqual(await r.ganarPrueba(0), { hechas: 0, prueba: 1, aventuras }, 'una prueba se guarda, pero no basta para seguir');
  await r.empezarDeNuevo();
  assert.equal((await r.leerReino()).prueba, 0);
  for (let i = 0; i < 3; i++) await parada(i);
  assert.equal((await parada(0)).hechas, 3, 'repetir una hecha no cambia nada');
  assert.equal((await r.terminarAventura()).aventuras, aventuras, 'sin las 6 paradas no se termina');
  for (let i = 3; i < 6; i++) await parada(i);
  assert.deepEqual(await r.terminarAventura(), { hechas: 0, prueba: 0, aventuras: aventuras + 1 });
});

await prueba('reino: todos los retos de todos los niveles se pueden ganar y cada prueba es más difícil', async () => {
  const { retoDe: retoModo, MODOS_REINO, dificultadReino, NIVELES_REINO, PRUEBAS, PARADAS } = await import('../core/reino.js');
  const { mejorLaberinto } = await import('../games/laberinto.js');
  assert.deepEqual([[1, 0], [1, 3], [4, 0], [4, 3], [9, 9]].map(([n, k]) => dificultadReino(n, k)), [1, 4, 4, 7, 7]);
  for (let n = 1; n <= NIVELES_REINO; n++) for (let k = 0; k < PRUEBAS; k++) {
    const [s, m, d] = ['suave', 'normal', 'dificil'].map((x) => dificultadReino(n, k, x));
    assert.ok(s >= 1 && s <= m && m <= d && d <= 7 && (m === 1 || s < m) && (m === 7 || d > m), `suave < normal < difícil (${n}, ${k}): ${s} ${m} ${d}`);
  }
  assert.deepEqual(Object.keys(MODOS_REINO), ['suave', 'normal', 'dificil']);
  const tipos = new Set();
  for (const modo of Object.keys(MODOS_REINO)) for (let n = 1; n <= NIVELES_REINO; n++) for (let k = 0; k < PRUEBAS; k++) for (let v = 0; v < 30; v++) {
    const retoDe = (id, nivel, prueba) => retoModo(id, nivel, prueba, Math.random, modo);
    for (const p of PARADAS) tipos.add(`${p.id}/${retoDe(p.id, n, k).tipo}`);
    const j = retoDe('jardin', n, k);
    assert.ok(j.rondas.every((r) => r.length >= 3 && r.every((f) => f >= 0 && f < j.flores)) && !/(\d),\1,\1/.test(j.rondas.at(-1).join()));
    assert.deepEqual(j.rondas[1].slice(0, j.rondas[0].length), j.rondas[0], 'la melodía crece');
    for (const o of j.ordenes) assert.ok(new Set(o).size === j.flores && o.every((x, i) => x !== i), 'todas las flores cambian de sitio');
    const b = retoDe('baile', n, k);
    if (b.tipo === 'sombras') {
      assert.deepEqual([...b.cosas].sort(), [...b.sombras].sort());
      assert.ok(new Set(b.cosas).size === b.cosas.length && b.cosas.length >= 5 && b.cosas.length <= 8 && b.giros.length === b.cosas.length);
    } else for (const r of b.rondas) {
      assert.deepEqual([...r.quedan, r.falta].sort(), [...r.cosas].sort());
      assert.ok(r.opciones.length >= 3 && r.opciones.filter((x) => x === r.falta).length === 1 && !r.opciones.some((x) => r.quedan.includes(x)), 'solo una opción falta y las demás no estaban');
    }
    const p = retoDe('picnic', n, k);
    for (const x of p.pedido) assert.ok(p.mesa.filter((f) => f === x.fruta).length > x.cuantas, 'tiene que sobrar fruta en la mesa: contar es el reto');
    assert.ok(p.mesa.some((f) => !p.pedido.some((x) => x.fruta === f)), 'hay que poder elegir');
    assert.ok(p.mesa.length <= 14 && new Set(p.pedido.map((x) => x.fruta)).size === p.pedido.length);
    for (const r of retoDe('lago', n, k).rondas) {
      if (r.reflejos) {
        const cuentas = {};
        r.reflejos.forEach((x) => { cuentas[x.e + x.como] = (cuentas[x.e + x.como] || 0) + 1; });
        assert.deepEqual([r.reflejos.length, Object.values(cuentas).filter((c) => c === 2).length, Math.max(...Object.values(cuentas)), r.iguales.length], [r.espejos, 1, 2, 2], 'una sola pareja igual');
      } else assert.ok(r.cual >= 0 && r.cual < r.espejos && (r.tipo !== 'otro') === (r.igual === r.distinto));
    }
    const t = retoDe('torre', n, k);
    if (t.tipo === 'girar') assert.ok(t.giros.length === t.lado ** 2 && t.giros.filter(Boolean).length >= 7 && t.giros.every((g) => g >= 0 && g < 4));
    else assert.ok(new Set(t.orden).size === t.lado ** 2 && t.orden.every((x, i) => x !== i));
    const d = retoDe('dragon', n, k);
    if (d.tipo === 'laberinto') { if (!v) assert.ok(mejorLaberinto(d.cols, d.filas, Math.random, 4, 0.35).solucion.length > d.cols); }
    else assert.ok(d.manos.length >= 6 && d.manos.every(([a, c]) => a < 3 && c >= 3));
  }
  assert.equal(tipos.size, 11, 'dos tipos de reto por parada (el jardín, uno que cambia de sitio)');
});

await prueba('pegatinas de aventura: una por aventura terminada, aparte de las de las sesiones', async () => {
  const { PAGINA_AVENTURAS, pegatinasDeAventura, pegatinaDeAventura } = await import('../core/coleccion.js');
  assert.equal(PAGINA_AVENTURAS.pegatinas.length, 12);
  assert.ok(PAGINA_AVENTURAS.pegatinas.every((x) => !TODAS.some((y) => y.id === x.id)), 'no se regalan en las sesiones');
  assert.deepEqual([0, 1, 12, 40].map((n) => pegatinasDeAventura(n).length), [0, 1, 12, 12]);
  assert.deepEqual([pegatinaDeAventura(1).id, pegatinaDeAventura(12).id, pegatinaDeAventura(13)], ['aventura-1', 'aventura-12', null]);
});

await prueba('dibujos que se llaman como una imagen de ella: con «dibujo-» delante van al dibujo', async () => {
  const { poseDeArchivo, dibujoPorNombre, dibujosDelContenido } = await import('../core/imagenes.js');
  const { asignaturas } = await cargarContenido();
  const dibujos = dibujosDelContenido(asignaturas);
  for (const n of ['pie', 'mochila']) {
    assert.equal(poseDeArchivo(`${n}.png`), n);
    assert.equal(poseDeArchivo(`dibujo-${n}.png`), null);
    assert.ok(dibujoPorNombre(dibujos, `dibujo-${n}.png`)?.nombres.has(n), n);
  }
});

// --- Cuentos (core/cuentos.js y ui/cuentos/)
{
  const c = await import('../core/cuentos.js');
  const { readdir: leerDir, readFile: leerArchivo } = await import('node:fs/promises');
  for (const cuento of c.CUENTOS) {
    const { ESCENAS } = await cuento.modulo(), carpeta = new URL(`../cuentos/${cuento.id}/`, import.meta.url);
    const [archivos, voces, cajas] = [await leerDir(carpeta), await leerDir(new URL('voz/', carpeta)), JSON.parse(await leerArchivo(new URL(cuento.cajas || 'cajas.json', carpeta), 'utf8'))];
    await prueba(`cuento ${cuento.id}: cada escena tiene sus dibujos, sus sitios y sus voces`, () => {
      assert.equal(ESCENAS.length, cuento.escenas);
      const dichas = ESCENAS.flatMap(([, n]) => n), dos = cuento.id === 'cerditos' ? [92] : []; // «sopla tú también» se dice en la casa de paja y en la de madera
      assert.deepEqual([...dichas.filter((n) => !dos.includes(n)), ...dos].sort((a, b) => a - b), cuento.frases.map((_, i) => i + 1), 'cada frase, en una sola escena');
      for (const [e] of ESCENAS) for (const n of e.imgs) { assert.ok(archivos.includes(`${n}.webp`), n); assert.ok(n.endsWith('-fondo') || cajas[n], `sin sitio: ${n}`); }
      for (let n = 1; n <= cuento.frases.length; n++) assert.ok(voces.includes(`${n}.mp3`), `voz ${n}`);
      for (let n = 1; n <= cuento.minis; n++) assert.ok(archivos.includes(`mini-${n}.webp`));
      for (let n = 1; n <= cuento.escenas; n++) assert.ok(archivos.includes(`${c.archivoPagina(cuento, n)}.webp`), `página ${n}`);
      cuento.pegatinas.forEach((_, i) => assert.ok(archivos.includes(`${c.archivoPeg(cuento, i)}.webp`), `pegatina ${i + 1}`));
      for (const [n, x] of Object.entries(cajas)) if (x.de) assert.ok(archivos.includes(`${x.de}.webp`) && x.caja.length === 4 && archivos.includes(`${n}.webp`), `${n}: es ${x.de} con un trozo`);
      for (const n of Object.values(cuento.caras)) assert.ok(archivos.includes(`cara-${n}.webp`));
      for (const [q, t, p] of cuento.frases) assert.ok(q in c.TONOS && t && p >= 0);
      assert.ok(!archivos.some((a) => /\.(m4a|wav|ogg)$/.test(a)));
    });
    await prueba(`cuento ${cuento.id}: dónde se quedó y juegos del final`, () => {
      const total = cuento.antes ? { total: cuento.escenas } : {}; let e = { escena: 0, veces: 0, vistas: [] }; // `total` solo lo lleva el que se ha alargado
      for (let n = 0; n < cuento.escenas; n++) e = c.avanzar(cuento, e, n);
      assert.deepEqual(e, { escena: 0, veces: 1, vistas: [] }, 'al acabar vuelve al principio y cuenta uno más');
      // Ir a cualquier página: solo cuenta al haberlas visto todas, en el orden que sea.
      e = c.avanzar(cuento, e, cuento.escenas - 1);
      assert.deepEqual(e, { escena: 0, veces: 1, vistas: [cuento.escenas - 1] }, 'saltar al final no es contarlo entero');
      for (let n = cuento.escenas - 2; n >= 0; n--) e = c.avanzar(cuento, e, n);
      assert.deepEqual(e, { escena: 1, veces: 2, vistas: [] });
      for (let k = 0; k < 200; k++) {
        const r = c.retoOrdenar(cuento, 3 + (k % 3));
        assert.deepEqual([...r.mesa].sort((a, b) => a - b), r.orden);
        assert.notDeepEqual(r.mesa, r.orden, 'nunca sale ya ordenado');
        const q = c.retoQuien(cuento, 5);
        assert.equal(new Set(q.map((x) => x.frase)).size, 5, 'sin repetir frase');
        assert.equal(new Set(q.map((x) => x.quien)).size, 5, 'los cinco personajes');
        for (const x of q) { assert.equal(cuento.frases[x.frase - 1][0], x.quien); assert.equal(new Set(x.caras).size, 3); assert.ok(x.caras.includes(x.quien)); }
      }
    });
    await prueba(`cuento ${cuento.id}: la grabación de la familia se reconoce por su número`, () => {
      const n = cuento.frases.length;
      assert.deepEqual(['7.m4a', 'frase 07.mp3', `${n}.wav`, 'Lobo_36.ogg'].map((a) => c.fraseDeArchivo(cuento, a)), [7, 7, n, 36]);
      assert.deepEqual(['PTT-20261223-WA0004.opus', 'grabacion.m4a', '0.mp3', `${n + 1}.mp3`, '3 (1).m4a'].map((a) => c.fraseDeArchivo(cuento, a)), [null, null, null, null, null], 'si no está claro, no se adivina');
      assert.equal(c.palabraLimpia('¡Ñam!'), 'ñam');
    });
  }
  // Los cuentos a medio montar: lo que ya está montado tiene sus dibujos y sus voces, y no se publican ni salen en la librería.
  for (const cuento of c.EN_OBRAS) await prueba(`cuento en obras ${cuento.id}: lo montado está entero, y no se publica`, async () => {
    const { ESCENAS } = await cuento.modulo(), carpeta = new URL(`../cuentos/${cuento.id}/`, import.meta.url), [archivos, voces, cajas] = [await leerDir(carpeta), await leerDir(new URL('voz/', carpeta)), JSON.parse(await leerArchivo(new URL('cajas.json', carpeta), 'utf8'))];
    assert.ok(!c.CUENTOS.includes(cuento) && ESCENAS.length === cuento.escenas); const dichas = ESCENAS.flatMap(([, n]) => n); assert.equal(new Set(dichas).size, dichas.length, 'cada frase, en una sola escena');
    for (const n of dichas) { assert.ok(voces.includes(`${n}.mp3`), `voz ${n}`); assert.ok(cuento.frases[n - 1][0] in c.TONOS); }
    for (const [e] of ESCENAS) for (const n of e.imgs) assert.ok(archivos.includes(`${n}.webp`) && cajas[n], n);
    assert.match(await leerArchivo(new URL('preparar-publicacion.mjs', import.meta.url), 'utf8'), /EN_OBRAS/);
  });
  await prueba('Hansel y Gretel: por el bosque de noche se llega a todas partes', async () => {
    // El laberinto: se llega a todas partes, hay caminos sin salida y no se pasa por fuera
    const { red, lejania } = await import('../ui/cuentos/laberinto.js'), R = red(), { d } = lejania(R, R.de.entrada); assert.equal(d.size, R.p.length); assert.ok(R.v.filter((v) => v.length === 1).length >= 4, 'la entrada, la salida y dos caminos que no llevan a ningún sitio'); assert.ok(R.p.every(([x, y]) => x > 0 && x < 3110 && y > 180 && y < 1300));
  });
  await prueba('cuentos: pegatinas según las veces que los ha acabado, y lo guardado antes de poder ir a una página sigue valiendo', async () => {
    const bd = await import('../core/db.js'), [a, b] = c.CUENTOS, antes = await bd.leer('estado', 'cuentos');
    await bd.escribir('estado', { [a.id]: { escena: 3, veces: 5 }, [b.id]: { escena: 0, veces: 1, vistas: [9, 9, -1, 'x', 99] } }, 'cuentos');
    assert.deepEqual(await c.leerCuento(a), { escena: 3, veces: 5, vistas: [0, 1, 2], total: 15 });
    // Caperucita pasó de 10 a 15 escenas: lo de antes sigue en su sitio, las nuevas quedan por ver y las veces no se tocan.
    const pasa = async (g) => { await bd.escribir('estado', { [a.id]: g }, 'cuentos'); return c.leerCuento(a); };
    assert.deepEqual(await pasa({ escena: 9, veces: 2, vistas: [0, 1, 2, 3, 4, 5, 6, 7, 8] }), { escena: 14, veces: 2, vistas: [0, 1, 2, 3, 5, 6, 8, 9, 11, 13], total: 15 });
    assert.deepEqual(await pasa({ escena: 6, veces: 0 }), { escena: 8, veces: 0, vistas: [0, 1, 2, 3, 5, 6], total: 15 });
    const ya = await c.guardarCuento(a, (x) => ({ ...x, escena: 9 })); assert.equal(ya.escena, 9); assert.deepEqual(await c.leerCuento(a), ya, 'solo se pasa una vez');
    await bd.escribir('estado', { [a.id]: { escena: 3, veces: 5 }, [b.id]: { escena: 0, veces: 1, vistas: [9, 9, -1, 'x', 99] } }, 'cuentos');
    assert.deepEqual((await c.leerCuento(b)).vistas, [14], 'Los tres cerditos también se alargó: su última escena sigue siendo la última');
    assert.deepEqual((await c.pegatinasDeCuentos()).map((x) => x.id), [1, 2, 3].map((n) => `cuento-${a.id}-${n}`).concat(`cuento-${b.id}-1`));
    assert.deepEqual([c.pegatinaDeCuento(a, 0), c.pegatinaDeCuento(a, 4)], [null, null]);
    assert.equal(new Set(c.PAGINA_CUENTOS.pegatinas.map((x) => x.id)).size, c.PAGINA_CUENTOS.pegatinas.length);
    await bd.escribir('estado', antes || {}, 'cuentos');
  });
}

await prueba('cuentos: la ayuda de llevar cosas llega aunque no pare de tocar en otro sitio', async () => {
  const { reparte, enSuelo } = await import('../ui/cuentos/figuras.js'), cosas = enSuelo([{ id: 'a', x: 0, y: 0, w: 10 }, { id: 'b', x: 50, y: 0, w: 10 }]);
  const e = { A: 0, al: {}, son: { coge() {} }, habla: () => false, hasta: async (f) => { while (!f()) { e.A += 0.1; assert.ok(e.A < 60, 'la ayuda no llega'); assert.notEqual(e.al.baja(900, 900), true); e.al.sube(); for (const c of cosas) if (c.en === 'vuela') c.en = 'dentro'; } } };
  await reparte(e, cosas, { a: () => [500, 500] });
  assert.ok(cosas.every((c) => c.en === 'dentro'));
});

await prueba('sonidos de la app: cada efecto y cada instrumento está grabado, y nada se hace por ordenador', async () => {
  const lee = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const efectos = Object.keys(JSON.parse(lee('sonidos/efectos.json'))), notas = JSON.parse(lee('sonidos/musica.json'));
  const { NOMBRES_EFECTOS } = await import('../core/sonidos.js'), { MELODIAS, leerPartitura, frecuencia } = await import('../core/musica.js'), { notaCercana } = await import('../core/banco.js');
  for (const n of Object.keys(NOMBRES_EFECTOS)) assert.ok(efectos.some((k) => k === n || k.startsWith(`${n}-`)), `falta grabar el efecto «${n}»`);
  assert.ok(efectos.filter((k) => k.startsWith('toque-')).length >= 3, 'el toque suena a cada momento: varias tomas');
  for (const [id, m] of Object.entries(MELODIAS)) for (const [parte, ins] of [[m.voz, m.timbre], [m.bajo, m.timbreBajo]]) for (const n of leerPartitura(parte)) {
    if (!n.frec) continue;
    const c = notaCercana(notas, ins, n.frec); assert.ok(c?.grabacion, `${id}: falta el instrumento «${ins}»`);
    assert.ok(c.ritmo > 0.78 && c.ritmo < 1.28, `${id}: ${Math.round(n.frec)} Hz queda lejos de lo grabado (${ins}, ×${c.ritmo.toFixed(2)})`); // 4 semitonos como mucho
  }
  assert.equal(Math.round(notaCercana({ 'x.69': 1 }, 'x', frecuencia('A5')).ritmo * 100), 200);
  for (const f of ['core/sonidos.js', 'core/musica.js', 'core/banco.js']) assert.ok(!/createOscillator/.test(lee(f)), `${f}: un sonido hecho por ordenador`);
});

await prueba('cuentos: cada sonido que se pide está grabado, y no queda ninguno hecho por ordenador', async () => {
  const lee = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), motor = lee('ui/cuentos/motor.js');
  const hay = new Set(Object.keys(JSON.parse(lee(motor.match(/const SONES = '([^']+)'/)[1]))).map((n) => n.replace(/-\d+$/, '')));
  const sueltos = motor.match(/\[('plop'.*?)\]\.map/)[1].match(/\w+/g), propios = [...motor.matchAll(/^ {4}(\w+): /gm)].map((x) => x[1]);
  for (const n of [...sueltos, ...[...motor.matchAll(/suena\('([^']+)'/g)].map((x) => x[1])]) assert.ok(hay.has(n), `falta grabar «${n}»`);
  for (const f of ['caperucita', 'cerditos', 'cerditos-largo', 'cerditos-barril', 'cerditos3d', 'casas3d', 'gato', 'gato-figuras', 'gato-largo', 'gato-camino', 'gato-torre', 'gato-horno', 'caperucita-larga', 'puente', 'hansel', 'hansel-casa', 'hansel-fuga', 'laberinto', 'figuras', 'motor']) {
    const js = lee(`ui/cuentos/${f}.js`); assert.ok(!/createOscillator|\.(tono|soplo)\(/.test(js), `${f}: un sonido hecho por ordenador`);
    for (const [, n] of js.matchAll(/\bson\.(\w+)/g)) assert.ok(['nota', 'suena', 'listo', ...sueltos, ...propios].includes(n), `${f}: nadie sabe hacer «${n}»`);
  }
});

await prueba('cuentos: todas las escenas tienen sorpresas, dentro de la lámina y grandes para el dedo', async () => {
  const nada = new Proxy({}, { get: () => () => {} });
  for (const id of ['caperucita', 'cerditos', 'gato', 'hansel']) for (const [i, [escena]] of (await import(`../ui/cuentos/${id}.js`)).ESCENAS.entries()) {
    const e = { A: 0, est: {}, sor: [], al: {}, son: nada, gl: nada, textura() {}, vista: () => [1000, 666, 2000, 1333], cajas: new Proxy({}, { get: () => [900, 500, 1100, 700] }), marca() {}, chispas() {}, nace() {}, tiembla() {}, de: () => -1, k: () => 0 }; escena.prepara(e);
    if (escena.oscura) continue; // el salto del lobo: dura un suspiro
    assert.ok(e.sor.length >= 3, `${id} ${i + 1}: pocas sorpresas`);
    for (const [x, y, r, hacer] of e.sor) { assert.ok(x >= 0 && x <= (escena.ancho || 2000) && y >= 0 && y <= 1333 && r >= 60, `${id} ${i + 1}: ${x}, ${y}, ${r}`); hacer(); }
  }
});

await prueba('Los tres cerditos: soplar de verdad cuenta un soplido seguido, y no el silencio ni una voz bajita', async () => {
  const { fuerzaDeSoplo } = await import('../ui/cuentos/micro.js'), n = 1024; let y = 0, x = 7; const azar = () => ((x = (x * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const soplo = Array.from({ length: n }, () => (y += (azar() - y) * 0.08) * 1.2), voz = Array.from({ length: n }, (_, i) => 0.03 * Math.sin(i * 0.12)), nada = Array.from({ length: n }, () => azar() * 0.004);
  assert.ok(fuerzaDeSoplo(soplo) > 0.5, `soplo ${fuerzaDeSoplo(soplo)}`); assert.ok(fuerzaDeSoplo(voz) < 0.12, `voz ${fuerzaDeSoplo(voz)}`); assert.equal(fuerzaDeSoplo(nada), 0); assert.equal(fuerzaDeSoplo([]), 0);
});

await prueba('cuentos: las casas en 3D tienen sus archivos, y sin ellas queda la escena de siempre', async () => {
  for (const [cuento, cuantas] of [['cerditos', 3], ['hansel', 1]]) {
  const { ESCENAS } = await import(`../ui/cuentos/${cuento}.js`), con = ESCENAS.filter(([e]) => e.en3d), sitio = (f) => new URL(`../cuentos/${cuento}/${f}`, import.meta.url); assert.equal(con.length, cuantas);
  for (const [e] of con) {
    const o = await e.en3d(), datos = JSON.parse(readFileSync(sitio(`${o.archivo}.json`), 'utf8')); assert.ok(datos.camara && (datos.malla || datos.piezas), o.archivo);
    for (const n of [...o.imgs, ...e.imgs, o.archivo]) assert.ok(existsSync(sitio(`${n}.webp`)), `falta ${n}`);
    assert.ok(o !== e && (cuento === 'hansel' || (o.guion !== e.guion && o.dibuja !== e.dibuja)) && typeof e.guion === 'function' && typeof o.fin === 'function'); assert.deepEqual(o.camara.length, 3);
    const dice = (f) => [...String(f).matchAll(/e\.di\((\d+)\)/g)].map((x) => +x[1]); assert.deepEqual(dice(o.guion), dice(e.guion), `${o.archivo}: las mismas frases, en el mismo orden`);
  }
  }
});

await prueba('Reino: cada sonido está medido (sonoro.py), para que ninguno tape una frase', () => {
  const dir = new URL('./reino/sones/', import.meta.url), m = JSON.parse(readFileSync(new URL('./reino/sones-sonoro.json', import.meta.url), 'utf8')), l = readdirSync(dir).filter((f) => f.endsWith('.ogg'));
  assert.ok(l.length > 100); for (const f of l) { assert.equal(m[f]?.[1], readFileSync(new URL(f, dir)).length, `sin medir: ${f}`); assert.ok(m[f][0] > -40 && m[f][0] < -5, f); }
});

await prueba('los estilos del cuarto no tocan otras pantallas (una vez cargados, se quedan)', () => {
  const css = readFileSync(new URL('../styles/cuarto.css', import.meta.url), 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/@keyframes [^{]+\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '').replace(/@media[^{]*\{/g, '');
  const sueltas = [...css.matchAll(/([^{}]+)\{[^}]*\}/g)].map((m) => m[1].trim()).filter((s) => !/^(:where\(\.cuarto, \.cuidar, \.estudio\) |\.cuarto[ .]|\.cuidar[ .[]|\.estudio[ .]|\.sin-animaciones :is\(\.cuarto-)/.test(s));
  assert.deepEqual(sueltas, []);
});

await prueba('su cuarto: las estrellas ganadas nunca bajan al comprar, y cada mascota de la tienda se puede cuidar', async () => {
  const { valorDe } = await import('../core/tienda.js');
  const { CATALOGO } = await import('../core/avatar.js');
  const c = await import('../core/cuidar.js');
  const { NOMBRES_EFECTOS } = await import('../core/sonidos.js');
  const look = CATALOGO.look.opciones.find((o) => o.precio), masc = CATALOGO.mascota.opciones.filter((o) => o.archivo);
  assert.equal(valorDe([]), 0); assert.equal(valorDe([look.id]), look.precio); assert.equal(valorDe([look.id, 'no-existe', masc[0].id]), look.precio + masc[0].precio);
  for (const o of masc) {
    const id = c.mascotaDe(o.id), m = c.MASCOTAS[id]; assert.ok(m, `falta cómo se cuida ${o.id}`);
    assert.ok(m.come.length && m.frase && m.lazo.length === 2, id); if (m.voz) assert.ok(NOMBRES_EFECTOS[m.voz], m.voz);
    for (const s of [0, 0.3, 0.6, 0.99]) { const r = c.retoComida(id, () => s); assert.ok(r.quiere >= 2 && r.quiere <= c.MAX_COMIDA && m.come.includes(r.que) && new Set([r.que, ...r.no]).size === 3, `${id} ${JSON.stringify(r)}`); }
  }
  const b = await import('../core/barras.js'), H = 3600e3, hoy = 1e12;
  assert.deepEqual(Object.keys(b.HORAS).sort(), c.CUIDADOS.map((x) => x.id).sort(), 'una barra por cuidado');
  const nueva = { al: b.alLlegar(hoy) }; assert.equal(b.quePide(nueva, hoy), 'come'); assert.equal(b.quePide({}, hoy), null);
  const comida = { al: b.trasCuidar(nueva, 'come', hoy) }; assert.equal(b.nivel(comida, 'come', hoy), 1); assert.equal(b.quePide(comida, hoy), null);
  assert.ok(b.nivel(comida, 'come', hoy + 2 * H) < 0.75 && b.nivel(comida, 'come', hoy + 2 * H) > 0.6);
  assert.equal(b.nivel(comida, 'come', hoy + 900 * H), b.MINIMO, 'un mes sin jugar no la deja peor que un día'); assert.equal(b.nivel(comida, 'come', hoy - 50 * H), 1);
  const jugada = { al: b.trasCuidar(comida, 'pelota', hoy) }; assert.equal(b.nivel(jugada, 'pelota', hoy), 1); assert.ok(b.nivel(jugada, 'come', hoy) < 1, 'jugar da hambre');
  for (const id of Object.keys(b.HORAS)) assert.ok(c.FRASES_CUIDAR[`pide${id[0].toUpperCase()}${id.slice(1)}`], id);
  assert.equal(c.mascotaDe('masc-ninguna'), null); assert.equal(c.corazones({}), 0); assert.equal(c.corazones({ come: 2, bano: 1, lazo: '🎀' }), 3);
  assert.ok(c.NO_SE_COME.every((x) => !Object.values(c.MASCOTAS).some((m) => m.come.includes(x))));
});

console.log(`\n${ok} pruebas correctas.`);
