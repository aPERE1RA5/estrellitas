// Escaleras y toboganes (como la oca): se tira el dado, la ficha avanza contando las casillas en voz alta;
// las escaleras suben y los toboganes bajan (¡wiii!), hay premios (🎁 tira otra vez, 🚀 impulso) y pequeños tropiezos
// (🌧️ retrocede un poco, 💤 descansa un turno). Gana quien llega antes al castillo. De 2 a 4 jugadores.
import { ESCALERAS } from '../../core/mesa.js';
import { jugarRecorrido } from './recorrido.js';
import { tableroEscaleras } from './tableros.js';

const TIPOS = {
  escalera: { icono: '🪜', frase: 'escalerasEscalera' },
  tobogan: { icono: '🛝', frase: 'escalerasTobogan' },
  otra: { icono: '🎁', frase: 'escalerasOtra' },
  avanza: { icono: '🚀', frase: 'escalerasAvanza' },
  retrocede: { icono: '🌧️', frase: 'escalerasRetrocede' },
  pierde: { icono: '💤', frase: 'escalerasPierde' },
};

export default {
  id: 'escaleras',
  reglas: [
    "Todos empiezan fuera del tablero. En tu turno toca el dado y avanza esas casillas.",
    "Si caes al pie de una escalera 🪜, ¡subes! Si caes en lo alto de un tobogán 🛝, ¡resbalas hacia abajo!",
    "Un regalo 🎁 te deja tirar otra vez, y un cohete 🚀 te empuja hacia delante.",
    "Si llueve 🌧️ retrocedes un poco, y si te da sueño 💤 descansas un turno.",
    "Gana quien llega primero al castillo 🏰, pero con el número exacto: si te pasas, rebotas y vuelves atrás lo que te sobra.",
  ],
  casillas: [
    { tipo: 'escalera', icono: TIPOS.escalera.icono, texto: 'La escalera: subes hasta arriba.' },
    { tipo: 'tobogan', icono: TIPOS.tobogan.icono, texto: 'El tobogán: resbalas hasta abajo.' },
    { tipo: 'otra', icono: TIPOS.otra.icono, texto: 'El regalo: tiras otra vez.' },
    { tipo: 'avanza', icono: TIPOS.avanza.icono, texto: 'El cohete: avanzas tres casillas.' },
    { tipo: 'retrocede', icono: TIPOS.retrocede.icono, texto: 'La lluvia: retrocedes dos casillas.' },
    { tipo: 'pierde', icono: TIPOS.pierde.icono, texto: 'El sueño: descansas un turno.' },
    { tipo: 'castillo', icono: '🏰', imagen: 'escaleras-castillo', texto: 'El castillo es la meta: hay que llegar con el número exacto. Si te pasas, rebotas.' },
  ],
  nombre: 'Escaleras y toboganes',
  icono: '🪜',
  min: 2,
  max: 4,
  maquina: true,

  jugar(raiz, ctx) {
    return jugarRecorrido(raiz, ctx, {
      clase: 'juego-escaleras', imagenes: 'escaleras-', tablero: ESCALERAS, casillas: this.casillas, fraseMeta: 'escalerasMeta', intro: 'escalerasIntro', tipos: TIPOS,
      dibujar: () => tableroEscaleras(ESCALERAS, { ...TIPOS, castillo: '🏰' }),
    });
  },
};
