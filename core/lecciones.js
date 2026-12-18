// Minilecciones «Aprende» (principio 4: Aprende antes de Practica; principio 5: material antes que símbolos).
//
// Cada lección es una explicación corta, animada y con voz, con los propios dibujos: primero «👀 mira» (la app lo
// hace y lo cuenta en voz alta) y después «✋ ahora tú» (ella lo hace tocando). No hay preguntas que fallar ni
// progreso que perder: solo se apunta que la ha visto (`estado/lecciones`), para sugerirla mientras sea nueva.
//
// En el JSON de la asignatura:
//   "aprende": {
//     "objetos": ["🍓", "🧁"],          // dibujos para contar (si no, los de «calcular» o «contar»)
//     "lecciones": [
//       { "id": "del-1-al-5", "icono": { "tipo": "texto", "valor": "1-5" }, "decir": "Vamos a contar…",
//         "tipo": "contar", "base": 0, "hasta": 5, "practica": [3, 5], "juego": "contar" },
//       { "id": "sumar", "icono": …, "decir": "Sumar es juntar.", "tipo": "sumar", "ejemplos": [[1, 1], [2, 1]], "juego": "calcular" }
//     ]
//   }
// Tipos:
//   contar    pone los dibujos de uno en uno hasta «hasta» y dice cada número. Con «base» (5 o 10) empieza con
//             ese grupo ya puesto y dice «diez y tres: trece». Después ella cuenta tocando cada número de «practica».
//   sumar     dos platos, se juntan y se cuentan todos: «dos más uno son tres». El primer ejemplo lo hace la app;
//   restar    el conejito se come unos y se cuentan los que quedan: «tres menos uno son dos».
//   comparar  dos filas que parecen igual de largas; al ponerlos en parejas se ve dónde hay más.
//   letra     (vocales y letras) «Esta es la a» y sus dibujos: «abeja, árbol, avión… todas empiezan por la a».
//             Después ella toca los dibujos que empiezan por esa letra; entre ellos hay alguno de las letras de «con»
//             (si toca uno de esos, Estrellita le dice por qué letra empieza y se aparta: nada en rojo).
//             { "tipo": "letra", "letra": "a", "con": ["e", "o"] }
//   silabas   (sílabas) la consonante y cada vocal se juntan: «ma, me, mi…» con un dibujo que empieza así. Las dos
//             primeras las junta la app; después ella toca cada vocal. La consonante no se nombra (solo la sílaba).
//             { "tipo": "silabas", "consonante": "M" }
//   palabra   (palabras) la palabra en trozos (sus sílabas): cada trozo se ilumina y se dice, y luego se juntan:
//             «ga… to… ¡gato!». La primera la hace la app; en las demás ella toca cada trozo.
//             { "tipo": "palabra", "palabras": ["gato", "luna", "pato"] }
//   color     (formas y colores) un color grande, «La fresa es de color rojo» con dos dibujos suyos; después ella toca las cosas
//             de ese color (las de otro color se apartan y se dice de cuál son). { "tipo": "color", "color": "rojo", "con": ["amarillo", "azul"] }
//   forma     una forma grande, «Esto es el círculo», y la misma forma en varios colores; después ella toca esa forma entre
//             otras. { "tipo": "forma", "forma": "circulo", "con": ["cuadrado", "triangulo"] }
//   serie     (lógica) una fila que se repite y un hueco: «¿qué viene después?». { "tipo": "serie", "series": ["AB", "AAB", "ABB"] }
//             Los dibujos salen de «serie.conjuntos» de la asignatura. En «ahora tú» toca el que sigue (el otro se aparta y se repite la fila).
//   lugar     (nociones espaciales) una escena con el animal y la caja: «El gato está encima de la caja»; ella toca la imagen que cuadra.
//             { "tipo": "lugar", "lugares": ["arriba", "abajo"] } (ids de ítems con «escena» y animales/caja de «lugar»)
//   pieza     (cuerpo humano) la figura con las piezas de la lección (se nombran y se dice para qué sirven); después ella toca la pieza que se pide.
//             { "tipo": "pieza", "piezas": ["biceps", "muslo", "abdominales"] } (ids de ítems con «figura», todos de la misma figura)
//   cara      (emociones) una carita que se monta con cejas, ojos y boca, y después ella toca la que se pide. { "tipo": "cara", "emociones": ["contenta", "triste"] }
//   intruso   (lógica) cuatro dibujos, tres de una familia y uno que no: «¿cuál sobra?». { "tipo": "intruso", "grupos": ["animales", "frutas"] }
//             Los grupos son los de «intruso.grupos» de la asignatura.
// En sumar, restar, comparar, palabra, serie e intruso, el primer ejemplo es «mira» y los siguientes son «ahora tú».
// «juego» es el juego con el que practicar después (botón ▶️ del final).
import { rellenar } from './frases.js';
import { NUMEROS } from './numeros.js';
import * as bd from './db.js';

