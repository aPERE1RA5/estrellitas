// Zoom común para pintar (acercar, alejar y mover): el «mundo» se amplía dentro del «visor» y no deja salir el dibujo.
// Lo usan el pintar libre y los dibujos del taller. Los botones: 🔍 acercar, 🔎 alejar y ✋ mover (se enciende y se apaga).
import { boton } from './dom.js';
import { esPalma } from './lapiz.js';

export function crearZoom(visor, mundo, { sonar = () => {}, maximo = 4 } = {}) {
  let zoom = 1;
  let desp = [0, 0];
  let mano = false;
  let arrastre = null;
  visor.classList.add('visor-zoom');
  mundo.classList.add('mundo-zoom');

  function aplicar(nuevo = zoom) {
    const [vw, vh] = [visor.clientWidth, visor.clientHeight];
    const f = nuevo / zoom;
    // El zoom se hace hacia el centro de lo que se ve; el desplazamiento no deja salir el dibujo del visor.
    const x = Math.min(0, Math.max(vw * (1 - nuevo), (desp[0] - vw / 2) * f + vw / 2));
    const y = Math.min(0, Math.max(vh * (1 - nuevo), (desp[1] - vh / 2) * f + vh / 2));
    zoom = nuevo;
    desp = nuevo === 1 ? [0, 0] : [x, y];
    mundo.style.transform = nuevo === 1 ? '' : `translate(${desp[0]}px, ${desp[1]}px) scale(${zoom})`;
    visor.classList.toggle('con-zoom', zoom > 1);
  }

  // Con ✋ el arrastre mueve el dibujo; se atiende antes que el lápiz (fase de captura) para que no pinte.
  visor.addEventListener('pointerdown', (ev) => {
    if (!mano || esPalma(ev) || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    ev.stopPropagation();
    ev.preventDefault();
    visor.setPointerCapture(ev.pointerId);
    arrastre = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
  }, true);
  visor.addEventListener('pointermove', (ev) => {
    if (!arrastre || ev.pointerId !== arrastre.id) return;
    ev.stopPropagation();
    desp = [desp[0] + ev.clientX - arrastre.x, desp[1] + ev.clientY - arrastre.y];
    [arrastre.x, arrastre.y] = [ev.clientX, ev.clientY];
    aplicar(zoom);
  }, true);
  const soltar = (ev) => { if (arrastre && ev.pointerId === arrastre.id) { arrastre = null; ev.stopPropagation(); } };
  visor.addEventListener('pointerup', soltar, true);
  visor.addEventListener('pointercancel', soltar, true);

  const ponerMano = (si) => { mano = si; botonMano.classList.toggle('elegido', si); };
  const botonMano = boton('✋', () => { ponerMano(!mano); sonar('toque'); }, { clase: 'herramienta', etiqueta: 'Mover el dibujo' });
  const botones = [
    boton('🔍', () => { if (zoom < maximo) { sonar('toque'); aplicar(zoom + 1); } }, { clase: 'herramienta', etiqueta: 'Acercar' }),
    boton('🔎', () => { if (zoom > 1) { sonar('toque'); aplicar(zoom - 1); } }, { clase: 'herramienta', etiqueta: 'Alejar' }),
    botonMano,
  ];
  // Al elegir otra herramienta (lápiz, goma…) se deja de mover el dibujo.
  return { botones, apagarMano: () => ponerMano(false), get zoom() { return zoom; } };
}
