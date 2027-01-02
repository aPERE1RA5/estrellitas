// Punto de entrada: carga datos y navega entre pantallas.
import { el, boton, esperar } from './ui/dom.js';
import { crearMascota, alegrar } from './ui/mascota.js';
import { pedirPersistencia, contar, MODO_PRUEBA } from './core/db.js';
import { diasDesdeUltimaCopia, DIAS_AVISO_COPIA } from './core/copia.js';
import { cargarAjustes, ajustes } from './core/ajustes.js';
import { premiarTrofeos } from './core/trofeos.js';
import { cargarTodas, cargarCursos, cargarComun, esActiva } from './core/contenido.js';
import { iniciarAudio, decir, callar } from './core/audio.js';
import { desbloquearSonido, prepararSonidos, sonar } from './core/sonidos.js';
import { vigilarMusica } from './core/musica.js';
import { mapa, resumenAsignatura } from './core/progreso.js';
import { dominado } from './core/repaso.js';
import { premiarSesion } from './core/coleccion.js';
import { nivelDe, dificultadDe, idsDeJuegos, dificultadesDeJuegos, elegirNivel, completada, abreOtras, todasDificultades, VICTORIAS_PARA_SUBIR } from './core/dificultad.js';
import { planDeJuego, planRepaso } from './core/planificador.js';
import { avatarGuardado, saludoHecho, marcarSaludoHecho, proximoPremio } from './core/tienda.js';
import { dibujarAvatar, tieneImagen } from './ui/yo.js';
import { imagenesDeOpcion } from './core/avatar.js';
import { PAGINAS } from './core/coleccion.js';
import { cargarImagenes, asegurarFondos, asegurarPegatinas, asegurarYo, asegurarTemaYo, cargarTodoYo, clavesFavoritos, urlImagen, urlIcono } from './core/imagenes.js';
import { fraseCerrado } from './core/frases.js';
import { juegosDe, cargarJuegosDe, tieneJuegos, sePuedePreguntar, INFO_JUEGOS } from './games/indice.js';
import { pantallaInicio, pantallaElegirJuego, dibujosDelMapa } from './ui/inicio.js';
import { ejecutarSesion, pantallaFin } from './ui/sesion.js';
import { iniciarModoPrueba } from './ui/prueba.js';
import { comprobarGuardado } from './ui/guardado.js';
import { destello } from './ui/efectos.js';
import { cargarEstilos } from './ui/estilos.js';
import { iniciarIlustraciones, prepararDibujos, pausarDibujos } from './ui/ilustraciones.js';
import { aplicarFondo } from './ui/fondos.js';
import { aplicarTema, visitaDelMapa, poseDeTemporada } from './ui/temas.js';
import { cargarTiempo, iniciarContador, agotado, limitada, pantallaLibre } from './core/tiempo.js';

const raiz = document.getElementById('app');
let asignaturas = [];
let cursos = [];
let jugables = []; // activas y con algún juego disponible (de todos los cursos)
let comun = {};

async function arrancar() {
  registrarServiceWorker();
  pedirPersistencia();
  await cargarAjustes();
  aplicarTema(); // el tema de temporada (Navidad, Halloween, verano…) según la fecha
  await iniciarIlustraciones(); // los dibujos que sustituyen a los emojis (si faltan, se ven los emojis)
  document.body.classList.toggle('sin-animaciones', ajustes().animaciones === false);
  await cargarTiempo();
  await iniciarModoPrueba(); // solo hace algo si un adulto lo activó en Familia
  // El tiempo de juego cuenta en todas las pantallas de la niña, no en las de adultos.
  // Jugamos en familia y el taller cuentan o no según el ajuste de la familia (Familia → Tiempo).
  iniciarContador(() => {
    const pantalla = raiz.querySelector('.pantalla');
    return !raiz.querySelector('.familia, .reto, .bienvenida, .dormir') && !(pantalla && pantallaLibre(pantalla.classList, { adulto: mesaConAdulto }));
  });
  [asignaturas, cursos, comun] = await Promise.all([
    cargarTodas(), cargarCursos(), cargarComun(), cargarImagenes().catch((e) => console.warn('Imágenes', e)),
  ]);
  aplicarTema(); // otra vez: ya están cargadas las imágenes propias de los temas (si las hay)
  jugables = asignaturas.filter((a) => esActiva(a) && tieneJuegos(a)); // los juegos se cargan al abrir cada asignatura
  iniciarAudio();
  vigilarMusica(raiz, { antes: () => esperar(600).then(sinInstalar) }); // música de ambiente según la pantalla (inicio, mapa, taller y juegos en familia)
  pantallaBienvenida();
  comprobarGuardado(); // si la tablet no puede guardar, un aviso para los mayores
}

