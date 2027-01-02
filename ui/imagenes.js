// Pantalla "Mis imágenes" (dentro de Familia, solo adultos), por apartados según PARA QUÉ se usa cada imagen:
// - 🧒 Mi personaje: su ilustración en varias poses, cada una en su hueco fijo (clave yo/…)
// - 🦸 Personajes (tipo Disney): premio al terminar, álbum, colorear en grande, juegos en familia… (clave favoritos/…)
// - 👪 Fotos de la familia: fichas de los jugadores (con su nombre), memoria, puzle, dominó… (clave familia/…)
// - 📷 Fotos para los dibujos de la app: sustituyen a un dibujo en todos los juegos (clave dibujo/…)
// - 🎄 Temas de temporada: decorados del mapa, lo que cae y el personaje de visita (clave tema/…)
// - 🖼️ Sus cuadros: lo que pinta (se pueden borrar desde aquí)
// - 📍 Solo en un sitio concreto: el dibujo de una pregunta de una asignatura.
import { el, boton, elegirArchivos } from './dom.js';
import { recortarImagen, recorteCentrado, imagenMuneco } from './recortar.js';
import { urlIlustracion } from './ilustraciones.js';
import {
  huecos, urlImagen, guardarImagen, borrarImagen, nuevoFavorito, clavesFavoritos,
  dibujosDelContenido, dibujoPorNombre, normalizar, claveDibujo, clavesFamilia, nuevaFotoFamilia, nombreImagen, ponerNombre, clavesCuadros, clavesFotos, asegurarFotosSuyas,
  claveLetra, urlLetra, letraDeArchivo, huecoTemaDeArchivo, claveTema, LETRAS_Y_NUMEROS, POSES_YO, claveYo, poseDeArchivo,
} from '../core/imagenes.js';
import { seccionImagenesTema } from './imagenes-tema.js';
import { aplicarTema } from './temas.js';
import { aplicarFondo } from './fondos.js';
import { sonar } from '../core/sonidos.js';
import { cargarEstilos } from './estilos.js';

await cargarEstilos('adultos'); // sus estilos se descargan con la pantalla (no en el arranque)

/** Las imágenes que se recortan por medidas (muñecos del cuerpo y caritas) se guardan enteras. */
const ENTERA = /^(cuerpo|cara|escena|fondo)-|^(reino-llave|reino-telon|reino-lamina-.+|oca-jardin|parchis-casa-[1-4])$/; // se guardan tal cual (recortarlas movería lo que va encima; un fondo perdería sus lados)
const imagenEntera = (archivo, id) => (id.startsWith('escena-') ? imagenMuneco(archivo, 1000, 850, null) : id.startsWith('fondo-') || id === 'oca-jardin' || id === 'reino-telon' ? imagenMuneco(archivo, 1280, 853, null) : /^reino-(llave|lamina)/.test(id) ? imagenMuneco(archivo, 640, 640, null) : /^(cara|parchis-casa)-/.test(id) ? imagenMuneco(archivo, 480, 480, null) : imagenMuneco(archivo));

async function recortarYGuardar(archivo, guardar, entera = null) {
  try {
    const blob = entera ? await imagenEntera(archivo, entera) : await recortarImagen(archivo);
    if (!blob) return false;
    await guardar(blob);
    sonar('compra');
    return true;
  } catch (e) {
    alert(e.message || 'No se pudo usar esa imagen.');
    return false;
  }
}

/** Línea «Se usa en: …» de cada apartado. */
const usos = (texto) => el('p.usos', el('b', 'Se usa en: '), texto);

