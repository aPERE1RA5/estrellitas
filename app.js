// Punto de entrada: carga datos y navega entre pantallas.
import { el, boton, azar } from './ui/dom.js';
import { pedirPersistencia } from './core/db.js';
import { cargarAjustes, ajustes } from './core/ajustes.js';
import { cargarTodas, cargarCursos, cargarComun, esActiva } from './core/contenido.js';
import { iniciarAudio, decir, callar } from './core/audio.js';
import { desbloquearSonido, sonar } from './core/sonidos.js';
import { mapa } from './core/progreso.js';
import { planAsignatura, planRepaso } from './core/planificador.js';
import { avatarGuardado } from './core/tienda.js';
import { dibujarAvatar } from './core/avatar.js';
import { cargarImagenes, favoritos } from './core/imagenes.js';
import { juegosDe } from './games/indice.js';
import { pantallaInicio, pantallaElegirJuego } from './ui/inicio.js';
import { ejecutarSesion, pantallaFin } from './ui/sesion.js';
import { pantallaAvatar } from './ui/avatar.js';
import { pantallaFamilia, retoAdulto } from './ui/familia.js';
import { pantallaImagenes } from './ui/imagenes.js';
import { pantallaDormir } from './ui/dormir.js';
import { iniciarModoPrueba } from './ui/prueba.js';
import { cargarTiempo, iniciarContador, agotado } from './core/tiempo.js';

const raiz = document.getElementById('app');
let asignaturas = [];
let cursos = [];
let jugables = []; // activas y con algún juego disponible (de todos los cursos)
let comun = {};

async function arrancar() {
  registrarServiceWorker();
  pedirPersistencia();
  await cargarAjustes();
  await cargarTiempo();
  await iniciarModoPrueba(); // solo hace algo si un adulto lo activó en Familia
  // El tiempo de juego cuenta en todas las pantallas de la niña, no en las de adultos.
  iniciarContador(() => !raiz.querySelector('.familia, .reto, .bienvenida, .dormir'));
  [asignaturas, cursos, comun] = await Promise.all([
    cargarTodas(), cargarCursos(), cargarComun(), cargarImagenes().catch((e) => console.warn('Imágenes', e)),
  ]);
  jugables = asignaturas.filter((a) => esActiva(a) && juegosDe(a).length);
  iniciarAudio();
  pantallaBienvenida();
}

// La primera pantalla pide un toque: así el navegador permite el sonido y la voz.
function pantallaBienvenida() {
  raiz.replaceChildren(el('div.pantalla.bienvenida',
    boton('⭐', () => {
      desbloquearSonido();
      sonar('estrella');
      decir(comun.bienvenida);
      irInicio();
    }, { clase: 'empezar', etiqueta: 'Empezar' })));
}

/** Curso elegido en Familia; si no hay, el primero que tenga algo para jugar. */
function cursoActual() {
  const conJuegos = (id) => jugables.some((a) => a.curso === id);
  const elegido = ajustes().curso;
  return cursos.find((c) => c.id === elegido && conJuegos(c.id)) || cursos.find((c) => conJuegos(c.id));
}

function irInicio() {
  callar();
  if (agotado()) return irDormir();
  const curso = cursoActual();
  pantallaInicio(raiz, {
    // En el inicio, las asignaturas de su curso. El repaso ✨ mezcla todas las ya vistas.
    asignaturas: jugables.filter((a) => a.curso === curso?.id),
    abrirAsignatura,
    abrirRepaso,
    abrirAvatar: () => pantallaAvatar(raiz, { comun, volver: irInicio }),
    abrirFamilia: () => retoAdulto(raiz, { superado: irFamilia, volver: irInicio }),
  });
}

// Se acabó el tiempo de hoy: despedida amable. Solo un adulto puede dar más tiempo (Familia).
async function irDormir() {
  pantallaDormir(raiz, {
    comun,
    avatar: await avatarGuardado(),
    abrirFamilia: () => retoAdulto(raiz, { superado: irFamilia, volver: irInicio }),
  });
}

function irFamilia() {
  callar();
  pantallaFamilia(raiz, {
    asignaturas,
    cursos,
    comun,
    volver: irInicio,
    recargar: () => location.reload(),
    irDormir,
    abrirImagenes: () => pantallaImagenes(raiz, { asignaturas, volver: irFamilia }),
  });
}

function abrirAsignatura(asignatura) {
  if (agotado()) return irInicio();
  sonar('toque');
  const juegos = juegosDe(asignatura);
  if (juegos.length === 1) return sesionAsignatura(asignatura, juegos[0].id);
  pantallaElegirJuego(raiz, {
    asignatura,
    juegos,
    elegir: (j) => sesionAsignatura(asignatura, j.id),
    volver: irInicio,
  });
}

async function sesionAsignatura(asignatura, juegoId) {
  const plan = planAsignatura(asignatura, await mapa(), ajustes().preguntasPorSesion);
  jugarSesion({ plan, juegoId, presentacion: { texto: asignatura.presentacion, idioma: asignatura.idioma } },
    () => sesionAsignatura(asignatura, juegoId));
}

async function abrirRepaso() {
  if (agotado()) return irInicio();
  sonar('toque');
  const plan = planRepaso(jugables, await mapa(), ajustes().preguntasPorSesion);
  jugarSesion({ plan, presentacion: { texto: comun.repaso } }, abrirRepaso);
}

async function jugarSesion(opciones, otraVez) {
  if (!opciones.plan.length) return irInicio();
  const { ganadas, completa } = await ejecutarSesion(raiz, { ...opciones, comun, alSalir: irInicio });
  if (!completa) return;
  pantallaFin(raiz, {
    ganadas,
    comun,
    avatarSVG: dibujarAvatar(await avatarGuardado()),
    favorito: favoritos().length ? azar(favoritos()) : null,
    // Si se acabó el tiempo, la sesión termina igual de bien, pero sin «otra vez».
    otraVez: agotado() ? null : otraVez,
    inicio: irInicio,
  });
}

function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  // En local (localhost) no se usa, para ver los cambios al momento. Añade ?sw a la URL para probarlo.
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (local && !new URLSearchParams(location.search).has('sw')) return;
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Service worker', e));
}

// Evita gestos del navegador que molestan a una niña pequeña (menú al mantener pulsado).
document.addEventListener('contextmenu', (e) => {
  if (!e.target.closest('.familia')) e.preventDefault();
});

arrancar().catch((e) => {
  console.error(e);
  raiz.replaceChildren(el('div.pantalla.error', {}, el('p', {}, '😿'), el('small', {}, String(e.message || e))));
});