const ESPERA_SALTO = 450; // Estrellita salta un momento (se ve que ha respondido) antes de pasar al mapa

// La primera pantalla pide un toque: así el navegador permite el sonido y la voz.
async function pantallaBienvenida() {
  const mascota = crearMascota({ estado: 'saluda', tam: '100%' });
  // Si la familia ha puesto un personaje de visita para el tema de ahora, aparece junto a Estrellita.
  await asegurarTemaYo().catch(() => {});
  const visita = visitaDelMapa();
  const avatar = await avatarGuardado();
  const yoBienvenida = poseDeTemporada() || (tieneImagen(avatar) ? dibujarAvatar(avatar, { pose: 'mochila', acompanantes: false }) : null); // vestida de la temporada, o su ilustración si la familia la ha subido
  raiz.replaceChildren(el('div.pantalla.bienvenida',
    boton(mascota, async () => {
      desbloquearSonido();
      sonar('estrella');
      alegrar(mascota); // salta contenta un momento antes de pasar
      // La primera vez, antes de jugar, ella saluda y explica la tienda.
      if (!(await saludoHecho())) {
        await esperar(700);
        return irSaludo();
      }
      decir(comun.bienvenida);
      conservarVoz = true;
      inicioPreparado = datosInicio();
      await Promise.all([esperar(ESPERA_SALTO), inicioPreparado.catch(() => {})]);
      irInicio();
    }, { clase: 'empezar', etiqueta: 'Empezar' }),
    yoBienvenida ? el('span.visita-bienvenida.yo-bienvenida', { 'aria-hidden': 'true', html: yoBienvenida }) : null,
    visita && !yoBienvenida ? el('span.visita-bienvenida', { 'aria-hidden': 'true', html: visita.html }) : null));
  setTimeout(() => prepararMapa().catch(() => {}), 300); // cuando ya se ve la portada
}

/** Con la portada en pantalla: los juegos que hacen falta para saber qué lugares están cerrados y los dibujos del mapa. */
async function prepararMapa() {
  await sinInstalar();
  prepararSonidos(); // antes de que toque: el primer toque ya suena
  await datosInicio(); // solo para dejarlo todo cargado: los datos se vuelven a leer al tocar
  await asegurarTemaYo();
  prepararDibujos(dibujosDelMapa(asignaturasDelCurso()));
}

async function irSaludo() {
  const avatar = await avatarGuardado();
  (await cargar.saludo()).pantallaSaludo(raiz, {
    comun,
    avatar,
    terminado: async () => {
      await marcarSaludoHecho();
      irInicio();
    },
  });
}

/** Curso elegido en Familia; si no hay, el primero que tenga algo para jugar. */
function cursoActual() {
  const conJuegos = (id) => jugables.some((a) => a.curso === id);
  const elegido = ajustes().curso;
  return cursos.find((c) => c.id === elegido && conJuegos(c.id)) || cursos.find((c) => conJuegos(c.id));
}

// Los datos del mapa se pueden ir leyendo antes de pintarlo (en la portada, mientras Estrellita salta): así no se suman las esperas.
let inicioPreparado = null;

let conservarVoz = false; // la portada acaba de decir «bienvenida»: al pasar al mapa no se corta
async function irInicio() {
  if (conservarVoz) conservarVoz = false; else callar();
  aplicarFondo('base');
  if (agotado()) return irDormir();
  const datos = await (inicioPreparado || datosInicio());
  inicioPreparado = null;
  entrada = null;
  await asegurarTemaYo().catch(() => {}); // ella vestida de la temporada (si cambió el tema en Familia)
  pantallaInicio(raiz, {
    ...datos,
    abrirAsignatura,
    precargar: prepararEntrada,
    abrirAlbum: () => irAlbum(),
    abrirTaller: () => irTaller(),
    abrirMesa: () => irMesa(),
    abrirRepaso,
    abrirCuarto: irCuarto,
    abrirFamilia: () => retoAdulto(raiz, { superado: irFamilia, volver: irInicio }),
  });
  precargarEnReposo(datos.asignaturas);
}

