// Juego "trazar" — PENDIENTE. Trazar una letra o número con el dedo.
// Debe seguir la interfaz común descrita en games/indice.js.

export default {
  id: 'trazar',
  icono: '✍️',
  disponible: false,
  admite() {
    return false;
  },
  async jugar() {
    return [];
  },
};
