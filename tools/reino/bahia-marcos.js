// Lo que ya estaba hecho en 3D y probado en la tablet (remos en el barco, cocina, cañón, pulpo y ballena) se abre tal cual, en su propio marco dentro de la misma página: así no se toca nada de lo aprobado y, al cerrarlo, suelta toda su memoria.
let marcoAhora = null;
const cierraMarco = () => { try { marcoAhora?.contentWindow.cierraSonido?.(); } catch { /* ya no está */ } marcoAhora?.remove(); marcoAhora = null; };
/** Abre un marco con la pantalla tapada. `arranca(w)` lo pone en marcha; `fin(w)` dice cuándo ha acabado; el ⏭ sale enseguida o, donde juega ella (`pasa` en segundos), solo si se queda atascada: así no lo toca sin querer. Al volver, la pantalla sigue tapada. */
async function marco(v, id, { arranca, fin, cada, pasa = true }) {
  const { n } = s; s = Object.assign(nuevo(), { n, vacio: true, acto: id }); for (const b of ['salta', 'destello']) $(b).hidden = true; await prepara(/^$/); if (!sigue(v)) return false; cierraMarco();
  const m = marcoAhora = document.createElement('iframe'); m.id = 'marco'; m.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1;background:#04060c'; m.allow = 'autoplay'; m.srcdoc = window.MARCOS[id]; $('lienzo').after(m); const w = () => m.contentWindow, listo = () => { try { return w().document.body?.dataset.listo; } catch { return null; } };
  await hasta(() => m !== marcoAhora || +listo() >= (id === 'pulpo' || id === 'ballena' || id === 'remos' || id === 'persigue' ? 2 : 1), v); if (!sigue(v) || m !== marcoAhora) { m.remove(); return false; }
  let fuera = false; document.body.classList.remove('cine'); $('mandos').hidden = true; $('pasa').hidden = pasa !== true; const t0 = s.A; $('pasa').onclick = () => { fuera = true; calla(); }; w().focus(); await arranca(w()); s.fase = 'marco'; $('velo').classList.remove('va');
  await hasta(() => { if (m !== marcoAhora) return true; cada?.(w()); if (pasa !== true && s.A - t0 > pasa) $('pasa').hidden = false; return fuera || fin(w()); }, v); const bien = sigue(v) && m === marcoAhora; $('pasa').hidden = true; if (bien) await tapa(); try { w()?.cierraSonido?.(); } catch { /* ya no está */ } m.remove(); if (marcoAhora === m) marcoAhora = null; return bien;
}