/** En el mapa, las asignaturas de su curso. El repaso ✨ mezcla todas las ya vistas. */
function asignaturasDelCurso() {
  const curso = cursoActual();
  return jugables.filter((a) => a.curso === curso?.id);
}

async function datosInicio() {
  const delCurso = asignaturasDelCurso();
  const regs = await mapa();
  // Asignaturas cerradas hasta superar el nivel 2 en todos los juegos de las que piden (`requiere`), si la familia no lo ha apagado.
  const requeridas = [...new Set(delCurso.flatMap((a) => a.requiere || []))];
  // En modo prueba no hay asignaturas cerradas: el adulto tiene que poder probar todos los juegos.
  const difs = ajustes().bloqueos === false || (MODO_PRUEBA && !ajustes().simularBloqueos) ? {} : await todasDificultades(requeridas.map((id) => jugables.find((x) => x.id === id)).filter(Boolean));
  const bloqueadas = delCurso.map((a) => {
    if ((ajustes().abiertas || []).includes(a.id)) return null;
    const faltan = (a.requiere || []).filter((id) => difs[id] && !abreOtras(difs[id]));
    if (!faltan.length) return null;
    const nombres = faltan.map((id) => jugables.find((x) => x.id === id)?.titulo || id);
    return { faltan, iconos: faltan.map((id) => jugables.find((x) => x.id === id)?.icono).filter(Boolean), texto: fraseCerrado(nombres) };
  });
  const copiaPendiente = (regs.size > 0 || (await contar('imagenes')) > 0) && ((await diasDesdeUltimaCopia()) ?? Infinity) > DIAS_AVISO_COPIA;
  return { copiaPendiente, asignaturas: delCurso, bloqueadas, resumenes: delCurso.map((a) => resumenAsignatura(a, regs)) };
}

/**
 * Lo que necesita una asignatura para abrirse (sus juegos y, si tiene, las lecciones). Se pide en cuanto toca el lugar
 * (a la vez que el saltito) o antes, en reposo: así al abrirla ya está todo y no se nota la carga.
 */
const preparadas = new Map();
function prepararAsignatura(asignatura) {
  if (!preparadas.has(asignatura.id)) {
    const promesa = Promise.all([
      cargarJuegosDe([asignatura]),
      asignatura.aprende?.lecciones?.length ? import('./core/lecciones.js') : null,
    ]);
    promesa.catch(() => preparadas.delete(asignatura.id));
    preparadas.set(asignatura.id, promesa);
  }
  return preparadas.get(asignatura.id);
}

/** Con el mapa ya en pantalla y la tablet sin hacer nada, se van preparando (de una en una) las asignaturas y las pantallas que más usa. */
let enReposo = false;
function precargarEnReposo(delCurso) {
  if (enReposo) return;
  enReposo = true;
  const tareas = [
    prepararAlbum,
    ...delCurso.map((a) => async () => {
      await prepararAsignatura(a);
      prepararDibujos(juegosDe(a).map((j) => urlIcono(`juego-${j.id}`) || j.icono));
    }),
    () => cargar.cuarto(), () => cargar.avatar(), () => cargar.taller(), () => cargar.aprende(), () => cargar.reino(),
  ];
  const cuandoPueda = (fn) => ('requestIdleCallback' in self ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 300));
  const siguiente = () => {
    const tarea = tareas.shift();
    if (!tarea) return;
    cuandoPueda(() => sinInstalar().then(tarea).catch(() => {}).finally(siguiente));
  };
  setTimeout(siguiente, 1500); // que primero se pinte el mapa y empiece su música
}

/** El álbum es lo que más tardaba en abrirse: su código, sus estilos, las pegatinas de la familia y los dibujos de la primera página. */
async function prepararAlbum() {
  const [album] = await Promise.all([cargar.album(), cargarEstilos('album'), asegurarPegatinas()]);
  prepararDibujos(album.dibujosDelAlbum(PAGINAS.slice(0, 1)));
}

async function irAlbum(pagina, volver = irInicio) {
  callar();
  sonar('toque');
  const [album] = await Promise.all([cargar.album(), cargarEstilos('album'), asegurarPegatinas(), asegurarFondos(['album'])]);
  aplicarFondo('album');
  album.pantallaAlbum(raiz, { comun, volver, pagina, asignaturas: jugables });
}

