// Familia → Sonido y voz: la voz de la familia para los cuentos. Se queda en la tablet (como las fotos) y va en la copia de seguridad.
import { el, boton } from '../dom.js';
import { CUENTOS, vocesDe, guardarVoz, borrarVoz, fraseDeArchivo } from '../../core/cuentos.js';

const PESO_MAXIMO = 5 * 1024 * 1024; // una frase son unos segundos

export function seccionVocesCuento() {
  let cuento = CUENTOS[0];
  const lista = el('div.voces-cuento'), aviso = el('p.ayuda', { role: 'status' }), cuantas = el('span');
  const explica = el('span'), cuales = el('div.voces-de', { role: 'group', 'aria-label': 'Cuento' });
  let suena = null;
  const parar = () => { suena?.pause(); suena = null; };
  const pintar = async () => {
    const este = cuento, voces = await vocesDe(este);
    if (este !== cuento) return; // ha cambiado de cuento mientras se leía
    explica.textContent = `«${cuento.nombre}»`;
    cuales.replaceChildren(...CUENTOS.map((c) => {
      const b = boton(c.nombre, () => { if (c === cuento) return; parar(); cuento = c; aviso.textContent = ''; pintar(); }, { clase: `normal${c === cuento ? ' verde' : ''}` });
      b.dataset.vocesDe = c.id;
      b.setAttribute('aria-pressed', String(c === cuento));
      return b;
    }));
    cuantas.textContent = `${voces.size} de ${cuento.frases.length} frases con vuestra voz`;
    lista.replaceChildren(...cuento.frases.map(([q, t], i) => {
      const n = i + 1, blob = voces.get(n);
      return el('div.voz-cuento', { 'data-voz-cuento': n, 'data-propia': blob ? '1' : '0' },
        el('b', {}, `${n}`), el('span', {}, el('i', {}, `${q}: `), t),
        boton(blob ? '▶️' : '🔊', () => {
          parar();
          const url = blob ? URL.createObjectURL(blob) : `cuentos/${cuento.id}/voz/${n}.mp3`;
          suena = new Audio(url);
          if (blob) suena.onended = () => URL.revokeObjectURL(url);
          suena.play().catch(() => { aviso.textContent = 'No se ha podido escuchar.'; });
        }, { clase: 'mini', etiqueta: blob ? `Escuchar vuestra frase ${n}` : `Escuchar la frase ${n} con la voz de la app` }),
        blob ? boton('🗑️', async () => {
          if (!confirm(`¿Quitar vuestra grabación de la frase ${n}? Volverá a sonar la voz de la app.`)) return;
          parar();
          await borrarVoz(cuento, n);
          pintar();
        }, { clase: 'mini', etiqueta: `Quitar vuestra frase ${n}` }) : null);
    }));
  };
  const entrada = el('input', {
    type: 'file', accept: 'audio/*,.m4a,.mp3,.ogg,.opus,.wav,.aac', multiple: true, hidden: true, 'data-subir-voces': '',
    onchange: async (e) => {
      const archivos = [...e.target.files], mal = [], suyo = cuento;
      let bien = 0;
      for (const a of archivos) {
        const n = fraseDeArchivo(suyo, a.name);
        if (!n || a.size > PESO_MAXIMO) { mal.push(a.name); continue; }
        try { await guardarVoz(suyo, n, a); bien++; } catch { mal.push(a.name); }
      }
      e.target.value = '';
      aviso.textContent = `${bien === 1 ? 'Guardada 1 grabación.' : `Guardadas ${bien} grabaciones.`}${mal.length ? ` No se han podido usar: ${mal.join(', ')}.` : ''}`;
      pintar();
    },
  });
  pintar().catch(() => {});
  return el('section.tarjeta', {}, el('h2', {}, '🎙️ Vuestra voz en los cuentos'),
    el('p.ayuda', {}, 'Elegid primero el cuento. ', explica, ' suena con la voz de la app. Podéis grabar las frases con el móvil, una por archivo, y ponerle a cada archivo el número de su frase '
      + '(7.m4a, frase 07.mp3…). Podéis subir solo algunas: las demás siguen con la voz de la app. A cada personaje se le cambia un poco el tono. '
      + 'Se quedan solo en esta tablet y entran en la copia de seguridad.'),
    cuales, el('p', {}, cuantas), boton('➕ Añadir grabaciones', () => entrada.click(), { clase: 'normal verde' }), entrada, aviso,
    el('details', {}, el('summary', {}, 'Las frases y sus números'), lista));
}