export const TIPOS_LECCION = ['contar', 'sumar', 'restar', 'comparar', 'letra', 'silabas', 'palabra', 'color', 'forma', 'serie', 'intruso', 'lugar', 'pieza', 'cara'];
export const MAX_NUMERO = 20;

const nombre = (k) => NUMEROS[k - 1] ?? String(k);

/** Lecciones de una asignatura (lista vacía si no tiene). */
export const leccionesDe = (asignatura) => asignatura?.aprende?.lecciones || [];

/** Dibujos con los que se cuenta en las lecciones de una asignatura. */
export function objetosLeccion(asignatura) {
  const a = asignatura?.aprende?.objetos;
  if (a?.length) return a;
  if (asignatura?.calcular?.objetos?.length) return asignatura.calcular.objetos;
  const c = (asignatura?.contar?.objetos || []).map((o) => o.emoji).filter(Boolean);
  return c.length ? c : ['⭐'];
}

const itemDe = (asignatura, id) => (asignatura?.items || []).find((i) => i.id === id);
/** Letras con las que se mezclan los dibujos en «ahora tú» (las de «con» o, si no hay, las 3 siguientes). */
function otrasLetras(l, asignatura) {
  const items = asignatura?.items || [];
  if (l.con?.length) return l.con.map((id) => itemDe(asignatura, id)).filter(Boolean);
  const i = items.findIndex((x) => x.id === l.letra);
  return [1, 2, 3].map((k) => items[(i + k) % items.length]).filter((x) => x && x.id !== l.letra);
}
/** Serie que se repite hasta tener al menos dos vueltas y una letra más (como en el juego «serie»): AB → A B A B A. */
export const serieDe = (patron) => Array.from({ length: Math.max(5, patron.length * 2 + 1) }, (_, k) => patron[k % patron.length]);
export const letrasDe = (patron) => [...new Set(patron)];
const siguientes = (items, id, filtro, n = 2) => {
  const i = items.findIndex((x) => x.id === id);
  const salida = [];
  for (let k = 1; k < items.length && salida.length < n; k++) {
    const x = items[(i + k) % items.length];
    if (x.id !== id && filtro(x)) salida.push(x);
  }
  return salida;
};
const silabaDe = (it) => ({ id: it.id, texto: it.texto, decir: it.decir, vocal: it.vocal, ejemplo: it.ejemplos?.[0] || null });
const palabraDe = (it) => ({ id: it.id, texto: it.texto, decir: it.decir, emoji: it.emoji, silabas: it.silabas || [it.decir] });

/**
 * Escenas de una lección, en orden. Cada escena: { modo: 'mira' | 'tu', tipo, … }.
 *   contar:   mira { base, hasta }   ·  tu { base, n }
 *   sumar:    { a, b, total }  ·  restar: { a, b, resto }  ·  comparar: { a, b, mayor: 'a' | 'b' }
 *   letra:    mira { texto, decir, ejemplos (3) }  ·  tu { texto, decir, buenos (sus dibujos), otros [{ ejemplo, decir }] }
 *   silabas:  { consonante, silabas [{ id, texto, decir, vocal, ejemplo }] } (mira: las 2 primeras; tu: todas)
 *   palabra:  { texto, decir, emoji, silabas }
 * Las lecciones de letras, sílabas y palabras sacan sus datos de los ítems de la asignatura.
 */