// Pantallas poco usadas (y pesadas): se descargan y se leen solo cuando se abren, para que el mapa arranque antes.
const cargar = {
  album: () => import('./ui/album.js'),
  avatar: () => import('./ui/avatar.js'),
  cuarto: () => import('./ui/cuarto.js'),
  cuidar: () => import('./ui/cuidar.js'),
  estudio: () => import('./ui/estudio.js'),
  saludo: () => import('./ui/saludo.js'),
  dormir: () => import('./ui/dormir.js'),
  taller: () => import('./ui/taller.js'),
  mesa: () => import('./ui/mesa/index.js'),
  reino: () => import('./ui/reino/index.js'),
  cuentos: () => import('./ui/cuentos/index.js'),
  familia: () => import('./ui/familia.js'),
  imagenes: () => import('./ui/imagenes.js'),
  aprende: () => import('./ui/aprende.js'),
};
const retoAdulto = (...args) => cargar.familia().then((m) => m.retoAdulto(...args));

// ¿Se ha acabado el tiempo en esta zona? Nunca si la familia la dejó sin límite, ni en Jugamos en familia abierta por un adulto desde Familia.
let mesaConAdulto = false;
const sinTiempoEn = (zona) => limitada(zona) && !(zona === 'familia' && mesaConAdulto) && agotado();

async function irTaller() {
  if (sinTiempoEn('taller')) return irInicio();
  callar();
  sonar('toque');
  const [taller] = await Promise.all([cargar.taller(), asegurarFondos(['taller'])]);
  aplicarFondo('taller');
  taller.pantallaTaller(raiz, { comun, volver: irInicio, alGuardar: () => irAlbum('cuadros'), agotado: () => sinTiempoEn('taller') });
}

async function abrirAvatar(preseleccion) {
  const [{ pantallaAvatar }] = await Promise.all([cargar.avatar(), asegurarFondos(['avatar'])]);
  aplicarFondo('avatar');
  pantallaAvatar(raiz, { comun, volver: irInicio, abrirCuarto: irCuarto, ...(preseleccion ? { preseleccion } : {}) });
}

// Su cuarto: lo que se ha comprado, para jugar con ello (armario, mascotas que se cuidan, estudio de fotos). Cuenta en el tiempo del día.
async function irCuarto() {
  if (agotado()) return irInicio();
  callar();
  sonar('toque');
  const [{ pantallaCuarto }] = await Promise.all([cargar.cuarto(), cargarEstilos('cuarto'), asegurarFondos(['cuarto'])]);
  aplicarFondo('base');
  await pantallaCuarto(raiz, {
    volver: irInicio,
    abrirTienda: (capa) => abrirAvatar(capa ? { capa } : undefined),
    abrirCuidar: irCuidar,
    abrirEstudio: irEstudio,
    abrirFotos: () => irAlbum('fotos', irCuarto),
  });
}
async function irCuidar(mascota) {
  if (agotado()) return irInicio();
  const [{ pantallaCuidar }] = await Promise.all([cargar.cuidar(), cargarEstilos('cuarto')]);
  await pantallaCuidar(raiz, { mascota, volver: irCuarto });
}
async function irEstudio() {
  if (agotado()) return irInicio();
  const [{ pantallaEstudio }] = await Promise.all([cargar.estudio(), cargarEstilos('cuarto')]);
  await pantallaEstudio(raiz, { volver: irCuarto, abrirFotos: () => irAlbum('fotos', irCuarto) });
}
// Jugamos en familia: por defecto sin límite (se juega con un adulto); la familia puede hacer que cuente en el tiempo del día.
async function irMesa(volver = irInicio) {
  mesaConAdulto = volver === irFamilia;
  if (sinTiempoEn('familia')) return irInicio();
  callar();
  sonar('toque');
  const [{ pantallaMesa, cargarEstilosMesa }, avatar] = await Promise.all([cargar.mesa(), avatarGuardado(), asegurarFondos(['mesa'])]);
  await cargarEstilosMesa(); // los estilos de los juegos de mesa (24 KB) solo se descargan al abrir «Jugamos en familia»
  aplicarFondo('mesa');
  pantallaMesa(raiz, { comun, avatar, volver, agotado: () => sinTiempoEn('familia'), abrir: { reino: () => irReino(volver), cuentos: () => irCuentos(volver) } });
}

