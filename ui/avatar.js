// Pantalla del avatar y la tienda: probar elementos y desbloquearlos con estrellas.
import { el, boton, animar } from './dom.js';
import { CATALOGO, CAPAS, opcionDe, imagenesDeOpcion, imagenesDelAvatarPuesto } from '../core/avatar.js';
import { asegurarYo, asegurarMiniaturas } from '../core/imagenes.js';
import { estrellas, estrellasGanadas, desbloqueados, comprar, avatarGuardado, guardarAvatar } from '../core/tienda.js';
import { sonar } from '../core/sonidos.js';
import { decir } from '../core/audio.js';
import { confeti, vuelan } from './efectos.js';
import { FRASES_CUARTO } from '../core/cuidar.js';
import { dibujarAvatar, miniaturaDeCapa } from './yo.js';

/** preseleccion: { capa, id } para llegar con un elemento ya puesto (p. ej. el premio al terminar). */
export async function pantallaAvatar(raiz, { comun, volver, preseleccion, abrirCuarto }) {
  let guardado = await avatarGuardado();
  let prueba = { ...guardado }; // lo que se ve (puede incluir algo aún sin comprar)
  let capa = preseleccion?.capa || 'look';
  if (preseleccion?.id) prueba = { ...prueba, [preseleccion.capa]: preseleccion.id };
  let tengo = await desbloqueados();
  let saldo = await estrellas();
  const ganadas = await estrellasGanadas(); // comprar no las quita

  let celebrando = false; // un momento tras comprar: ella celebra con los brazos arriba
  const vista = el('div.avatar-grande');
  const contador = el('b', {}, String(saldo));
  const monedero = el('span.contador-estrellas', {}, '⭐ ', contador);
  const pestanas = el('nav.pestanas');
  const rejilla = el('div.rejilla-tienda');
  const barraCompra = el('div.barra-compra');

  // Las imágenes de lo que se enseña se leen de la base justo antes (solo las de la pestaña abierta y lo que lleva puesto).
  async function mostrar() {
    // Rejilla: solo miniaturas (256 px); la imagen grande, la de lo que lleva puesto o está probando.
    await asegurarYo(imagenesDelAvatarPuesto(prueba));
    await asegurarMiniaturas(CATALOGO[capa].opciones.map((o) => imagenesDeOpcion(capa, o.id)[0]).filter(Boolean));
    pintar();
  }

  function pintar() {
    vista.innerHTML = dibujarAvatar(prueba, { pose: celebrando ? 'celebra' : 'pie' });
    contador.textContent = saldo;
    pestanas.replaceChildren(...CAPAS.map((c) =>
      boton(CATALOGO[c].icono, () => { capa = c; sonar('toque'); mostrar(); }, {
        clase: `pestana${c === capa ? ' activa' : ''}`,
        etiqueta: CATALOGO[c].nombre,
      })));
    rejilla.classList.toggle('rejilla-looks', capa === 'look');
    rejilla.replaceChildren(...CATALOGO[capa].opciones.map((op) => {
      const bloqueado = !tengo.has(op.id);
      const imagen = miniaturaDeCapa(capa, op.id);
      const miniatura = imagen ? `<img src="${imagen}" alt="" draggable="false" decoding="async" loading="lazy">` : `<span class="icono-opcion">${op.icono}</span>`;
      const b = boton(el('span.avatar-mini', { html: miniatura }), () => elegirOpcion(op), {
        etiqueta: op.nombre,
        clase: `elemento${prueba[capa] === op.id ? ' elegido' : ''}${bloqueado ? ' bloqueado' : ''}`,
      });
      b.dataset.id = op.id;
      if (bloqueado) b.append(el('span.precio', {}, `⭐${op.precio}`));
      else if (op.precio) b.append(el('span.precio.brilla', { 'aria-hidden': 'true' }, `🌟${op.precio}`)); // sus estrellas siguen aquí
      return b;
    }));
    pintarCompra();
  }

  // Si lo que se está probando no está comprado, aparece el botón de desbloquear.
  function pintarCompra() {
    const pendiente = CAPAS.map((c) => opcionDe(c, prueba[c])).find((o) => !tengo.has(o.id));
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
    await mostrar();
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
      decir(FRASES_CUARTO.comprado);
      barraCompra.replaceChildren();
      contador.textContent = saldo;
      await vuelan(monedero, vista, { cantidad: 16, alLlegar: (i) => { if (i % 3 === 0) sonar('pop'); } });
      if (!vista.isConnected) return;
      confeti(vista, { cantidad: 24 });
      celebrando = true;
      pintar();
      animar(vista, 'salta');
      vista.classList.add('con-brillo');
      setTimeout(() => { celebrando = false; if (vista.isConnected) pintar(); }, 2200);
    }
  }

  raiz.replaceChildren(el('div.pantalla.tienda',
    el('header.barra',
      boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' }),
      el('div.derecha',
        abrirCuarto ? boton('🛏️', abrirCuarto, { clase: 'redondo', etiqueta: 'Mi cuarto' }) : null,
        el('span.contador-estrellas.ganadas-total', { title: 'Todas las que ha ganado' }, '🌟 ', el('b', {}, String(ganadas))),
        monedero)),
    el('main.tienda-cuerpo',
      el('div.tienda-vista', vista, barraCompra),
      el('div.tienda-catalogo', pestanas, rejilla))));
  await mostrar();
  decir(comun.tienda);
}