export function escenasLeccion(l, asignatura) {
  if (l.tipo === 'letra') {
    const it = itemDe(asignatura, l.letra);
    if (!it) return [];
    const base = { tipo: 'letra', letra: it.id, texto: it.texto, decir: it.decir };
    return [
      { modo: 'mira', ...base, ejemplos: (it.ejemplos || []).slice(0, 3) },
      { modo: 'tu', ...base, buenos: it.ejemplos || [], otros: otrasLetras(l, asignatura).filter((o) => o.ejemplos?.length).map((o) => ({ ejemplo: o.ejemplos[0], decir: o.decir })) },
    ];
  }
  if (l.tipo === 'color') {
    const it = itemDe(asignatura, l.color);
    if (!it?.color) return [];
    const otros = (l.con?.length ? l.con.map((id) => itemDe(asignatura, id)).filter(Boolean) : siguientes(asignatura.items, it.id, (x) => x.color && x.ejemplos?.length))
      .filter((o) => o.ejemplos?.length);
    const base = { tipo: 'color', id: it.id, decir: it.decir, color: it.color };
    return [
      { modo: 'mira', ...base, ejemplos: (it.ejemplos || []).slice(0, 2) },
      { modo: 'tu', ...base, buenos: it.ejemplos || [], otros: otros.map((o) => ({ ejemplo: o.ejemplos[0], decir: o.decir })) },
    ];
  }
  if (l.tipo === 'forma') {
    const it = itemDe(asignatura, l.forma);
    if (!it?.forma) return [];
    const otras = (l.con?.length ? l.con.map((id) => itemDe(asignatura, id)).filter(Boolean) : siguientes(asignatura.items, it.id, (x) => x.forma));
    const base = { tipo: 'forma', id: it.id, decir: it.decir, forma: it.forma };
    return [
      { modo: 'mira', ...base },
      { modo: 'tu', ...base, otras: otras.map((o) => ({ id: o.id, forma: o.forma, decir: o.decir })) },
    ];
  }
  if (l.tipo === 'lugar') {
    const dentro = (id) => (asignatura?.items || []).find((i) => i.id === id && i.escena?.frase);
    return (l.lugares || []).map(dentro).filter(Boolean).map((it, i) => ({
      modo: i === 0 ? 'mira' : 'tu', tipo: 'lugar', id: it.id, item: it,
      otros: (asignatura.items || []).filter((o) => o.id !== it.id && o.escena?.grupo === it.escena.grupo).slice(0, 2),
    }));
  }
  if (l.tipo === 'pieza') {
    const its = (l.piezas || []).map((id) => itemDe(asignatura, id)).filter((i) => i?.figura);
    if (its.length < 2) return [];
    return [{ modo: 'mira', tipo: 'pieza', figura: its[0].figura, piezas: its },
      ...its.slice(0, 3).map((it) => ({ modo: 'tu', tipo: 'pieza', figura: its[0].figura, item: it, otros: its.filter((o) => o.id !== it.id).slice(0, 2) }))];
  }
  if (l.tipo === 'cara') {
    const its = (l.emociones || []).map((id) => itemDe(asignatura, id)).filter((i) => i?.cara);
    return its.length < 2 ? [] : its.map((it, i) => ({ modo: i === 0 ? 'mira' : 'tu', tipo: 'cara', item: it, otros: its.filter((o) => o.id !== it.id) }));
  }
  if (l.tipo === 'serie') return (l.series || []).map((patron, i) => ({ modo: i === 0 ? 'mira' : 'tu', tipo: 'serie', patron }));
  if (l.tipo === 'intruso') {
    const grupos = asignatura?.intruso?.grupos || [];
    return (l.grupos || []).map((id) => grupos.find((g) => g.id === id)).filter(Boolean)
      .map((grupo, i) => ({ modo: i === 0 ? 'mira' : 'tu', tipo: 'intruso', grupo }));
  }
  if (l.tipo === 'silabas') {
    const silabas = (asignatura?.items || []).filter((i) => i.consonante === l.consonante).map(silabaDe);
    if (!silabas.length) return [];
    return [
      { modo: 'mira', tipo: 'silabas', consonante: l.consonante, silabas: silabas.slice(0, 2) },
      { modo: 'tu', tipo: 'silabas', consonante: l.consonante, silabas },
    ];
  }
  if (l.tipo === 'palabra') {
    return (l.palabras || []).map((id) => itemDe(asignatura, id)).filter(Boolean)
      .map((it, i) => ({ modo: i === 0 ? 'mira' : 'tu', tipo: 'palabra', ...palabraDe(it) }));
  }
  if (l.tipo === 'contar') {
    const base = l.base || 0;
    return [
      { modo: 'mira', tipo: 'contar', base, hasta: l.hasta },
      ...(l.practica || []).map((n) => ({ modo: 'tu', tipo: 'contar', base: Math.min(base, n - 1), n })),
    ];
  }
  return (l.ejemplos || []).map(([a, b], i) => {
    const modo = i === 0 ? 'mira' : 'tu';
    if (l.tipo === 'sumar') return { modo, tipo: 'sumar', a, b, total: a + b };
    if (l.tipo === 'restar') return { modo, tipo: 'restar', a, b, resto: a - b };
    return { modo, tipo: 'comparar', a, b, mayor: a > b ? 'a' : 'b' };
  });
}