// El Reino de las Estrellas Perdidas (se abre desde «Jugamos en familia», con su mismo límite): se guarda en cada prueba, así que
// parar no pierde nada.
async function irReino(volverDeMesa = irInicio) {
  const sinTiempo = () => sinTiempoEn('familia');
  if (sinTiempo()) return irInicio();
  callar();
  aplicarFondo('base');
  sonar('toque');
  const [{ pantallaReino }, avatar] = await Promise.all([cargar.reino(), avatarGuardado()]);
  await pantallaReino(raiz, { avatar, volver: () => (sinTiempo() ? irInicio() : irMesa(volverDeMesa)), agotado: sinTiempo });
}

// La librería: se elige el cuento por su portada.
async function irCuentos(volverDeMesa = irInicio) {
  if (sinTiempoEn('familia')) return irInicio();
  callar();
  sonar('toque');
  const [{ pantallaLibreria }] = await Promise.all([cargar.cuentos(), asegurarFondos(['cuentos'])]);
  aplicarFondo('cuentos');
  await pantallaLibreria(raiz, { volver: () => irMesa(volverDeMesa), abrir: (id) => irCuento(id, volverDeMesa) });
}

// Los cuentos animados, con el límite de «Jugamos en familia». Uno empezado se acaba siempre.
async function irCuento(id, volverDeMesa) {
  const sinTiempo = () => sinTiempoEn('familia');
  if (sinTiempo()) return irInicio();
  aplicarFondo('base');
  const { pantallaCuento } = await cargar.cuentos();
  await pantallaCuento(raiz, { id, volver: () => (sinTiempo() ? irInicio() : irCuentos(volverDeMesa)), agotado: sinTiempo, sinInstalar });
}

// Se acabó el tiempo de hoy: despedida amable. Solo un adulto puede dar más tiempo (Familia).
async function irDormir() {
  await asegurarYo(['duerme', 'estrella-duerme', 'fondo-dormir']).catch(() => {}); // ella en pijama y Estrellita durmiendo (si la familia las ha subido)
  (await cargar.dormir()).pantallaDormir(raiz, {
    comun,
    avatar: await avatarGuardado(),
    // Lo que la familia dejó sin límite sigue abierto.
    puertas: [
      limitada('familia') ? null : { icono: '🎲', etiqueta: 'Jugamos en familia', abrir: () => irMesa() },
      limitada('taller') ? null : { icono: '🎨', etiqueta: 'Taller', abrir: irTaller },
    ].filter(Boolean),
    abrirFamilia: () => retoAdulto(raiz, { superado: irFamilia, volver: irInicio }),
  });
}

async function irFamilia() {
  callar();
  aplicarFondo('base');
  const { pantallaFamilia } = await cargar.familia();
  pantallaFamilia(raiz, {
    asignaturas,
    cursos,
    comun,
    volver: irInicio,
    recargar: () => location.reload(),
    irDormir,
    abrirImagenes: async () => { await cargarTodoYo(); (await cargar.imagenes()).pantallaImagenes(raiz, { asignaturas, volver: irFamilia }); },
    abrirMesa: () => irMesa(irFamilia),
    // Modo prueba: ver la introducción de la primera vez sin marcar nada (al terminar vuelve a Familia).
    verIntroduccion: async () => {
      const avatar = await avatarGuardado();
      (await cargar.saludo()).pantallaSaludo(raiz, { comun, avatar, terminado: irFamilia });
    },
  });
}

/**
 * Todo lo que hace falta para pintar una asignatura (juegos, lecciones, niveles y fondo), leído a la vez. Se empieza al apoyar el dedo en
 * su lugar del mapa, así que está listo cuando acaba el saltito. Solo vale para esa entrada: al volver al mapa se lee otra vez.
 */
let entrada = null;
function prepararEntrada(asignatura) {
  if (entrada?.id !== asignatura.id) {
    const datos = Promise.all([
      prepararAsignatura(asignatura).then(async ([, lecciones]) => {
        const juegos = juegosDe(asignatura);
        return { lecciones, juegos, niveles: await dificultadesDeJuegos(asignatura.id, juegos.map((j) => j.id)) }; // cada juego tiene su nivel
      }),
      asignatura.aprende?.lecciones?.length ? import('./core/lecciones.js').then((l) => l.leccionesVistas()) : null,
      asegurarFondos([asignatura.id]),
    ]).then(([d, vistas]) => ({ ...d, vistas }));
    datos.catch(() => { entrada = null; });
    entrada = { id: asignatura.id, datos };
  }
  return entrada.datos;
}

