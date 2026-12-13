// Pantalla del avatar y la tienda: probar elementos y desbloquearlos con estrellas.
import { el, boton, animar } from './dom.js';
import { CATALOGO, CAPAS, dibujarAvatar } from '../core/avatar.js';
import { estrellas, desbloqueados, comprar, avatarGuardado, guardarAvatar } from '../core/tienda.js';
import { sonar } from '../core/sonidos.js';
import { decir } from '../core/audio.js';
import { confeti } from './efectos.js';
import { dibujarYo } from './yo.js';

/** preseleccion: { capa, id } para llegar con un elemento ya puesto (p. ej. el premio al terminar). */
export async function pantallaAvatar(raiz, { comun, volver, preseleccion }) {
  let guardado = await avatarGuardado();
  let prueba = { ...guardado }; // lo que se ve (puede incluir algo aún sin comprar)
  let capa = preseleccion?.capa || 'peloEstilo';
  if (preseleccion) prueba = { ...prueba, [preseleccion.capa]: preseleccion.id };
  let tengo = await desbloqueados();
  let saldo = await estrellas();

  const vista = el('div.avatar-grande');
  const contador = el('b', {}, String(saldo));
  const pestanas = el('nav.pestanas');
  const rejilla = el('div.rejilla-tienda');
  const barraCompra = el('div.barra-compra');

  function pintar() {
    // Con su ilustración subida, ella es la protagonista y el avatar de dibujos (con lo que se prueba o compra) va en un círculo pequeño.
    const yo = dibujarYo('pie');
    vista.classList.toggle('con-yo', !!yo);
    vista.innerHTML = yo ? `${yo}<span class="disfraz-mini">${dibujarAvatar(prueba)}</span>` : dibujarAvatar(prueba);
    contador.textContent = saldo;
    pestanas.replaceChildren(...CAPAS.map((c) =>
      boton(CATALOGO[c].icono, () => { capa = c; sonar('toque'); pintar(); }, {
        clase: `pestana${c === capa ? ' activa' : ''}`,
        etiqueta: c,
      })));
    rejilla.replaceChildren(...CATALOGO[capa].opciones.map((op) => {
      const bloqueado = !tengo.has(op.id);
      const b = boton(el('span.avatar-mini', { html: dibujarAvatar({ ...prueba, [capa]: op.id }) }), () => elegirOpcion(op), {
        clase: `elemento${prueba[capa] === op.id ? ' elegido' : ''}${bloqueado ? ' bloqueado' : ''}`,
      });
      if (bloqueado) b.append(el('span.precio', {}, `⭐${op.precio}`));
      return b;
    }));
    pintarCompra();
  }

  // Si lo que se está probando no está comprado, aparece el botón de desbloquear.
  function pintarCompra() {
    const pendiente = CAPAS.map((c) => CATALOGO[c].opciones.find((o) => o.id === prueba[c])).find((o) => !tengo.has(o.id));
    if (!pendiente) return barraCompra.replaceChildren();
    const alcanza = saldo >= pendiente.precio;
    barraCompra.replaceChildren(
      boton(`🔓 ⭐${pendiente.precio}`, () => desbloquear(pendiente), {
        clase: `grande comprar${alcanza ? ' verde' : ' insuficiente'}`,
        etiqueta: 'Desbloquear',
      }),
      boton('↩️', () => { prueba = { ...guardado }; pintar(); }, { clase: 'redondo', etiqueta: 'Quitar' }));
  }

  async function elegirOpcion(op) {
    sonar('toque');
    prueba = { ...prueba, [capa]: op.id };
    if (tengo.has(op.id)) {
      // Lo que ya es suyo se guarda al momento.
      guardado = { ...guardado, [capa]: op.id };
      await guardarAvatar(guardado);
    }
    pintar();
    animar(vista, 'salta');
  }

  async function desbloquear(op) {
    if (saldo < op.precio) {
      sonar('casi');
      animar(barraCompra, 'casi');
      decir(comun.faltanEstrellas);
      return;
    }
    if (await comprar(op.id)) {
      tengo = await desbloqueados();
      saldo = await estrellas();
      guardado = { ...prueba };
      await guardarAvatar(guardado);
      sonar('compra');
      confeti(vista, { cantidad: 24 });
      decir(comun.comprado);
      pintar();
      animar(vista, 'salta');
    }
  }

  raiz.replaceChildren(el('div.pantalla.tienda',
    el('header.barra',
      boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' }),
      el('span.contador-estrellas', {}, '⭐ ', contador)),
    el('main.tienda-cuerpo',
      el('div.tienda-vista', vista, barraCompra),
      el('div.tienda-catalogo', pestanas, rejilla))));
  pintar();
  decir(comun.tienda);
}
