// Pantalla de inicio: avatar, estrellas y una baldosa grande por asignatura.
import { el, boton } from './dom.js';
import { crearVisual } from './visual.js';
import { dibujarAvatar } from '../core/avatar.js';
import { estrellas, avatarGuardado } from '../core/tienda.js';
import { crearMascota, alegrar } from './mascota.js';
import { sonar } from '../core/sonidos.js';

export async function pantallaInicio(raiz, { asignaturas, abrirAsignatura, abrirRepaso, abrirAvatar, abrirFamilia }) {
  const [n, avatar] = await Promise.all([estrellas(), avatarGuardado()]);

  const baldosas = asignaturas.map((a) => {
    const b = boton(crearVisual(a.icono || { tipo: 'texto', valor: a.titulo[0] }), () => abrirAsignatura(a), {
      clase: 'baldosa',
      etiqueta: a.titulo,
    });
    b.style.setProperty('--color', a.color || '#90caf9');
    return b;
  });
  baldosas.forEach((b, i) => b.style.setProperty('--i', i + 1)); // cada una flota a su ritmo

  const repaso = boton(crearVisual({ tipo: 'emoji', valor: '✨' }), abrirRepaso, {
    clase: 'baldosa repaso',
    etiqueta: 'Repaso inteligente',
  });

  // Estrellita saluda en una casilla más; si se la toca, salta contenta.
  const mascota = crearMascota({ estado: 'saluda' });
  const rincon = el('div.rincon-mascota', mascota);
  rincon.addEventListener('click', () => {
    sonar('estrella');
    alegrar(mascota);
  });

  raiz.replaceChildren(el('div.pantalla.inicio',
    el('header.barra',
      boton(el('span.avatar-mini', { html: dibujarAvatar(avatar) }), abrirAvatar, { clase: 'redondo avatar-boton', etiqueta: 'Mi avatar' }),
      el('span.contador-estrellas', {}, '⭐ ', el('b', {}, String(n))),
      boton('👪', abrirFamilia, { clase: 'redondo discreto', etiqueta: 'Familia (adultos)' })),
    el('main.baldosas', repaso, ...baldosas, rincon)));
}

/** Si una asignatura tiene varios juegos, se elige con iconos grandes. */
export function pantallaElegirJuego(raiz, { asignatura, juegos, elegir, volver }) {
  raiz.replaceChildren(el('div.pantalla.elegir-juego',
    el('header.barra', boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' })),
    el('main.baldosas',
      ...juegos.map((j) => {
        const b = boton(crearVisual({ tipo: 'emoji', valor: j.icono }), () => elegir(j), { clase: 'baldosa', etiqueta: j.id });
        b.style.setProperty('--color', asignatura.color);
        return b;
      }))));
}