async function abrirAsignatura(asignatura) {
  if (agotado()) return irInicio();
  sonar('toque');
  const { lecciones, juegos, niveles, vistas } = await prepararEntrada(asignatura);
  entrada = null;
  aplicarFondo(asignatura.id); // cada asignatura tiene su fondo (letras, números, formas…)
  // Minilecciones «Aprende» (si la asignatura tiene): la baldosa late mientras haya alguna sin ver.
  let aprende = null;
  if (lecciones) {
    const nuevas = lecciones.nuevasDe(vistas, asignatura);
    aprende = {
      nuevas: nuevas.length, total: asignatura.aprende.lecciones.length, abrir: () => irAprende(asignatura),
      lecciones: asignatura.aprende.lecciones.map((l) => ({ icono: l.icono, nueva: nuevas.includes(l) })),
    };
  }
  // Siempre se pasa por aquí: elegir juego y nivel (los niveles altos están bloqueados hasta ganar los anteriores).
  pantallaElegirJuego(raiz, {
    aprende,
    asignatura,
    juegos,
    comun,
    niveles,
    victorias: VICTORIAS_PARA_SUBIR,
    elegirNivel: (juegoId, n) => elegirNivel(asignatura.id, n, juegoId),
    elegir: (j) => sesionAsignatura(asignatura, j.id),
    volver: irInicio,
  });
}

// «Aprende»: explicación animada con voz antes de practicar. Al terminar, ▶️ lleva al juego con el que se practica.
async function irAprende(asignatura) {
  if (agotado()) return irInicio();
  callar();
  sonar('toque');
  const [{ pantallaAprende }] = await Promise.all([cargar.aprende(), cargarEstilos('aprende')]);
  pantallaAprende(raiz, {
    asignatura,
    comun,
    volver: () => abrirAsignatura(asignatura),
    practicar: async (juegoId) => {
      if (agotado()) return irInicio();
      await cargarJuegosDe([asignatura]);
      const juegos = juegosDe(asignatura);
      sesionAsignatura(asignatura, (juegos.find((j) => j.id === juegoId) || juegos[0]).id);
    },
  });
}

async function sesionAsignatura(asignatura, juegoId) {
  await cargarJuegosDe([asignatura]);
  const juego = juegosDe(asignatura).find((j) => j.id === juegoId);
  // Cada juego puede pedir ítems concretos (contar: los que tienen cantidad) y un máximo (memoria: 6 parejas).
  const opciones = await nivelDe(asignatura.id, juegoId, !!asignatura.suave); // dificultad de este juego (2 a 5)
  const plan = planDeJuego(asignatura, juego, await mapa(), { opciones, preguntas: ajustes().preguntasPorSesion });
  jugarSesion({ plan, juegoId, presentacion: { texto: asignatura.presentacion, idioma: asignatura.idioma } },
    () => sesionAsignatura(asignatura, juegoId));
}

async function abrirRepaso() {
  if (agotado()) return irInicio();
  sonar('toque');
  const regs = await mapa();
  // Solo preguntas que algún juego sepa hacer (hay que tener cargados los juegos de lo que ya ha visto).
  const vistas = new Set([...regs.values()].map((r) => r.asignatura));
  await cargarJuegosDe(jugables.filter((a, i) => i === 0 || vistas.has(a.id)));
  const plan = planRepaso(jugables, regs, ajustes().preguntasPorSesion, { sirve: sePuedePreguntar });
  jugarSesion({ plan, presentacion: { texto: comun.repaso } }, abrirRepaso);
}