/** Frase de cada paso (las plantillas están en content/comun.json, claves «aprende…»). */
export const frase = (comun, clave, datos = {}) => {
  const n = (k) => (typeof k === 'number' ? nombre(k) : k);
  const t = rellenar(comun[clave] || '', Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, n(v)])));
  return t.charAt(0).toUpperCase() + t.slice(1); // «Dos más uno son tres.»
};

/** Signo y frase de la igualdad final: «2 + 1 = 3» y «Dos más uno son tres.» */
export function igualdad(comun, e) {
  if (e.tipo === 'sumar') return { partes: [e.a, '+', e.b, '=', e.total], frase: frase(comun, 'aprendeSumaSon', e) };
  if (e.tipo === 'restar') return { partes: [e.a, '−', e.b, '=', e.resto], frase: frase(comun, 'aprendeRestaSon', e) };
  return null;
}

export const fraseSirve = (it) => `${mayus(it.decir)} sirve para ${it.ejemplos?.[0]?.palabra || 'moverse'}.`;
export const fraseTocaPieza = (it) => `Toca ${it.decir}.`;
export const fraseEsePieza = (it) => `Ese es ${it.decir}.`;
export const fraseEstaCara = (it) => `Esta cara está ${it.carita}.`;
export const fraseTocaCara = (it) => `Toca la cara ${it.carita}.`;
export const fraseEsaCara = (it) => `Esa cara está ${it.carita}.`;
export const FRASE_PARTES_CARA = 'Fíjate: las cejas, los ojos y la boca.';
const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** «El gato está encima de la caja.» */
export const dichaLugar = (animal, it) => `${mayus(animal.nombre)} está ${it.escena.frase} la caja.`;
/** «Toca la imagen en la que el gato está encima de la caja.» */
export const pideLugar = (animal, it) => `Toca la imagen en la que ${animal.nombre} está ${it.escena.frase} la caja.`;

