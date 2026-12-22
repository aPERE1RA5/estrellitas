// Mini parchís («Jugamos en familia»): lógica pura. Un anillo de 24 casillas y una o dos fichas por jugador.
//
// El `progreso` de una ficha: 0 = en casa, 1…24 = casillas recorridas del anillo (contadas desde su salida), 25 = ha llegado.
// El dibujo del anillo se repite cada 6 casillas, así que todos los jugadores se encuentran lo mismo, salgan de donde salgan.
export const PARCHIS = { casillas: 24, meta: 25, puente: 3 };

/** Lados del tablero (0 arriba, 1 derecha, 2 abajo, 3 izquierda) según cuántos juegan: con dos, enfrente uno de otro. */
export const ladosParchis = (n) => (n === 2 ? [2, 0] : [2, 3, 0, 1].slice(0, n));

/** Qué casilla del anillo (0…23, en el sentido del reloj desde la esquina de arriba a la izquierda) es ese progreso para ese lado. */
export const casillaAnillo = (lado, progreso) => (6 * lado + 3 + progreso) % PARCHIS.casillas;

/** 'segura' (nadie come a nadie), 'estrella' (tira otra vez), 'puente' (salta tres) o null. Vale para cualquier lado. */
export const tipoParchis = (progreso) => ({ 1: 'segura', 3: 'estrella', 5: 'puente' }[progreso >= 1 && progreso <= PARCHIS.casillas ? progreso % 6 : 0] || null);

/** Última casa segura por la que pasó una ficha: hasta ahí rebota si la comen (nunca vuelve a empezar). */
export const casaSegura = (progreso) => Math.floor((progreso - 1) / 6) * 6 + 1;

/** Fichas de un jugador que se pueden mover: todas las que no han llegado (salir de casa vale con cualquier número). */
export const movibles = (suyas) => suyas.flatMap((p, k) => (p < PARCHIS.meta ? [k] : []));

/**
 * Mover la ficha k del jugador j. No muta nada. `fichas`: [[progreso, progreso], …]; `lados`: el lado de cada jugador.
 * Devuelve { camino (progresos que pisa contando), efecto, final, comidas: [{ j, k, a }], llega, gana, otra, fichas }.
 */
export function moverParchis(fichas, lados, j, k, dado) {
  const desde = fichas[j][k];
  const camino = [];
  for (let p = desde + 1; p <= Math.min(desde + dado, PARCHIS.meta); p++) camino.push(p); // para llegar no hace falta el número exacto
  const pisa = camino.at(-1);
  const tipo = tipoParchis(pisa);
  const final = tipo === 'puente' ? Math.min(pisa + PARCHIS.puente, PARCHIS.meta) : pisa;
  const nuevas = fichas.map((l) => [...l]);
  nuevas[j][k] = final;
  const comidas = [];
  if (final < PARCHIS.meta && tipoParchis(final) !== 'segura') {
    const casilla = casillaAnillo(lados[j], final);
    fichas.forEach((suyas, otro) => otro !== j && suyas.forEach((p, i) => {
      if (p < 1 || p >= PARCHIS.meta || casillaAnillo(lados[otro], p) !== casilla) return;
      nuevas[otro][i] = casaSegura(p);
      comidas.push({ j: otro, k: i, a: nuevas[otro][i] });
    }));
  }
  const gana = nuevas[j].every((p) => p === PARCHIS.meta);
  return { camino, efecto: tipo === 'segura' ? null : tipo, final, comidas, llega: final === PARCHIS.meta, gana, otra: tipo === 'estrella' && !gana, fichas: nuevas };
}

/** Qué ficha mueve la tablet: «facil», cualquiera; «lista», la que más le conviene. */
export function jugadaParchis(fichas, lados, j, dado, nivel = 'facil', azar = Math.random) {
  const pueden = movibles(fichas[j]);
  if (nivel !== 'lista') return pueden[Math.floor(azar() * pueden.length)];
  const valor = (k) => {
    const m = moverParchis(fichas, lados, j, k, dado);
    return (m.llega ? 50 : 0) + m.comidas.length * 30 + (m.otra ? 20 : 0) + (m.efecto === 'puente' ? 12 : 0) + (tipoParchis(m.final) === 'segura' ? 10 : 0) + m.final / 10;
  };
  return pueden.reduce((a, b) => (valor(b) > valor(a) ? b : a));
}
