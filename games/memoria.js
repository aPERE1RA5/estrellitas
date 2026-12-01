// Juego "memoria" — PENDIENTE. Memoria de parejas.
// Debe seguir la interfaz común descrita en games/indice.js.

export default {
  id: 'memoria',
  icono: '🃏',
  disponible: false,
  admite() {
    return false;
  },
  async jugar() {
    return [];
  },
};