async function jugarSesion(opciones, otraVez) {
  if (!opciones.plan.length) return irInicio();
  const unica = new Set(opciones.plan.map((p) => p.asignatura.id)).size === 1 ? opciones.plan[0].asignatura : null;
  const { resultados, ganadas, completa, victoria, nivel } = await ejecutarSesion(raiz, { ...opciones, comun, alSalir: irInicio });
  if (!completa) return;
  if (!resultados.length) return irInicio(); // no se ha podido preguntar nada: al mapa, sin celebrar
  const avatar = await avatarGuardado();
  // Pegatinas para el álbum: por los temas que ha llegado a dominar y por practicar (ver core/coleccion.js).
  const regs = await mapa();
  const dominados = jugables.reduce((n, a) => n + a.items.filter((it) => dominado(regs.get(`${a.id}/${it.id}`))).length, 0);
  const { pegatinas, personaje, personajeNuevo } = await premiarSesion({ dominados, favoritos: clavesFavoritos() }).catch((e) => { console.error(e); return { pegatinas: [], personaje: null, personajeNuevo: false }; });
  // Progreso de la asignatura que se ha jugado: nivel (de 1 a 3), estrellitas de lo dominado y juego siguiente.
  let progreso = null;
  let siguiente = null;
  let trofeos = [];
  if (unica) {
    const dif = await dificultadDe(unica.id, null, await idsDeJuegos(unica)); // resumen de todos sus juegos (trofeos)
    const difAntes = nivel?.antes || dif;
    const difJuego = nivel?.despues || dif;
    // Trofeos de la asignatura (🏅 todos los niveles de su edad, 🏆 todo dominado): se celebran una sola vez.
    const nuevos = await premiarTrofeos({ asignatura: unica.id, completada: completada(dif), porcentaje: resumenAsignatura(unica, regs).porcentaje })
      .catch((e) => { console.error(e); return []; });
    trofeos = nuevos.map((tipo) => ({ tipo, titulo: unica.titulo, icono: unica.icono, color: unica.color }));
    progreso = {
      icono: unica.titulo, nivel: difAntes.elegido, maximo: difJuego.maximo, sube: difJuego.desbloqueado > difAntes.desbloqueado,
      nuevo: difJuego.desbloqueado, porcentaje: resumenAsignatura(unica, regs).porcentaje,
    };
    const juegos = juegosDe(unica);
    const actual = juegos.findIndex((j) => j.id === opciones.juegoId);
    if (juegos.length > 1 && actual >= 0) {
      const j = juegos[(actual + 1) % juegos.length];
      siguiente = { nombre: (INFO_JUEGOS[j.id] || [j.id])[0], alPulsar: () => sesionAsignatura(unica, j.id) };
    }
    // Si ha ganado y ya tiene abierto un nivel más alto, «siguiente» es el mismo juego en el nivel siguiente.
    const subeNivel = victoria && opciones.juegoId && difJuego.desbloqueado > difAntes.elegido;
    if (subeNivel) {
      const n = difAntes.elegido + 1;
      siguiente = { nivel: n, nombre: `Nivel ${n}`, alPulsar: async () => { await elegirNivel(unica.id, n, opciones.juegoId); sesionAsignatura(unica, opciones.juegoId); } };
    }
  }
  // El premio al que se acerca (o que ya puede canjear): se ve con el personaje puesto.
  const p = await proximoPremio();
  if (p) await asegurarYo(imagenesDeOpcion(p.capa, p.id));
  const premio = p && {
    svg: dibujarAvatar({ ...avatar, [p.capa]: p.id }, { acompanantes: true }),
    precio: p.precio,
    saldo: p.saldo,
    puedeCanjear: p.puedeCanjear,
    canjear: () => { aplicarFondo('base'); abrirAvatar({ capa: p.capa, id: p.id }); },
  };
  pantallaFin(raiz, {
    ganadas,
    comun,
    premio,
    pegatinas,
    abrirAlbum: irAlbum,
    avatarSVG: dibujarAvatar(avatar, { pose: 'celebra' }),
    favorito: personaje ? urlImagen(personaje) : null, // solo los que son suyos: el que sale aquí tiene que estar en su álbum
    personajeNuevo,
    progreso,
    trofeos,
    siguiente: agotado() ? null : siguiente,
    // Si se acabó el tiempo, la sesión termina igual de bien, pero sin «otra vez».
    otraVez: agotado() ? null : otraVez,
    inicio: irInicio,
  });
}

/**
 * Adelantar trabajo (juegos, dibujos) son peticiones al service worker. Si llegan al viejo justo cuando la versión nueva va a entrar, el
 * navegador la deja esperando. Por eso, antes de adelantar nada: `await sinInstalar()` (al abrir se mira si hay versión nueva y, si la hay, se
 * espera a que entre). Si ella toca antes, todo se abre igual, solo que sin adelantar.
 */
