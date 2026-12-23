// Tablero de recorrido común (escaleras y toboganes, la oca): se tira el dado, la ficha avanza contando las casillas
// en voz alta y las casillas especiales hacen su efecto (saltos, tirar otra vez, descansar un turno). Gana quien llega antes.
import { el, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { NUMEROS } from '../../core/numeros.js';
import { moverTablero, siguienteTurno } from '../../core/mesa.js';
import { crearAyudaCasillas, crearMarcador, pantallaJuego, anunciarTurno, crearDado, dibujoFicha } from './comun.js';
import { asegurarMiniaturas, asegurarYo, IDS_TABLEROS } from '../../core/imagenes.js';
import { confeti, hayEfectos } from '../efectos.js';

const nombreNumero = (n) => NUMEROS[n - 1] || String(n);
const decirCorto = (texto, ms = 650) => Promise.race([decir(texto), esperar(ms)]);

/**
 * `cfg`: { clase, tablero, intro (clave de frase), fraseMeta, tipos: { tipo: { icono, frase } }, dibujar(vertical): el tablero dibujado
 * (ver ui/mesa/tableros.js) }. Cada casilla especial se puede tocar para oír qué hace.
 * `casillas`: la ayuda ❓ ({ tipo, icono, imagen, texto } de cada casilla con consecuencias).
 */
export async function jugarRecorrido(raiz, { jugadores, comun, volver, terminar, azar = Math.random }, cfg) {
  const marcador = crearMarcador(jugadores);
  const dado = crearDado();
  const ayuda = crearAyudaCasillas(cfg.casillas, comun);
  const { zona, vivo } = pantallaJuego(raiz, { clase: cfg.clase, marcador, volver, extra: ayuda.boton });
  const suyas = IDS_TABLEROS.filter((id) => id.startsWith(cfg.imagenes));
  await Promise.all([asegurarMiniaturas(suyas), asegurarYo(suyas.filter((id) => id === 'oca-jardin'))]).catch(() => {});
  if (!vivo()) return;

  const tablero = el('div.tablero-dibujado');
  tablero.addEventListener('click', (ev) => {
    const casilla = ev.target.closest('.casilla-escaleras.especial');
    if (!casilla) return;
    const n = Number(casilla.dataset.casilla);
    const esMeta = n === cfg.tablero.casillas;
    sonar('toque');
    if (esMeta) confeti(casilla, { cantidad: 12 });
    decir(esMeta ? comun[cfg.fraseMeta] : cfg.casillas.find((c) => c.tipo === cfg.tablero.especiales[n].tipo).texto);
  });
  // El dibujo depende de cómo esté la tablet: al girarla se vuelve a dibujar y las fichas siguen en su casilla.
  const enVertical = matchMedia('(orientation: portrait)');
  let plano;
  const dibujar = () => {
    plano?.dibujo.remove();
    plano = cfg.dibujar(enVertical.matches);
    tablero.style.setProperty('--proporcion', plano.ancho / plano.alto);
    tablero.prepend(plano.dibujo);
  };
  dibujar();
  const alGirar = () => {
    if (!vivo()) { enVertical.removeEventListener('change', alGirar); return; }
    dibujar();
    colocarTodas();
  };
  enVertical.addEventListener('change', alGirar);
  const fichas = jugadores.map((j, i) => {
    const f = el('div.ficha-tablero', { style: { '--color': j.color } }, dibujoFicha(j.ficha));
    f.dataset.jugador = i;
    tablero.append(f);
    return f;
  });
  const posiciones = jugadores.map(() => 0);
  const descanso = jugadores.map(() => 0);
  const colocar = (i) => {
    const [x, y] = plano.centro(posiciones[i]);
    // Si hay varias fichas en la misma casilla, se separan un poco.
    const juntas = posiciones.map((p, k) => (p === posiciones[i] ? k : -1)).filter((k) => k >= 0);
    const desvio = juntas.indexOf(i) - (juntas.length - 1) / 2;
    // En la salida, si son muchas, de dos en dos: que se vean todas.
    const cuadro = posiciones[i] === 0 && juntas.length > 2;
    const k = juntas.indexOf(i);
    const [dx, dy] = cuadro ? [k % 2 ? 2.9 : -2.9, (k < 2 ? -2.9 : 2.9) * (plano.ancho / plano.alto)] : [desvio * 2.6, desvio * 2];
    fichas[i].style.left = `${x + dx}%`;
    fichas[i].style.top = `${y + dy}%`;
  };
  const colocarTodas = () => jugadores.forEach((_, i) => colocar(i));
  colocarTodas();
  zona.append(el('div.marco-tablero', tablero), el('div.lado-dado', dado.nodo));
  await decir(comun[cfg.intro]);

  let turno = 0;
  while (vivo()) {
    await ayuda.cerrada(); // mientras lee qué hace cada casilla, la partida espera
    if (!vivo()) return;
    await anunciarTurno(marcador, jugadores, turno, comun);
    if (!vivo()) return;
    if (descanso[turno] > 0) {
      // Descansa este turno (sin castigo: es una siesta) y pasa al siguiente.
      descanso[turno]--;
      sonar('toque');
      await decir(comun.recorridoDescansa);
      turno = siguienteTurno(turno, jugadores.length);
      continue;
    }
    const n = await dado.tirar(azar, { maquina: jugadores[turno].maquina });
    if (!vivo()) return;
    await decirCorto(nombreNumero(n), 900);
    const mov = moverTablero(posiciones[turno], n, cfg.tablero);
    for (const [k, c] of mov.camino.entries()) {
      posiciones[turno] = c;
      colocar(turno);
      sonar('toque');
      await decirCorto(nombreNumero(k + 1), 600);
      if (!vivo()) return;
    }
    colocarTodas();
    if (mov.rebota) {
      sonar('pop');
      await decir(comun.ocaRebote);
      if (!vivo()) return;
    }
    if (mov.efecto) {
      const info = cfg.tipos[mov.efecto.tipo];
      const sube = mov.salto != null && mov.salto > mov.camino.at(-1);
      sonar(mov.pierde || (mov.salto != null && !sube) ? 'pop' : 'estrella');
      if (mov.salto != null) {
        fichas[turno].classList.add(sube ? 'subiendo' : 'resbalando');
        await esperar(300);
        const curva = mov.efecto.tipo === 'tobogan' && hayEfectos() && plano.camino?.(posiciones[turno]);
        posiciones[turno] = mov.salto;
        colocarTodas();
        // Por el tobogán se resbala siguiendo sus curvas.
        if (curva) fichas[turno].animate(curva.map(([x, y]) => ({ left: `${x}%`, top: `${y}%` })), { duration: 1300, easing: 'ease-in-out' });
      }
      if (info?.frase) await decir(comun[info.frase]);
      fichas[turno].classList.remove('subiendo', 'resbalando');
      if (mov.pierde) descanso[turno] = mov.pierde;
    }
    if (mov.gana) {
      confeti(fichas[turno], { cantidad: 20 });
      await esperar(900);
      if (vivo()) terminar({ ganadores: [turno] });
      return;
    }
    if (!mov.otra) turno = siguienteTurno(turno, jugadores.length);
  }
}