export function pantallaImagenes(raiz, { asignaturas, volver }) {
  const asigConHuecos = asignaturas.filter((a) => huecos(a).length);

  /** Rejilla de una colección (personajes o fotos de la familia): añadir varias, poner nombre y quitar. */
  function coleccionEditable({ claves, nuevo, etiquetaAnadir, preguntaNombre }) {
    const rejilla = el('div.rejilla-imagenes');
    const pintar = () => rejilla.replaceChildren(
      boton('➕', async () => {
        for (const archivo of await elegirArchivos({ varios: true })) await recortarYGuardar(archivo, nuevo);
        pintar();
      }, { clase: 'hueco anadir', etiqueta: etiquetaAnadir }),
      ...claves().map((clave) => {
        const celda = el('div.hueco-celda',
          el('div.hueco.con-imagen',
            el('img', { src: urlImagen(clave), alt: '' }),
            boton('🗑️', async () => {
              if (!confirm('¿Quitar esta imagen?')) return;
              await borrarImagen(clave);
              pintar();
            }, { clase: 'quitar', etiqueta: 'Quitar' })),
          boton(nombreImagen(clave) ? `✏️ ${nombreImagen(clave)}` : '✏️ Nombre', async () => {
            const nombre = prompt(preguntaNombre, nombreImagen(clave));
            if (nombre === null) return;
            await ponerNombre(clave, nombre);
            pintar();
          }, { clase: 'normal nombre-imagen', etiqueta: 'Poner nombre' }));
        celda.dataset.clave = clave;
        return celda;
      }));
    pintar();
    return { rejilla, pintar };
  }
  const personajes = coleccionEditable({
    claves: clavesFavoritos, nuevo: nuevoFavorito, etiquetaAnadir: 'Añadir personajes',
    preguntaNombre: 'Nombre del personaje (opcional; se dice en voz alta en los juegos en familia):',
  });
  const familia = coleccionEditable({
    claves: clavesFamilia, nuevo: nuevaFotoFamilia, etiquetaAnadir: 'Añadir fotos de la familia',
    preguntaNombre: '¿Quién es? (por ejemplo «papá», «la abuela»; se dice en voz alta: «le toca a papá»):',
  });
  const pintarFavoritos = personajes.pintar;

  function tarjetaHueco(h, alCambiar) {
    const contenedor = el('div.hueco-celda');
    const pintar = () => {
      const url = urlImagen(h.clave);
      const b = boton(
        url ? el('img', { src: url, alt: '' }) : el('span.v-emoji', h.emoji),
        async () => {
          const [archivo] = await elegirArchivos();
          // El muñeco del cuerpo no se recorta a mano: debe conservar su proporción para que encajen las piezas.
          const entera = /^yo\/(cuerpo|cara)-/.test(h.clave) ? h.clave.slice(3) : null;
          if (archivo && (await recortarYGuardar(archivo, (blob) => guardarImagen(h.clave, blob), entera))) {
            pintar();
            alCambiar();
          }
        },
        { clase: `hueco${url ? ' con-imagen' : ''}`, etiqueta: `Imagen para ${h.etiqueta}` });
      if (url) {
        b.append(boton('↩️', async (e) => {
          e.stopPropagation();
          await borrarImagen(h.clave);
          pintar();
          alCambiar();
        }, { clase: 'quitar', etiqueta: 'Volver al dibujo de la app' }));
      }
      contenedor.replaceChildren(b, el('small', h.etiqueta));
    };
    pintar();
    return contenedor;
  }

  // Fotos que sustituyen a un dibujo en TODA la app (todas las asignaturas y juegos donde sale).
  const dibujos = dibujosDelContenido(asignaturas).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const rejillaDibujos = el('div.rejilla-imagenes');
  const informe = el('p.ayuda.informe-fotos');
  const contadorDibujos = el('span.ayuda');
  /** Los que aún no tienen imagen, delante: así se ve de un vistazo qué falta. */
  const pintarDibujos = () => {
    const [faltan, hechos] = [false, true].map((con) => dibujos.filter((d) => !!urlImagen(claveDibujo(d.emoji)) === con));
    rejillaDibujos.replaceChildren(
      ...(faltan.length ? [el('h3.grupo-dibujos', { 'data-grupo': 'faltan' }, `Sin imagen vuestra (${faltan.length})`), ...faltan.map(tarjetaDibujo)] : []),
      ...(hechos.length ? [el('h3.grupo-dibujos', { 'data-grupo': 'hechos' }, `Ya tienen imagen (${hechos.length})`), ...hechos.map(tarjetaDibujo)] : []));
  };
  const contarDibujos = () => {
    contadorDibujos.textContent = ` · ${dibujos.filter((d) => urlImagen(claveDibujo(d.emoji))).length} de ${dibujos.length} con foto`;
  };

  function tarjetaDibujo(d) {
    const contenedor = el('div.hueco-celda');
    contenedor.dataset.dibujo = claveDibujo(d.emoji); // lo usa la prueba automática (dibujo/1f353…)
    const pintar = () => {
      const propia = urlImagen(claveDibujo(d.emoji));
      const url = propia || urlIlustracion(d.emoji);
      const b = boton(
        url ? el('img', { src: url, alt: '' }) : el('span.v-emoji', d.emoji),
        async () => {
          const [archivo] = await elegirArchivos();
          if (archivo && (await recortarYGuardar(archivo, (blob) => guardarImagen(claveDibujo(d.emoji), blob)))) {
            pintar();
            contarDibujos();
          }
        },
        { clase: `hueco sin-ilustrar${propia ? ' con-imagen' : ''}`, etiqueta: `Foto para ${d.nombre}` });
      if (propia) {
        b.append(boton('↩️', async (e) => {
          e.stopPropagation();
          await borrarImagen(claveDibujo(d.emoji));
          pintar();
          contarDibujos();
        }, { clase: 'quitar', etiqueta: 'Volver al dibujo de la app' }));
      }
      contenedor.replaceChildren(b, el('small', d.nombre || d.emoji),
        poseDeArchivo(d.nombre) ? el('small.ayuda', `archivo: dibujo-${normalizar(d.nombre)}`) : null); // se llama como una imagen de ella
    };
    pintar();
    return contenedor;
  }

  // Cada archivo va donde mejor encaja: si se llama como un dibujo de la app (gato.jpg), sustituye a ese dibujo en
  // todos los juegos; si no (un personaje, una foto cualquiera), pasa a Favoritos (premio al terminar, contar, sellos de pintar).
  async function variasPorNombre() {
    const archivos = await elegirArchivos({ varios: true });
    const letras = [];
    const poses = [];
    const temas = [];
    const puestas = [];
    const favs = [];
    const famil = [];
    const fallidas = [];
    for (const archivo of archivos) {
      try {
        const letra = letraDeArchivo(archivo.name);
        const hTema = letra ? null : huecoTemaDeArchivo(archivo.name);
        const pose = letra || hTema ? null : poseDeArchivo(archivo.name);
        const deFamilia = !letra && !pose && !hTema && /^familia(-|\s|\d|$)/.test(normalizar(archivo.name)); // familia-1.png, familia-papa.png…
        const d = letra || pose || hTema || deFamilia ? null : dibujoPorNombre(dibujos, archivo.name);
        // Lo que se ve pequeño se sube más pequeño (decodificar un 512 para dibujarlo a 60 px gasta tiempo y memoria en la tablet).
        const blob = ENTERA.test(pose || '') ? await imagenEntera(archivo, pose) : await recorteCentrado(archivo, hTema ? 256 : letra ? 320 : d ? 384 : 512);
        if (deFamilia) {
          await nuevaFotoFamilia(blob);
          famil.push(archivo.name.replace(/\.[^.]+$/, ''));
        } else if (hTema) {
          await guardarImagen(claveTema(hTema.tema, hTema.hueco), blob);
          temas.push(`${hTema.tema} ${hTema.hueco}`);
        } else if (pose) {
          await guardarImagen(claveYo(pose), blob);
          poses.push(pose);
        } else if (letra) {
          await guardarImagen(claveLetra(letra), blob);
          letras.push(letra);
        } else if (d) {
          await guardarImagen(claveDibujo(d.emoji), blob);
          puestas.push(d.nombre);
        } else {
          await nuevoFavorito(blob);
          favs.push(archivo.name.replace(/\.[^.]+$/, ''));
        }
      } catch {
        fallidas.push(archivo.name);
      }
    }
    if (puestas.length || favs.length || letras.length || poses.length || famil.length || temas.length) sonar('compra');
    informe.textContent = [
      famil.length ? `👪 Fotos de la familia (${famil.length}): ${famil.join(', ')}. Ponles su nombre con ✏️ en el apartado de la familia.` : '',
      temas.length ? `🎄 Decorados de temporada (${temas.length}).` : '',
      poses.length ? `🧒 Mi personaje (${poses.length}): ${poses.join(', ')}.` : '',
      letras.length ? `🔤 Estilo de letras y números (${letras.length}): ${letras.join(' ')}.` : '',
      puestas.length ? `✅ Sustituyen a su dibujo en toda la app (${puestas.length}): ${puestas.join(', ')}.` : '',
      favs.length ? `🦸 A Personajes (${favs.length}): ${favs.join(', ')}. Se ganan jugando, se colorean en grande y salen en los juegos en familia.` : '',
      fallidas.length ? `❔ No se han podido leer (${fallidas.length}): ${fallidas.join(', ')}.` : '',
    ].filter(Boolean).join(' ');
    if (rejillaDibujos.childElementCount) pintarDibujos();
    pintarFavoritos();
    familia.pintar();
    pintarLetras();
    pintarYo();
    contarDibujos();
    if (temas.length) aplicarTema();
  }
  contarDibujos();

  // «Mi personaje»: su ilustración (poses, looks, mascotas y compañeros), una imagen por hueco. El nombre del archivo dice cuál es.
  const GRUPOS_YO = [
    ['poses', '🧍 Poses de su look de siempre'],
    ['estrellita', '⭐ Estrellita (la mascota, en el estilo de ella)'],
    ['temporada', '🗓️ Ella de temporada (andando con la mochila)'],
    ['islas', '🏝️ Islas del mapa (un medallón por lugar)'],
    ['fondos', '🖼️ Fondos de las asignaturas'],
    ['juegos', '🎮 Iconos de los juegos'],
    ['mesa', '🎲 Jugamos en familia (juegos, opciones y fichas)'],
    ['reino', '🏰 El Reino de las Estrellas Perdidas'],
    ['cuerpo', '🦴 Cuerpo humano'],
    ['premios', '🏆 Pegatinas, trofeos, regalo y «Adivina quién»'],
    ['looks', '👗 Looks (de pie y celebrando)'],
    ['mascotas', '🐾 Mascotas'],
    ['companias', '✨ Compañeros que flotan'],
  ];
  const gruposYo = el('div.grupos-yo');
  const contadorYo = el('span.ayuda');
  const informeYo = el('p.ayuda.informe-yo');
  function pintarYo() {
    gruposYo.replaceChildren(...GRUPOS_YO.map(([grupo, titulo]) => {
      const lista = POSES_YO.filter((p) => p.grupo === grupo);
      return el('details', { open: grupo === 'poses' },
        el('summary', el('b', titulo), el('span.ayuda', ` · ${lista.filter((p) => urlImagen(claveYo(p.id))).length} de ${lista.length}`)),
        el('div.rejilla-imagenes.rejilla-yo', ...lista.map((p) => tarjetaHueco({ clave: claveYo(p.id), emoji: p.icono, etiqueta: p.nombre }, pintarYo))));
    }));
    contadorYo.textContent = ` · ${POSES_YO.filter((p) => urlImagen(claveYo(p.id))).length} de ${POSES_YO.length}`;
  }
  pintarYo();
  async function variasPoses() {
    const hechas = [];
    const fallidas = [];
    for (const archivo of await elegirArchivos({ varios: true })) {
      const pose = poseDeArchivo(archivo.name);
      if (!pose) { fallidas.push(archivo.name); continue; }
      try {
        await guardarImagen(claveYo(pose), ENTERA.test(pose) ? await imagenEntera(archivo, pose) : await recorteCentrado(archivo));
        hechas.push(pose);
      } catch { fallidas.push(archivo.name); }
    }
    if (hechas.length) sonar('compra');
    informeYo.textContent = [
      hechas.length ? `🧒 Mi personaje (${hechas.length}): ${hechas.join(', ')}.` : '',
      fallidas.length ? `❔ Nombre no reconocido (${fallidas.length}): ${fallidas.join(', ')}. Ejemplos de nombres válidos: pie, saluda, duerme, look-hada-pie, look-hada-celebra, mascota-gato, comp-nube (.png).` : '',
    ].filter(Boolean).join(' ');
    pintarYo();
  }
  const seccionYo = el('section.tarjeta#seccion-yo',
    el('h2', '🧒 Mi personaje (ella)'),
    usos('El mapa (donde toca jugar), el botón de Mi avatar, la barra de los juegos, la portada, el final de cada sesión y la tienda (looks, mascotas y compañeros).'),
    el('p.ayuda',
      'Su ilustración, con fondo transparente (PNG). Elige todas a la vez: el nombre del archivo dice cuál es (pie.png, saluda.png, duerme.png, ',
      'look-princesa-pie.png, look-princesa-celebra.png, mascota-gato.png, comp-nube.png…). También puedes tocar un hueco para poner o cambiar una sola. ',
      'Si falta la imagen de un look, se ve un dibujo de reserva. Solo se guarda en esta tablet (y en la copia de seguridad), nunca en internet.'),
    boton('🧒 Añadir varias imágenes', variasPoses, { clase: 'normal verde anadir-poses' }),
    informeYo,
    gruposYo);

  // Estilo de las letras y los números cuando se MUESTRAN en los juegos (no para escribir): A.png … Z.png, 0.png … 9.png.
  const rejillaLetras = el('div.rejilla-imagenes.rejilla-letras');
  const contadorLetras = el('span.ayuda');
  function pintarLetras() {
    rejillaLetras.replaceChildren(...LETRAS_Y_NUMEROS.map((c) => tarjetaHueco({ clave: claveLetra(c), emoji: c, etiqueta: c }, pintarLetras)));
    contadorLetras.textContent = ` · ${LETRAS_Y_NUMEROS.filter((c) => urlLetra(c)).length} de ${LETRAS_Y_NUMEROS.length}`;
  }
  pintarLetras();
  async function variasLetras() {
    const hechas = [];
    const fallidas = [];
    for (const archivo of await elegirArchivos({ varios: true })) {
      const letra = letraDeArchivo(archivo.name);
      if (!letra) { fallidas.push(archivo.name); continue; }
      try {
        await guardarImagen(claveLetra(letra), await recorteCentrado(archivo));
        hechas.push(letra);
      } catch { fallidas.push(archivo.name); }
    }
    if (hechas.length) sonar('compra');
    informe.textContent = [
      hechas.length ? `🔤 Estilo de letras y números (${hechas.length}): ${hechas.join(' ')}.` : '',
      fallidas.length ? `❔ Sin letra reconocida (${fallidas.length}): ${fallidas.join(', ')}. Deben llamarse A.png, B.png… 1.png, 2.png…` : '',
    ].filter(Boolean).join(' ');
    pintarLetras();
  }
  const seccionLetras = el('section.tarjeta#seccion-letras',
    el('h2', '🔤 Letras y números (otro estilo)'),
    usos('Cuando una letra o un número se muestra en los juegos (preguntas, opciones, bingo…). No cambia cómo se escribe ni se traza.'),
    el('p.ayuda',
      'Una imagen por letra (A.png … Z.png) y por número (0.png … 9.png), mejor con fondo transparente. ',
      'Se usan las mayúsculas y los números de una o dos cifras; si falta alguna, se ve la letra normal. Elige todas a la vez: el nombre del archivo dice cuál es.'),
    boton('🔤 Añadir varias letras y números', variasLetras, { clase: 'normal verde anadir-letras' }),
    el('details', el('summary', el('b', 'Ver una a una'), contadorLetras), rejillaLetras));

  const seccionDibujos = el('section.tarjeta.fotos-app#seccion-dibujos',
    el('h2', '📷 Fotos para los dibujos de la app'),
    usos('Todos los juegos donde sale ese dibujo (la fresa, el gato, la corona…), en todas las asignaturas.'),
    el('p.ayuda',
      'Cambia cualquier dibujo por una foto vuestra (un juguete, una fruta, un animal…). ',
      'Para poner muchas de golpe, elígelas todas: las que se llamen como un dibujo («gato.jpg», «fresa.jpg», «corona.jpg») lo sustituyen en todos los juegos; ',
      'las demás pasan a 🦸 Personajes. Las que tienen fondo transparente se ajustan enteras; el resto se recorta por el centro.'),
    boton('📷 Añadir varias imágenes', variasPorNombre, { clase: 'normal verde anadir-varias' }),
    informe,
    el('details', {
      ontoggle: (e) => {
        if (e.target.open && !rejillaDibujos.childElementCount) pintarDibujos();
      },
    }, el('summary', el('b', 'Ver todos los dibujos'), contadorDibujos), rejillaDibujos));

  const secciones = asigConHuecos.map((a) => {
    const lista = huecos(a);
    const contador = el('span.ayuda');
    const contar = () => {
      contador.textContent = ` · ${lista.filter((h) => urlImagen(h.clave)).length} de ${lista.length} con imagen propia`;
    };
    contar();
    const rejilla = el('div.rejilla-imagenes');
    const detalles = el('details.tarjeta', {
      ontoggle: (e) => {
        if (e.target.open && !rejilla.childElementCount) rejilla.append(...lista.map((h) => tarjetaHueco(h, contar)));
      },
    },
    el('summary', el('h2', `${a.titulo}${a.estado !== 'activa' ? ' (preparada)' : ''}`), contador),
    rejilla);
    return detalles;
  });

  // Sus cuadros (lo que pinta en el taller): se ven en el álbum y sirven de puzle; aquí se pueden borrar.
  const rejillaCuadros = el('div.rejilla-imagenes');
  const pintarCuadros = () => rejillaCuadros.replaceChildren(...clavesCuadros().map((clave) => el('div.hueco.con-imagen',
    el('img', { src: urlImagen(clave), alt: '' }),
    boton('🗑️', async () => {
      if (!confirm('¿Borrar este cuadro?')) return;
      await borrarImagen(clave);
      pintarCuadros();
    }, { clase: 'quitar', etiqueta: 'Borrar cuadro' }))));
  pintarCuadros();
  // Las fotos de su estudio (álbum → Mis fotos).
  const rejillaFotos = el('div.rejilla-imagenes');
  const pintarFotos = () => rejillaFotos.replaceChildren(...clavesFotos().map((clave) => el('div.hueco.con-imagen',
    el('img', { src: urlImagen(clave), alt: '' }),
    boton('🗑️', async () => {
      if (!confirm('¿Borrar esta foto?')) return;
      await borrarImagen(clave);
      asegurarFotosSuyas().then(pintarFotos);
    }, { clase: 'quitar', etiqueta: 'Borrar foto' }))));
  asegurarFotosSuyas().then(pintarFotos);

  const seccion = (id, titulo, textoUsos, ...resto) => el(`section.tarjeta#seccion-${id}`, el('h2', titulo), usos(textoUsos), ...resto);
  const apartados = [
    ['yo', '🧒 Mi personaje', 'Su ilustración: mapa, portada, avatar'],
    ['personajes', '🦸 Personajes', 'Princesas, personajes de dibujos…'],
    ['familia', '👪 Fotos de la familia', 'Papá, mamá, los abuelos, la mascota…'],
    ['letras', '🔤 Letras y números', 'Otro estilo al mostrarlas en los juegos'],
    ['dibujos', '📷 Dibujos de la app', 'Una foto vuestra en lugar de un dibujo'],
    ['temas', '🎄 Temas de temporada', 'Navidad, Halloween, verano…'],
    ['cuadros', '🖼️ Sus cuadros', 'Lo que pinta en el taller'],
    ['fotos', '📸 Sus fotos', 'Las que hace en su estudio'],
    ['sitio', '📍 Un sitio concreto', 'Solo en una pregunta'],
  ];
  const indice = el('section.tarjeta.indice-imagenes',
    el('h2', '¿Qué quieres subir?'),
    el('div.botones-indice', ...apartados.map(([id, titulo, ayuda]) => boton([el('b', titulo), el('small', ayuda)], () => {
      raiz.querySelector(`#seccion-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, { clase: 'normal ir-apartado', etiqueta: titulo }))),
    el('p.ayuda',
      'Toca ➕ o un dibujo para elegir una imagen de la tablet (galería o cámara). Después encuádrala con los dedos y pulsa ✓. ',
      'Si es la foto de un dibujo en papel, ✨ deja el papel blanco. Las imágenes se guardan solo en esta tablet (y en la copia de seguridad), ',
      'recortadas y reducidas. Mejor PNG con fondo transparente para personajes y decorados.'));

  raiz.replaceChildren(el('div.pantalla.familia.imagenes',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), el('h1', 'Mis imágenes')),
    el('main.familia-cuerpo.una-columna',
      indice,
      seccionYo,
      seccion('personajes', '🦸 Personajes (tipo Disney y parecidos)',
        'Premio al terminar una sesión (se ganan jugando y quedan en su álbum) · Taller → Colorear mis personajes (en grande, solo los ganados) · '
        + 'fichas, memoria, dominó y puzle de Jugamos en familia · memoria con imágenes · contar · sellos al pintar.',
        el('p.ayuda', 'Puedes ponerles nombre (✏️) para que se diga en voz alta en los juegos en familia.'),
        personajes.rejilla),
      seccion('familia', '👪 Fotos de la familia',
        'Fichas de cada jugador en Jugamos en familia (con su nombre: «le toca a papá») · memoria por turnos y memoria con imágenes · '
        + 'puzle en equipo · dominó con vuestras fotos.',
        el('p.ayuda', 'Una foto de cada persona (o de la mascota) y su nombre con ✏️. Se recortan en cuadrado: encuadra bien la cara.'),
        familia.rejilla),
      seccionLetras,
      seccionDibujos,
      seccion('temas', '🎄 Temas de temporada',
        'Decorados del mapa, lo que cae despacio por la pantalla y el personaje de visita junto a Estrellita (también en la bienvenida), en cada tema.',
        seccionImagenesTema({ alCambiar: () => { aplicarTema(); aplicarFondo('base'); } })),
      seccion('cuadros', '🖼️ Sus cuadros',
        'Su álbum (Mis cuadros) · puzle en equipo de Jugamos en familia. Aquí se pueden borrar los que no quiera guardar.',
        rejillaCuadros),
      seccion('fotos', '📸 Sus fotos', 'Su álbum (Mis fotos) y el marco de su cuarto. Se hacen en su cuarto, con la cámara. Aquí se pueden borrar.', rejillaFotos),
      el('section.tarjeta#seccion-sitio', el('h2', '📍 Solo en un sitio concreto'),
        usos('Solo en esa pregunta de esa asignatura (por ejemplo, la «A» de «abeja» con vuestra foto de una abeja).')),
      ...secciones)));
}
