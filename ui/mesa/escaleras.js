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
    "Gana quien llega primero al castillo 🏰.",
  ],
  nombre: 'Escaleras y toboganes',
  icono: '🪜',
  min: 2,
  max: 4,
  maquina: true,

  jugar(raiz, ctx) {
    return jugarRecorrido(raiz, ctx, {
      clase: 'juego-escaleras', imagenes: 'escaleras-', tablero: ESCALERAS, fraseMeta: 'escalerasMeta', intro: 'escalerasIntro', tipos: TIPOS,
      dibujar: () => tableroEscaleras(ESCALERAS, { ...TIPOS, castillo: '🏰' }),
    });
  },
};