/** Todas las frases que puede decir una lección (para la lista de grabaciones). */
export function frasesLeccion(l, comun, asignatura) {
  const f = new Set([l.decir]);
  const mas = (...claves) => claves.forEach(([c, d]) => f.add(frase(comun, c, d)));
  for (const e of escenasLeccion(l, asignatura)) {
    if (e.tipo === 'color') {
      mas(['aprendeEsteColor', { color: e.decir }]);
      if (e.modo === 'mira') e.ejemplos.forEach((x) => mas(['aprendeEsDeColor', { palabra: x.palabra, color: e.decir }]));
      else {
        mas(['aprendeTocaColor', { color: e.decir }]);
        e.buenos.forEach((x) => mas(['aprendeEsDeColor', { palabra: x.palabra, color: e.decir }]));
        e.otros.forEach((o) => mas(['aprendeEsDeColor', { palabra: o.ejemplo.palabra, color: o.decir }]));
      }
    } else if (e.tipo === 'forma') {
      if (e.modo === 'mira') mas(['aprendeEstaForma', { forma: e.decir }], ['aprendeMismaForma', { forma: e.decir }]);
      else { mas(['aprendeTocaForma', { forma: e.decir }], ['aprendeEstaForma', { forma: e.decir }]); e.otras.forEach((o) => mas(['aprendeEsaForma', { forma: o.decir }])); }
    } else if (e.tipo === 'lugar') {
      for (const a of asignatura?.lugar?.animales || []) {
        f.add(dichaLugar(a, e.item));
        if (e.modo === 'tu') { f.add(pideLugar(a, e.item)); e.otros.forEach((o) => f.add(dichaLugar(a, o))); }
      }
    } else if (e.tipo === 'pieza') {
      if (e.modo === 'mira') e.piezas.forEach((x) => { f.add(x.decir); f.add(fraseSirve(x)); });
      else { f.add(fraseTocaPieza(e.item)); f.add(fraseSirve(e.item)); e.otros.forEach((o) => f.add(fraseEsePieza(o))); }
    } else if (e.tipo === 'cara') {
      if (e.modo === 'mira') { f.add(fraseEstaCara(e.item)); f.add(FRASE_PARTES_CARA); }
      else { f.add(fraseTocaCara(e.item)); f.add(fraseEstaCara(e.item)); e.otros.forEach((o) => f.add(fraseEsaCara(o))); }
    } else if (e.tipo === 'serie') {
      mas(['aprendeSerieMira', {}], ['aprendeSerieSigue', {}], ['aprendeSerieTu', {}], ['aprendeSerieCasi', {}]);
    } else if (e.tipo === 'intruso') {
      f.add(comun.intrusoMira); f.add(comun.intrusoCasi); f.add(comun.aprendeIntrusoTu); f.add(e.grupo.todos); f.add(e.grupo.este);
    } else if (e.tipo === 'letra') {
      mas(['aprendeEstaEs', { letra: e.decir }], ['aprendeTodasEmpiezan', { letra: e.decir }]);
      (e.modo === 'mira' ? e.ejemplos : e.buenos).forEach((x) => f.add(x.palabra));
      if (e.modo === 'tu') {
        mas(['aprendeTocaEmpiezan', { letra: e.decir }]);
        e.otros.forEach((o) => mas(['aprendeEmpiezaPor', { palabra: o.ejemplo.palabra, letra: o.decir }]));
      }
    } else if (e.tipo === 'silabas') {
      for (const s of e.silabas) { f.add(s.decir); if (s.ejemplo) f.add(s.ejemplo.palabra); }
    } else if (e.tipo === 'palabra') {
      e.silabas.forEach((s) => f.add(s));
      f.add(frase(comun, 'aprendePalabraEs', { palabra: e.decir }));
    } else if (e.tipo === 'contar') {
      const hasta = e.modo === 'mira' ? e.hasta : e.n;
      if (e.base) mas(['aprendeAqui', { numero: e.base }]);
      for (let k = e.base + 1; k <= hasta; k++) {
        f.add(nombre(k));
        if (e.base && e.modo === 'mira') mas(['aprendeBaseMas', { base: e.base, extra: k - e.base, numero: k }]);
      }
      if (e.modo === 'tu') mas(['aprendeHay', { numero: e.n }]);
    } else if (e.tipo === 'comparar') {
      mas(['aprendeMasAqui', { numero: Math.max(e.a, e.b) }]);
    } else if (e.tipo === 'sumar') {
      for (let k = 1; k <= e.total; k++) f.add(nombre(k));
      mas(['aprendeAqui', { numero: e.a }], ['aprendeYAqui', { numero: e.b }]);
      f.add(igualdad(comun, e).frase);
    } else {
      for (let k = 1; k <= e.a; k++) f.add(nombre(k));
      mas(['aprendeAqui', { numero: e.a }], [e.modo === 'mira' ? 'aprendeComeConejo' : 'aprendeDaConejo', { numero: e.b }]);
      f.add(igualdad(comun, e).frase);
    }
  }
  f.delete(undefined);
  f.delete('');
  return [...f];
}

