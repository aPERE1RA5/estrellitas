// Primer contacto: ella saluda y explica la tienda (sin nada que leer: su dibujo, iconos y voz). Solo la primera vez.
import { el, boton, esperar, animar } from './dom.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { dibujarAvatar } from './yo.js';

export function pantallaSaludo(raiz, { comun, avatar, terminado }) {
  const figura = el('div.avatar-grande.saludo-figura', { html: dibujarAvatar(avatar, { pose: 'saluda' }) });
  const tienda = el('div.saludo-tienda', { 'aria-hidden': 'true' },
    el('span', '👗'), el('span', '🐾'), el('span', '✨'), el('span.saludo-estrella', '⭐'));
  const paso = el('div.saludo-paso');
  let fase = 1;
  const seguir = boton('▶️', async () => {
    sonar('toque');
    if (fase === 1) {
      fase = 2;
      seguir.classList.add('oculto');
      paso.replaceChildren(tienda);
      animar(figura, 'salta');
      await decir(comun.saludoTienda).catch(() => {});
      await esperar(300);
      seguir.classList.remove('oculto');
      seguir.replaceChildren('¡Vamos!');
      seguir.setAttribute('aria-label', 'Vamos');
    } else {
      terminado();
    }
  }, { clase: 'grande verde latiendo saludo-seguir', etiqueta: 'Seguir' });

  raiz.replaceChildren(el('div.pantalla.saludo',
    el('main.saludo-cuerpo', figura, paso, seguir)));
  animar(figura, 'salta');
  decir(comun.saludoAvatar);
}
