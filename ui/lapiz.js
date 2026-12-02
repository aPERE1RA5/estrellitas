// Dedo o S Pen. En Chrome el lápiz llega como Pointer Events con `pointerType === 'pen'`
// (y presión); el dedo como `touch`. Cuando se escribe con el lápiz es normal apoyar la palma,
// que llega como un toque más: aquí se ignora mientras se usa el lápiz.
let ultimoLapiz = -Infinity;

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'pen') ultimoLapiz = e.timeStamp;
  }, true);
}

/** ¿Es una palma (o un dedo) apoyado justo después de usar el lápiz? Entonces no cuenta. */
export const esPalma = (e) => e.pointerType === 'touch' && e.timeStamp - ultimoLapiz < 2500;

/** Presión entre 0 y 1 (el dedo y el ratón no la tienen: se toma 0,5). */
export const presion = (e) => (e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5);
