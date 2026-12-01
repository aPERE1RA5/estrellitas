// Primera vez que se abre la app: crear su personaje desde cero.
// Solo hay opciones gratuitas (piel, peinado, color de pelo y ropa). Más adelante se
// pueden cambiar y conseguir más cosas en la tienda del avatar.
import { el, boton, animar, esperar } from './dom.js';
import { confeti } from './efectos.js';
import { CATALOGO, dibujarAvatar, AVATAR_INICIAL } from '../core/avatar.js';
import { guardarAvatar, marcarAvatarCreado } from '../core/tienda.js';
import { sonar } from '../core/sonidos.js';
import { decir } from '../core/audio.js';

const CAPAS_CREACION = ['piel', 'peloEstilo', 'peloColor', 'ropa'];

export function pantallaCrearAvatar(raiz, { comun, terminado }) {
  let config = { ...AVATAR_INICIAL };
  let capa = 'piel';

  const vista = el('div.avatar-grande');
  const pestanas = el('nav.pestanas');
  const rejilla = el('div.rejilla-tienda');

  function pintar() {
    vista.innerHTML = dibujarAvatar(config);
    pestanas.replaceChildren(...CAPAS_CREACION.map((c) =>
      boton(CATALOGO[c].icono, () => { capa = c; sonar('toque'); pintar(); }, {
        clase: `pestana${c === capa ? ' activa' : ''}`,
        etiqueta: c,
      })));
    rejilla.replaceChildren(...CATALOGO[capa].opciones.filter((o) => !o.precio).map((op) =>
      boton(el('span.avatar-mini', { html: dibujarAvatar({ ...config, [capa]: op.id }) }), () => {
        config = { ...config, [capa]: op.id };
        sonar('toque');
        pintar();
        animar(vista, 'salta');
      }, { clase: `elemento${config[capa] === op.id ? ' elegido' : ''}`, etiqueta: op.id })));
  }

  async function listo() {
    await guardarAvatar(config);
    await marcarAvatarCreado();
    sonar('compra');
    confeti(vista, { cantidad: 24 });
    await esperar(800); // se ve la fiesta antes de pasar al inicio
    terminado();
  }

  raiz.replaceChildren(el('div.pantalla.tienda.crear-avatar',
    el('header.barra', el('span'), el('span')),
    el('main.tienda-cuerpo',
      el('div.tienda-vista', vista,
        el('div.barra-compra', boton('✓', listo, { clase: 'grande verde', etiqueta: 'Listo' }))),
      el('div.tienda-catalogo', pestanas, rejilla))));
  pintar();
  decir(comun.crear);
}
