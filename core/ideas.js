// Ideas para practicar en casa, sin pantalla (resumen semanal de Familia). Para adultos: aquí sí hay texto.
// Por asignatura: `tema(it)` = ideas para un tema concreto que le cuesta (o ninguna) y `general` = para la asignatura entera.
// Una asignatura activa nueva necesita las suyas (hay prueba).

const como = (it) => {
  const e = (it.ejemplos || []).slice(0, 2).map((x) => x.palabra);
  return e.length ? `, como ${e.join(' o ')}` : '';
};
const letra = (it) => [
  ['✋', `Haced una ${it.texto} grande con plastilina y que la repase con el dedo.`],
  ['🔎', it.ejemplos?.length ? `Buscad por casa tres cosas que empiecen por ${it.texto}${como(it)}.` : `Buscad la ${it.texto} en cuentos, carteles y paquetes.`],
  ['✂️', `Dibujad una ${it.texto} enorme, que la recorte y la decore como una letra de princesa.`],
];
const numero = (it) => (it.id === '1'
  ? [['🍪', 'En la cocina, que ponga 1 cuchara en cada plato: uno y uno y uno…'], ['🐰', 'Dad 1 salto muy grande. ¿Y si damos uno más, cuántos son?']]
  : [
    ['🧱', `Construid una torre de ${it.texto} bloques, contándolos en voz alta.`],
    ['🍪', `En la cocina, que ponga ${it.texto} macarrones en un plato, de uno en uno.`],
    ['🐾', `Dad ${it.texto} pasos o saltos contando juntos.`],
  ]);
const un = (nombre) => nombre.replace(/^el /, 'un ').replace(/^la /, 'una ').replace(/^los /, 'unos ').replace(/^las /, 'unas ');
const cuenta = (it) => {
  const [tipo, a, b] = it.id.split('-');
  if (tipo === 'suma') return [['🍓', `Con fruta de verdad: poned ${a} y luego ${b} más. ¿Cuántas hay al juntarlas?`], ['🧸', `Merienda de muñecos: sentad ${a} a la mesa y luego ${b} más. ¿Cuántos platos hacen falta?`]];
  if (tipo === 'resta') return [['🍪', `Poned ${a} galletas y comeos ${b}. ¿Cuántas quedan?`], ['🧱', `Poned en fila ${a} bloques, quitad ${b} y contad los que quedan.`]];
  return [['🥣', `Poned ${a} macarrones en un cuenco y ${b} en otro. ¿Dónde hay más? Emparejadlos para comprobarlo.`]];
};
const formaOColor = (it) => (it.forma
  ? [['✂️', `Dibujad ${un(it.decir)} para que recorte la forma y la pegue en un dibujo.`], ['🔎', `Buscad por casa cosas con la forma de ${un(it.decir)}.`]]
  : [['🧺', `Al recoger la ropa o los juguetes, que junte todo lo de color ${it.decir}.`], ['🎨', `Con pinturas o con maquillaje de jugar, pintad algo de color ${it.decir}.`]]);
const logica = (it) => ({
  serie: [['🎨', 'Haced un collar de macarrones siguiendo un patrón: rojo, azul, rojo, azul…']],
  sombra: [['💡', 'Con una linterna, haced sombras de juguetes en la pared y que adivine cuál es.']],
  ruta: [['🏴‍☠️', 'Esconded un tesoro y guiadla con órdenes: dos pasos adelante, gira, un paso…']],
  orden: [['👞', 'Que ordene los zapatos de la familia del más pequeño al más grande.']],
  intruso: [['🧤', 'Poned cuatro cosas juntas y una que no pega: ¿cuál sobra y por qué?']],
}[it.id.split('-')[0]] || []);
const dibujable = (it) => (/^(laberinto|puntos)-/.test(it.id)
  ? [['🌀', 'Haced un laberinto en papel (o en el suelo, con cinta) y que lo recorra con el dedo o con un coche.']]
  : [['🧂', `En una bandeja con sal o harina, que dibuje ${un(it.decir)} con el dedo.`], ['🖍️', `Dibujad ${un(it.decir)} con tiza en el suelo y recorred el camino andando.`]]);
const sitio = (it) => [['🧸', `Jugad a colocar un peluche: «ponlo ${{ dentro: 'dentro de la caja', fuera: 'fuera de la caja', cerca: 'cerca de la caja', lejos: 'lejos de la caja', izquierda: 'a la izquierda de la caja', derecha: 'a la derecha de la caja', delante: 'delante de la caja', detras: 'detrás de la caja', arriba: 'arriba, encima de la mesa', abajo: 'abajo, en el suelo' }[it.id] || it.decir}». Luego, que mande ella.`]];

