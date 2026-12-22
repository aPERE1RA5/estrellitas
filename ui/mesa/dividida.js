// Pantalla partida para dos jugadores, uno a cada lado de la tablet: la mitad de arriba está girada 180° para quien se sienta enfrente
// (si enfrente juega la tablet, no hace falta girarla). Cada mitad tiene su campo de juego y un lateral con la ficha y lo que lleva.
//
// Todo se toca con `alTocar` (pointerdown): Chrome solo manda «click» del primer dedo, y aquí hay cuatro manos a la vez.
import { el, boton, animar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { hayEfectos } from '../efectos.js';
import { dibujoFicha } from './comun.js';

export function alTocar(nodo, hacer) {
  nodo.addEventListener('pointerdown', (e) => { e.preventDefault(); hacer(e); });
}

/** Devuelve { zona, vivo, barra, lados: [{ nodo, campo, lateral, girado }] } con los lados en el orden de los jugadores. */
export function pantallaDividida(raiz, { clase, jugadores, volver }) {
  const abajo = jugadores[0].maquina && !jugadores[1].maquina ? 1 : 0; // una persona siempre tiene su mitad del derecho
  const lados = jugadores.map((j, i) => {
    const campo = el('div.campo-mitad');
    const lateral = el('div.lateral-mitad', el('div.ficha-mitad', dibujoFicha(j.ficha), j.maquina ? el('span.insignia-maquina', '🤖') : null));
    const girado = i !== abajo && !j.maquina;
    const nodo = el(`section.mitad${girado ? '.girada' : ''}`, { style: { '--color': j.color } }, campo, lateral);
    nodo.dataset.jugador = i;
    return { nodo, campo, lateral, girado };
  });
  const relleno = el('div.relleno-barra');
  const hueco = el('div.barra-central', { hidden: true }, relleno);
  const pantalla = el(`div.pantalla.en-familia.mesa-juego.mesa-dividida.${clase}`,
    lados[1 - abajo].nodo,
    el('div.franja-central', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), hueco),
    lados[abajo].nodo);
  raiz.replaceChildren(pantalla);
  return {
    zona: pantalla,
    lados,
    vivo: () => pantalla.isConnected,
    /** Barra del centro (tiempo que queda o lo que lleváis entre los dos): de 0 a 1. */
    barra(parte) {
      hueco.hidden = false;
      relleno.style.scale = `${Math.max(0, Math.min(1, parte))} 1`;
      hueco.dataset.parte = parte.toFixed(2);
    },
  };
}

/** «¡Preparados, listos, ya!» antes de empezar. */
export async function preparados(comun, intro) {
  await decir(intro);
  await decir(comun.mesaPreparados);
  sonar('estrella');
}

/** Un dibujo vuela desde donde estaba hasta su sitio (en coordenadas de pantalla: da igual que la mitad esté girada). */
export function volar(desde, hasta, girado) {
  if (!hayEfectos()) return;
  const [a, b] = [desde.getBoundingClientRect(), hasta.getBoundingClientRect()];
  if (!a.width || !b.width) return;
  const copia = el('div.vuela', { 'aria-hidden': 'true' }, ...[...desde.childNodes].map((n) => n.cloneNode(true)));
  Object.assign(copia.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, rotate: girado ? '180deg' : '0deg' });
  document.body.append(copia);
  const quitar = () => copia.remove();
  copia.animate([{ translate: '0 0', scale: 1 }, { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: Math.min(1, b.width / a.width) }],
    { duration: 380, easing: 'ease-in' }).finished.then(quitar, quitar);
}

export const sacudir = (nodo) => animar(nodo, 'ladea-mitad');
