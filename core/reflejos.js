// Juegos de pantalla dividida («El topo» y «Atrapa la fruta»): lógica pura, con el azar que se le pase.
const uno = (lista, azar) => lista[Math.floor(azar() * lista.length)];

/** A quién ayuda la ventaja: a la niña (quien juega con su personaje) o, si no está, al primer jugador que sea una persona. */
export function jugadorConVentaja(jugadores) {
  const persona = jugadores.findIndex((j) => !j.maquina);
  const ella = jugadores.findIndex((j) => !j.maquina && j.ficha.tipo === 'avatar');
  return ella >= 0 ? ella : Math.max(0, persona);
}

/** Milisegundos que se ve un topo y que tarda en caer una fruta: iguales para los dos o con ventaja para uno. */
export const TIEMPO_TOPO = { igual: 1900, ayuda: 2500, rapido: 1200 };
export const TIEMPO_FRUTA = { igual: 2400, ayuda: 3400, rapido: 1800 };
/** Lo que se queda sin poder tocar nada quien toca una bota o un calcetín (pedido por la familia; no se pierde ninguna fruta). */
export const PAUSA_FRUTA = { igual: 3000, ayuda: 2000, rapido: 3000 };
/** Velocidad elegida al empezar: cuánto se alarga (o se acorta) la caída. */
export const VELOCIDAD_FRUTA = { tranquila: 1.5, rapida: 1, veloz: 0.72 };
/** Ritmo de las frutas: { cae: ms en caer, cada: ms hasta la siguiente }. Van más rápido según se llena la cesta (`parte`, de 0 a 1). */
export function ritmoFruta(i, ventaja, parte = 0, azar = Math.random, velocidad = 'rapida') {
  const v = VELOCIDAD_FRUTA[velocidad];
  const cae = tiempoDe(TIEMPO_FRUTA, i, ventaja) * v;
  const prisa = 1 - 0.35 * Math.max(0, Math.min(1, parte));
  return { cae: cae * prisa, cada: (480 + azar() * 300) * prisa * ((1 + v) / 2) }; // caen las mismas para los dos, también con ventaja
}
export const tiempoDe = (tabla, i, ventaja) => (ventaja < 0 ? tabla.igual : i === ventaja ? tabla.ayuda : tabla.rapido);

export const PUNTOS_TOPO = { topo: 1, fiesta: 2, nube: 0 };
export const META_TOPO_JUNTOS = 30; // «juntos» no tiene reloj: se llena la barra entre los dos

/** El siguiente topo: { agujero (uno libre, o -1 si no hay), tipo }. */
export function siguienteTopo(agujeros, ocupados, azar = Math.random) {
  const libres = Array.from({ length: agujeros }, (_, i) => i).filter((i) => !ocupados.includes(i));
  const r = azar();
  return { agujero: libres.length ? uno(libres, azar) : -1, tipo: r < 0.12 ? 'nube' : r < 0.26 ? 'fiesta' : 'topo' };
}

export const FRUTAS = ['🍎', '🍓', '🍌', '🍉', '🍇', '🍊', '🍐'];
export const VALOR_FRUTA = { fruta: 1, arcoiris: 2, bota: 0, calcetin: 0 };
export const COLUMNAS_FRUTA = 5;

/** Lo siguiente que cae: { tipo, emoji, columna }, nunca por la misma columna que lo anterior (no se tapan). */
export function siguienteFruta(anterior = -1, azar = Math.random) {
  const r = azar();
  const tipo = r < 0.11 ? 'bota' : r < 0.22 ? 'calcetin' : r < 0.3 ? 'arcoiris' : 'fruta';
  return {
    tipo,
    emoji: tipo === 'fruta' ? uno(FRUTAS, azar) : { bota: '👢', arcoiris: '🌈' }[tipo] || '',
    columna: uno(Array.from({ length: COLUMNAS_FRUTA }, (_, i) => i).filter((c) => c !== anterior), azar),
  };
}

/** De vez en cuando la tablet también se equivoca y toca una bota o un calcetín. */
export const despisteTablet = (nivel, azar = Math.random) => azar() < (nivel === 'lista' ? 0.08 : 0.2);

/** ¿La tablet toca esto? Y cuánto tarda (ms). Nunca toca nubes, botas ni calcetines. */
export function reflejoTablet(nivel, valor, azar = Math.random) {
  if (!valor || azar() > (nivel === 'lista' ? 0.8 : 0.45)) return null;
  return (nivel === 'lista' ? 600 : 1000) + azar() * 500;
}