export const IDEAS = {
  vocales: { tema: letra, general: [['📖', 'En un cuento, buscad juntos las vocales de la portada.'], ['🧁', 'Haced vocales con masa de galletas y horneadlas.']] },
  letras: { tema: letra, general: [['✏️', 'Escribid su nombre con letras recortadas de revistas.'], ['📝', 'Haced la lista de la compra con letras grandes y que copie una palabra.']] },
  numeros: { tema: numero, general: [['🍽️', 'Que ponga la mesa contando platos, vasos y cucharas.'], ['🎲', 'Jugad a la oca o al parchís contando las casillas en voz alta.']] },
  calculo: { tema: cuenta, general: [['🍕', 'Repartid la merienda: ¿cuántos trozos hay?, ¿y si llega uno más?'], ['🧸', 'Jugad a las tiendas con botones como monedas.']] },
  'formas-colores': { tema: formaOColor, general: [['🧀', 'Cortad el pan o el queso en triángulos, cuadrados y círculos.'], ['🚶', 'En la calle, jugad a «veo, veo» con colores y formas.']] },
  palabras: {
    tema: (it) => [['🧩', `Escribid ${it.texto} en papelitos, una letra en cada uno, y que la forme.`], ['🎨', `Dibujad «${it.decir}» y escribid su nombre debajo, letra a letra.`]],
    general: [['🔤', 'Poned etiquetas en cosas de casa (CAMA, MESA, PUERTA) y leedlas al pasar.']],
  },
  'silabas-lectura': {
    tema: (it) => [['👏', it.ejemplos?.length ? `Decid palabras que empiecen por ${it.texto}${como(it)}, dando una palmada en cada trozo.` : `Buscad palabras que lleven ${it.texto} y dad una palmada en cada trozo.`], ['🧩', `Escribid ${it.texto} y otras sílabas en tarjetas y jugad a cazarla.`]],
    general: [['👏', 'Decid los nombres de la familia dando una palmada en cada sílaba.']],
  },
  trazos: { tema: dibujable, general: [['✂️', 'Dibujad caminos (rectos, con olas y en zigzag) y que los recorte con tijeras.'], ['✋', 'Haced churros de plastilina y formad con ellos espirales y olas.']] },
  logica: { tema: logica, general: [['🃏', 'Jugad a las parejas o haced un puzle juntos.'], ['🧱', 'Construid una torre y que haga otra igual.']] },
  'nociones-espaciales': { tema: sitio, general: [['🙈', 'Jugad al escondite de un juguete dando pistas: encima, detrás, cerca…']] },
  'cuerpo-emociones': {
    tema: (it) => (/^(el|la) /.test(it.decir)
      ? [['👑', `Jugad a «la princesa dice»: «la princesa dice… ¡tócate ${it.decir}!».`]]
      : [['🪞', `Delante del espejo, poned cara de «${it.decir}» y contad cuándo os habéis sentido así.`]]),
    general: [['🪞', 'Poned caras delante del espejo y adivinad qué emoción es.'], ['💄', 'Jugad a maquillaros una cara contenta y otra sorprendida.']],
  },
  'cuerpo-humano': {
    tema: (it) => [['❤️', `Jugad a médicos: ¿dónde ${/^los |^las /.test(it.decir) ? 'están' : 'está'} ${it.decir} y para qué ${/^los |^las /.test(it.decir) ? 'sirven' : 'sirve'}?`]],
    general: [['🏃', 'Corred un poco y poned la mano en el pecho: ¿cómo late ahora el corazón?'], ['📏', 'Dibujad su silueta en papel grande y pintad por dentro lo que recuerde.']],
  },
};

/** Nombre de un tema para leerlo un adulto. */
export function nombreTema(asignatura, it) {
  const [tipo, a, b] = it.id.split('-');
  if (asignatura.id === 'calculo') return { suma: `${a} + ${b}`, resta: `${a} − ${b}` }[tipo] || `más: ${a} o ${b}`;
  if (asignatura.id === 'logica') return { serie: 'los patrones', ruta: 'los caminos con flechas', orden: 'ordenar por tamaño', intruso: 'el intruso', sombra: `la sombra (${it.decir})` }[tipo] || it.decir;
  return it.texto || it.decir || it.id;
}

/**
 * `n` ideas: primero, para lo que conviene repasar (una por asignatura); después, para lo que más ha practicado; si falta, de las demás.
 * `hechas`: textos de las que ya han hecho hace poco (se proponen otras del mismo tema, si quedan).
 * `vuelta` cambia cuáles salen (la semana, o «Otras ideas»). Función pura: [{ asignatura, icono, texto }].
 */
export function ideasPara({ refuerzo = [], asignaturas: practicadas = [] }, asignaturas, vuelta = 0, n = 3, hechas = new Set()) {
  const porId = new Map(asignaturas.filter((a) => IDEAS[a.id]).map((a) => [a.id, a]));
  const una = (todas) => {
    const sinHacer = todas.filter(([, texto]) => !hechas.has(texto));
    const lista = sinHacer.length ? sinHacer : todas;
    return lista[((vuelta % lista.length) + lista.length) % lista.length];
  };
  const salen = new Map();
  const poner = (id, lista) => { if (salen.size < n && !salen.has(id) && lista.length) { const [icono, texto] = una(lista); salen.set(id, { asignatura: id, icono, texto }); } };
  for (const tema of refuerzo) {
    const [asig, item] = tema.split('/');
    const it = porId.get(asig)?.items.find((i) => i.id === item);
    if (it) poner(asig, IDEAS[asig].tema(it));
  }
  const resto = [...porId.keys()];
  const girar = resto.map((_, k) => resto[(k + vuelta * n) % resto.length]);
  for (const id of [...practicadas.map((x) => x.id), ...girar]) if (porId.has(id)) poner(id, IDEAS[id].general);
  return [...salen.values()];
}
