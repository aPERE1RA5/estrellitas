// Repaso adaptativo con repetición espaciada (sistema de "cajas" de Leitner).
//
// Cada ítem está en una caja de 0 a 6. Acertar a la primera cuando toca repasarlo
// lo sube una caja y lo aplaza más días; fallar lo devuelve a la caja 0 (repasarlo ya).
// Un ítem está "dominado" desde la caja 3 (acertado en repasos de, al menos, 3 días distintos).
// Al elegir qué preguntar se prioriza:
//   1. lo que toca repasar y más se falla,
//   2. lo nuevo (nunca visto),
//   3. y, de vez en cuando, algo ya dominado para que gane confianza.
// Este módulo es puro (sin base de datos) para poder probarlo y cambiarlo fácilmente.

const DIA = 24 * 60 * 60 * 1000;

/** Días de espera según la caja. Caja 0 = repasar enseguida. */
export const INTERVALOS_DIAS = [0, 1, 2, 4, 7, 15, 30];
export const CAJA_DOMINADO = 3;

export function registroNuevo(asignatura, item) {
  return {
    id: `${asignatura}/${item}`,
    asignatura,
    item,
    aciertos: 0, // acertado a la primera
    fallos: 0, // necesitó más de un intento
    ultimoIntento: null, // 'acierto' | 'fallo'
    fecha: null, // ISO del último intento
    caja: 0,
    proximo: null, // ISO de cuándo conviene repasarlo
    confusiones: {}, // { idItemConfundido: veces }
  };
}

/** Actualiza (y devuelve) el registro tras un intento. */
export function actualizar(reg, acierto, ahora = Date.now()) {
  const tocaba = !reg.proximo || Date.parse(reg.proximo) <= ahora;
  if (acierto) {
    reg.aciertos += 1;
    // Solo sube de caja si tocaba repasarlo: acertar 3 veces el mismo día
    // no significa que ya lo domine; hace falta acertarlo en días distintos.
    if (tocaba) {
      reg.caja = Math.min(reg.caja + 1, INTERVALOS_DIAS.length - 1);
      reg.proximo = new Date(ahora + INTERVALOS_DIAS[reg.caja] * DIA).toISOString();
    }
  } else {
    reg.fallos += 1;
    reg.caja = 0;
    reg.proximo = new Date(ahora).toISOString();
  }
  reg.ultimoIntento = acierto ? 'acierto' : 'fallo';
  reg.fecha = new Date(ahora).toISOString();
  return reg;
}

export function dominado(reg) {
  return !!reg && reg.caja >= CAJA_DOMINADO;
}

/** Proporción de fallos suavizada (un ítem con 1 intento no es "100 % fallo"). */
export function tasaFallo(reg) {
  if (!reg) return 0;
  return (reg.fallos + 0.5) / (reg.aciertos + reg.fallos + 1);
}

/** Puntuación de prioridad: cuanto más alta, antes se pregunta. */
export function prioridad(reg, ahora = Date.now()) {
  if (!reg || !reg.fecha) return 2; // nuevo
  const proximo = Date.parse(reg.proximo);
  const vencido = proximo <= ahora;
  if (vencido) {
    const diasVencido = Math.min((ahora - proximo) / DIA, 10);
    return 3 + tasaFallo(reg) * 4 + diasVencido * 0.2 + (reg.ultimoIntento === 'fallo' ? 1 : 0);
  }
  // Aún no toca: prioridad baja, algo mayor cuanto más cerca esté la fecha.
  const intervalo = Math.max(INTERVALOS_DIAS[reg.caja] * DIA, 1);
  const falta = Math.min((proximo - ahora) / intervalo, 1);
  return 0.2 + (1 - falta) * 0.8;
}

function barajar(lista, azar = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Elige `n` preguntas de entre los candidatos.
 * candidatos: [{ asignatura, item, reg }] (reg puede ser undefined si es nuevo)
 * Devuelve una lista de candidatos (puede repetir si hay menos ítems que preguntas).
 */
export function elegir(candidatos, n, { ahora = Date.now(), azar = Math.random } = {}) {
  if (!candidatos.length || n <= 0) return [];
  const puntuados = candidatos
    .map((c) => ({ c, p: prioridad(c.reg, ahora) + azar() * 0.6 }))
    .sort((x, y) => y.p - x.p)
    .map((x) => x.c);

  let elegidos = puntuados.slice(0, n);

  // Incluir un ítem dominado (si lo hay y hay sitio) para que se sienta capaz.
  const hayDominado = elegidos.some((c) => dominado(c.reg));
  if (!hayDominado && n >= 4 && elegidos.length === n) {
    const facil = puntuados.slice(n).find((c) => dominado(c.reg));
    if (facil) elegidos[elegidos.length - 1] = facil;
  }

  // Si faltan preguntas, repetir ítems (los más prioritarios primero).
  let i = 0;
  while (elegidos.length < n) elegidos.push(puntuados[i++ % puntuados.length]);

  return ordenarSinRepetidosSeguidos(barajar(elegidos, azar));
}

/**
 * Evita, si se puede, que el mismo ítem salga dos veces seguidas.
 * En cada paso toma el ítem con más repeticiones pendientes que no sea el anterior.
 */
function ordenarSinRepetidosSeguidos(lista) {
  const clave = (c) => `${c.asignatura}/${c.item}`;
  const grupos = new Map();
  for (const c of lista) {
    if (!grupos.has(clave(c))) grupos.set(clave(c), []);
    grupos.get(clave(c)).push(c);
  }
  const res = [];
  let anterior = null;
  while (res.length < lista.length) {
    const opciones = [...grupos.entries()].filter(([k, g]) => g.length && k !== anterior);
    const [k, g] = opciones.length
      ? opciones.reduce((a, b) => (b[1].length > a[1].length ? b : a))
      : [...grupos.entries()].find(([, g]) => g.length); // no hay alternativa
    res.push(g.pop());
    anterior = k;
  }
  return res;
}
