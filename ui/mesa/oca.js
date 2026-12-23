// El juego de la oca (versión suave): 63 casillas en espiral hacia el jardín del centro. De oca a oca y tiro porque me toca; puentes y dados
// que saltan; la posada, el pozo y la cárcel hacen descansar; el laberinto y el dragón te llevan atrás. Gana quien llega al jardín.
import { OCA } from '../../core/mesa.js';
import { jugarRecorrido } from './recorrido.js';
import { tableroOca } from './tableros.js';

const TIPOS = {
  oca: { icono: '🪿', frase: 'ocaOca' },
  puente: { icono: '🌉', frase: 'ocaPuente' },
  dados: { icono: '🎲', frase: 'ocaDados' },
  posada: { icono: '🛏️', frase: 'ocaPosada' },
  pozo: { icono: '🕳️', frase: 'ocaPozo' },
  carcel: { icono: '🔒', frase: 'ocaCarcel' },
  laberinto: { icono: '🌀', frase: 'ocaLaberinto' },
  dragon: { icono: '🐉', frase: 'ocaDragon' },
};

export default {
  id: 'oca',
  reglas: [
    "En tu turno toca el dado y avanza esas casillas, contándolas.",
    "Si caes en una oca 🪿, saltas a la siguiente oca y tiras otra vez: «de oca a oca y tiro porque me toca».",
    "Los puentes 🌉 y los dados 🎲 también te llevan lejos y te dejan tirar otra vez.",
    "La posada 🛏️, el pozo 🕳️ y la cárcel 🔒 te hacen descansar. El laberinto 🌀 y el dragón 🐉 te llevan atrás.",
    "Gana quien llega primero al jardín 🌳, pero con el número exacto: si te pasas, rebotas y vuelves atrás lo que te sobra, y si caes en una casilla mala, te toca.",
  ],
  casillas: [
    { tipo: 'oca', icono: TIPOS.oca.icono, imagen: 'oca-oca', texto: 'La oca: saltas hasta la oca siguiente y tiras otra vez.' },
    { tipo: 'puente', icono: TIPOS.puente.icono, imagen: 'oca-puente', texto: 'El puente: cruzas hasta la casilla doce y tiras otra vez.' },
    { tipo: 'dados', icono: TIPOS.dados.icono, imagen: 'oca-dados', texto: 'Los dados: saltas hasta los otros dados y tiras otra vez.' },
    { tipo: 'posada', icono: TIPOS.posada.icono, imagen: 'oca-posada', texto: 'La posada: descansas un turno.' },
    { tipo: 'pozo', icono: TIPOS.pozo.icono, imagen: 'oca-pozo', texto: 'El pozo: esperas un turno.' },
    { tipo: 'carcel', icono: TIPOS.carcel.icono, imagen: 'oca-carcel', texto: 'La cárcel: esperas dos turnos.' },
    { tipo: 'laberinto', icono: TIPOS.laberinto.icono, imagen: 'oca-laberinto', texto: 'El laberinto: te pierdes y vuelves a la casilla treinta.' },
    { tipo: 'dragon', icono: TIPOS.dragon.icono, imagen: 'oca-dragon', texto: 'El dragón: te lleva atrás, hasta la casilla cuarenta.' },
    { tipo: 'jardin', icono: '🌳', imagen: 'oca-jardin', texto: 'El jardín es la meta: hay que llegar con el número exacto. Si te pasas, rebotas.' },
  ],
  nombre: 'La oca',
  icono: '🪿',
  min: 2,
  max: 4,
  maquina: true,

  jugar(raiz, ctx) {
    return jugarRecorrido(raiz, ctx, {
      clase: 'juego-oca', imagenes: 'oca-', tablero: OCA, casillas: this.casillas, fraseMeta: 'ocaMeta', intro: 'ocaIntro', tipos: TIPOS, dibujar: (vertical) => tableroOca(OCA, TIPOS, vertical),
    });
  },
};