/** Frases de todas las lecciones de una asignatura (para todasLasFrases de core/frases.js). */
export const frasesAprende = (asignatura, comun) => leccionesDe(asignatura).flatMap((l) => frasesLeccion(l, comun, asignatura));

/** Errores de la configuración «aprende» de una asignatura (los muestra tools/comprobar.mjs). */
export function erroresLecciones(asignatura) {
  const errores = [];
  const vistos = new Set();
  for (const l of leccionesDe(asignatura)) {
    const donde = `la lección «${l.id}»`;
    if (!l.id || !/^[a-z0-9-]+$/.test(l.id)) errores.push(`${donde}: el «id» solo puede tener minúsculas, números y guiones.`);
    if (vistos.has(l.id)) errores.push(`${donde} está repetida.`);
    vistos.add(l.id);
    if (!TIPOS_LECCION.includes(l.tipo)) { errores.push(`${donde}: «tipo» debe ser ${TIPOS_LECCION.join(', ')}.`); continue; }
    if (!l.decir) errores.push(`${donde}: falta «decir» (lo que explica al empezar).`);
    if (!l.icono?.tipo) errores.push(`${donde}: falta «icono» ({ "tipo": "texto", "valor": "1-5" }).`);
    if (l.juego && !(asignatura.juegos || []).includes(l.juego)) errores.push(`${donde}: «juego» (${l.juego}) no es un juego de la asignatura.`);
    const bien = (k) => Number.isInteger(k) && k >= 1 && k <= MAX_NUMERO;
    const item = (id) => (asignatura.items || []).find((i) => i.id === id);
    if (l.tipo === 'letra') {
      if (!item(l.letra)?.ejemplos?.length) errores.push(`${donde}: «letra» (${l.letra}) debe ser un ítem de la asignatura con ejemplos.`);
      for (const c of l.con || []) if (!item(c)?.ejemplos?.length || c === l.letra) errores.push(`${donde}: en «con», «${c}» debe ser otra letra de la asignatura con ejemplos.`);
    } else if (l.tipo === 'silabas') {
      if (!(asignatura.items || []).some((i) => i.consonante === l.consonante)) errores.push(`${donde}: no hay sílabas con la consonante «${l.consonante}».`);
    } else if (l.tipo === 'palabra') {
      const p = l.palabras || [];
      if (p.length < 2) errores.push(`${donde}: necesita al menos 2 «palabras» (la primera la hace la app, las demás ella).`);
      for (const id of p) if (!item(id)?.silabas?.length) errores.push(`${donde}: la palabra «${id}» debe ser un ítem de la asignatura con «silabas».`);
    } else if (l.tipo === 'color') {
      if (!item(l.color)?.color) errores.push(`${donde}: «color» (${l.color}) debe ser un ítem de la asignatura con «color».`);
      if (!item(l.color)?.ejemplos?.length) errores.push(`${donde}: el color «${l.color}» necesita ejemplos (dibujos de ese color).`);
      for (const c of l.con || []) if (!item(c)?.ejemplos?.length || c === l.color) errores.push(`${donde}: en «con», «${c}» debe ser otro color con ejemplos.`);
    } else if (l.tipo === 'forma') {
      if (!item(l.forma)?.forma) errores.push(`${donde}: «forma» (${l.forma}) debe ser un ítem de la asignatura con «forma».`);
      for (const c of l.con || []) if (!item(c)?.forma || c === l.forma) errores.push(`${donde}: en «con», «${c}» debe ser otra forma de la asignatura.`);
    } else if (l.tipo === 'pieza') {
      const ps = (l.piezas || []).map(item);
      if (ps.length < 2 || ps.some((i) => !i?.figura) || new Set(ps.map((i) => i.figura)).size > 1) errores.push(`${donde}: «piezas» necesita al menos 2 ítems con «figura», todos de la misma.`);
      if (ps.some((i) => i && !i.ejemplos?.[0]?.palabra)) errores.push(`${donde}: cada pieza necesita un ejemplo con «palabra» (para qué sirve).`);
    } else if (l.tipo === 'cara') {
      if ((l.emociones || []).map(item).filter((i) => i?.cara).length < 2) errores.push(`${donde}: «emociones» necesita al menos 2 ítems con «cara».`);
    } else if (l.tipo === 'lugar') {
      const ls = (l.lugares || []).map(item);
      if (ls.length < 2 || ls.some((i) => !i?.escena?.frase)) errores.push(`${donde}: «lugares» necesita al menos 2 ítems con «escena».`);
      if (!asignatura.lugar?.animales?.length) errores.push(`${donde}: la asignatura necesita «lugar.animales».`);
    } else if (l.tipo === 'serie') {
      const ss = l.series || [];
      if (ss.length < 2) errores.push(`${donde}: necesita al menos 2 «series» (la primera la hace la app, las demás ella).`);
      for (const p of ss) if (!/^[ABC]{2,5}$/.test(p) || letrasDe(p).length < 2) errores.push(`${donde}: la serie «${p}» no vale (letras A, B o C; al menos dos distintas).`);
      if (!(asignatura.serie?.conjuntos || []).some((c) => c.length >= 6)) errores.push(`${donde}: la asignatura necesita «serie.conjuntos» con dibujos.`);
    } else if (l.tipo === 'intruso') {
      const gs = asignatura.intruso?.grupos || [];
      if ((l.grupos || []).length < 2) errores.push(`${donde}: necesita al menos 2 «grupos» (el primero lo hace la app, los demás ella).`);
      for (const id of l.grupos || []) if (!gs.some((g) => g.id === id)) errores.push(`${donde}: el grupo «${id}» no está en «intruso.grupos» de la asignatura.`);
      if (gs.length < 2) errores.push(`${donde}: la asignatura necesita al menos 2 «intruso.grupos».`);
    } else if (l.tipo === 'contar') {
      const base = l.base || 0;
      if (!bien(l.hasta) || !(Number.isInteger(base) && base >= 0 && base < l.hasta)) errores.push(`${donde}: «hasta» (1 a ${MAX_NUMERO}) debe ser mayor que «base».`);
      if (!(l.practica || []).length || l.practica.some((n) => !bien(n) || n <= base)) errores.push(`${donde}: «practica» necesita números mayores que «base».`);
    } else {
      const ej = l.ejemplos || [];
      if (ej.length < 2) errores.push(`${donde}: necesita al menos 2 «ejemplos» (el primero lo hace la app, los demás ella).`);
      for (const p of ej) {
        const [a, b] = Array.isArray(p) ? p : [];
        const ok = bien(a) && bien(b) && (l.tipo !== 'sumar' || a + b <= 10) && (l.tipo !== 'restar' || a > b) && (l.tipo !== 'comparar' || (a !== b && a <= 10 && b <= 10));
        if (!ok) errores.push(`${donde}: el ejemplo ${JSON.stringify(p)} no vale (sumas hasta 10, restas con resultado, comparar dos cantidades distintas hasta 10).`);
      }
    }
  }
  return errores;
}

// --- Lecciones vistas: `estado/lecciones` = { 'numeros/del-1-al-5': veces }. Se guardan con el progreso (copia de seguridad).
const clave = (asignatura, leccion) => `${asignatura}/${leccion}`;

export async function leccionesVistas() {
  return (await bd.leer('estado', 'lecciones')) || {};
}

/** ¿Qué lecciones de la asignatura aún no ha visto? (función pura) */
export const nuevasDe = (vistas, asignatura) => leccionesDe(asignatura).filter((l) => !vistas[clave(asignatura.id, l.id)]);

export async function marcarVista(asignatura, leccion) {
  const vistas = await leccionesVistas();
  const k = clave(asignatura, leccion);
  await bd.escribir('estado', { ...vistas, [k]: (vistas[k] || 0) + 1 }, 'lecciones');
}