let versionLista = Promise.resolve();
async function sinInstalar() {
  for (let v = null; v !== versionLista;) { v = versionLista; await v; }
}
function esperarVersion(registro) {
  const alInstalar = (sw) => {
    if (!sw) return;
    pausarDibujos(true);
    versionLista = new Promise((listo) => {
      const mirar = () => { if (['activated', 'redundant'].includes(sw.state)) { pausarDibujos(false); listo(); } };
      sw.addEventListener('statechange', mirar);
      mirar();
    });
  };
  const mirada = registro.then(async (reg) => {
    reg.addEventListener('updatefound', () => alInstalar(reg.installing));
    alInstalar(reg.installing);
    await reg.update(); // sin conexión falla enseguida: no hay versión nueva que esperar
  }).catch(() => {});
  versionLista = Promise.race([mirada, new Promise((r) => setTimeout(r, 5000))]); // con mala conexión no se espera más
}

function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  // En local (localhost) no se usa, para ver los cambios al momento. Añade ?sw a la URL para probarlo.
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (local && !new URLSearchParams(location.search).has('sw')) return;
  vigilarVersionNueva();
  const registro = navigator.serviceWorker.register('sw.js');
  if (navigator.serviceWorker.controller) esperarVersion(registro);
  registro.then(() => navigator.serviceWorker.ready).then((reg) => {
    // Con la app ya en marcha y la tablet sin hacer nada, se guardan las ilustraciones restantes.
    // Nunca al service worker viejo mientras entra uno nuevo (lo dejaría esperando): ya se lo pedirá la próxima vez que se abra.
    const avisar = async () => {
      await sinInstalar();
      if (!reg.installing && !reg.waiting) reg.active?.postMessage('precalentar');
    };
    if ('requestIdleCallback' in self) requestIdleCallback(avisar, { timeout: 8000 }); else setTimeout(avisar, 4000);
  }).catch((e) => console.warn('Service worker', e));
}

/**
 * Versión nueva con la app abierta: el service worker nuevo toma el control y lo que se carga bajo demanda (Familia, juegos…)
 * llega ya de la versión nueva, mientras lo cargado al arrancar sigue siendo de la vieja. Mezclarlas falla («does not provide an
 * export named…», nota de la versión 5af17f57). Así que la app se recarga sola en cuanto pasa a segundo plano (no se nota),
 * y si antes de eso falla una carga por la mezcla, se recarga en ese momento (una vez por minuto como mucho).
 */
function vigilarVersionNueva() {
  const habia = !!navigator.serviceWorker.controller; // sin él es la primera instalación: no hay nada que mezclar
  let nueva = false;
  const recargar = () => {
    const ultima = Number(sessionStorage.getItem('recargaVersion') || 0);
    if (Date.now() - ultima < 60000) return false;
    sessionStorage.setItem('recargaVersion', String(Date.now()));
    location.reload();
    return true;
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habia) return;
    nueva = true;
    document.documentElement.dataset.versionNueva = 'si'; // lo usa la prueba automática
    if (document.hidden) recargar();
  });
  document.addEventListener('visibilitychange', () => { if (nueva && document.hidden) recargar(); });
  const esMezcla = (m) => /does not provide an export named|dynamically imported module|Importing a module script failed/i.test(m || '');
  addEventListener('unhandledrejection', (e) => { if ((nueva || habia) && esMezcla(e.reason?.message) && recargar()) e.preventDefault(); });
}

// Un destello pequeño donde toca la pantalla (no en las pantallas de adultos ni al dormir).
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.familia, .reto, .recortador, .dialogo-nota, .dormir, .franja-prueba')) return;
  destello(e.clientX, e.clientY);
});

// Evita gestos del navegador que molestan a una niña pequeña (menú al mantener pulsado).
document.addEventListener('contextmenu', (e) => {
  if (!e.target.closest('.familia')) e.preventDefault();
});

arrancar().catch((e) => {
  console.error(e);
  if (/module|fetch/i.test(e?.message || '') && window.reintentarArranque?.()) return; // un archivo no llegó: se abre otra vez sola
  raiz.replaceChildren(el('div.pantalla.error', {}, el('p', {}, '😿'), el('small', {}, String(e.message || e))));
});
