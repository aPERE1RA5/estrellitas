
// La dificultad que se ajusta sola y la memoria de lo que ya ha salido, comunes a todas las zonas. Va detrás de comun.js.
// Niveles seguidos: 0 fácil, 1 normal, 2 difícil, 3 lo máximo. Una ronda a la primera sube medio; dos fallos o más bajan uno; un fallo lo deja igual.
// De una partida a otra recuerda cuánto se ha apartado del nivel elegido (como mucho, uno arriba o abajo). Ella no lo ve ni pierde nada.
const MEMORIA = 'estrellitas-reino-memoria', memo = { niveles: {}, vistas: {} }; try { const m = JSON.parse(localStorage.getItem(MEMORIA) || '{}'); Object.assign(memo.niveles, m.niveles); Object.assign(memo.vistas, m.vistas); } catch { /* empieza de cero */ }
const guardaMemo = () => { try { localStorage.setItem(MEMORIA, JSON.stringify(memo)); } catch { /* igual */ } };
const escala = (id, nivel = 'normal') => {
  const base = { facil: 0, normal: 1, dificil: 2 }[nivel] ?? 1; let L = lim(base + (memo.niveles[id] ?? 0), 0, 3);
  return {
    get L() { return L; },
    de: (l) => l[min(l.length - 1, floor(L))], // una lista con un valor por nivel
    fino: (l) => l[min(l.length - 1, floor(L * 2))], // una lista con un valor por medio nivel
    apunta: (fallos) => { L = lim(L + (fallos === 0 ? 0.5 : fallos > 1 ? -1 : 0), 0, 3); memo.niveles[id] = lim(L - base, -1, 1); guardaMemo(); },
  };
};
/** `n` cosas de la lista, al azar entre las que hace más tiempo que no salen. */
function distintas(id, lista, n = 1) {
  const k = (x) => JSON.stringify(x), vistas = memo.vistas[id] || [], orden = baraja(lista).sort((a, b) => vistas.indexOf(k(a)) - vistas.indexOf(k(b))), van = baraja(orden.slice(0, max(n, Math.ceil(lista.length / 2)))).slice(0, n), kk = van.map(k);
  memo.vistas[id] = [...vistas.filter((x) => !kk.includes(x)), ...kk].slice(-40); guardaMemo(); return van;
}
const una = (id, lista) => distintas(id, lista)[0];
/** Varias frases seguidas; si otra las interrumpe, ya no sigue (no se pisan). */
const cadena = async (voces, sigo = () => true) => { for (const q of voces) { if (!sigo()) return; await di(q); if (hablando) return; } };
const olvidaMemo = () => { memo.niveles = {}; memo.vistas = {}; guardaMemo(); };
$('vacia')?.addEventListener('click', olvidaMemo);
/** Para el adulto, al final: cuánto se ha apartado cada prueba del nivel elegido. */
const ajustes = () => { const l = Object.entries(memo.niveles).filter(([, n]) => n); return l.length ? ` · dificultad: ${l.map(([k, n]) => `${k} ${n > 0 ? '+' : ''}${String(n).replace('.', ',')}`).join(', ')}` : ''; };
