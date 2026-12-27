// Los piratas. **Cada uno es una pieza que se puede cambiar** (por un modelo en 3D, por ejemplo) sin tocar ninguna escena ni ninguna prueba: todo pasa por `pirata(…)` en las láminas y por `PINTA.pirata` en los tramos andando.
// La regla de la luna: hueso solo donde le da. `luna` lleva hasta cuatro rayos en unidades de la lámina ([x0, y0, x1, y1, medio ancho arriba, medio ancho abajo]); `llena` = la luna le da de lleno; `cura` = hasta dónde ha vuelto a ser persona, desde las botas (0 a 1).
// alto: respecto a Marrajo · cadera: dónde empiezan las piernas · arg: su argolla, de donde cuelga el ancla (pequeña: con la grande parecía de mentira) · rit: su ritmo al andar
const PIR = {
  marrajo: { alto: 1, cadera: 0.72, arg: [0.915, 0.655], rit: 1 }, 'marrajo-l': { alto: 1, cadera: 0.74, arg: [0.55, 0.65], rit: 1 }, 'marrajo-e': { alto: 1, cadera: 0.76, arg: [0.09, 0.655], rit: 1 }, 'marrajo-rie': { alto: 1, cadera: 0.74, arg: [0.925, 0.655] }, 'marrajo-miedo': { alto: 0.97, cadera: 0.74, arg: [0.76, 0.585] }, 'marrajo-pide': { alto: 0.74, cadera: 1, arg: [0.69, 0.765] },
  zurda: { alto: 0.93, cadera: 0.62, rit: 1.15 }, 'zurda-l': { alto: 0.93, cadera: 0.62, rit: 1.15 }, tres: { alto: 0.99, cadera: 0.8, rit: 0.8 }, 'tres-l': { alto: 0.99, cadera: 0.8, rit: 0.8 }, mecha: { alto: 0.88, cadera: 0.66, rit: 1.3 }, 'mecha-l': { alto: 0.88, cadera: 0.68, rit: 1.3 }, marea: { alto: 0.8, cadera: 0.82, rit: 0.7 }, bigotes: { alto: 0.68, cadera: 0.68, rit: 1.4 }, largo: { alto: 1.04, cadera: 0.6, rit: 0.9 },
};
// Los que tienen varios momentos dibujados del mismo paso (órdenes AJ-90…): al andar se ven esos, uno tras otro, y no se estira ninguna pierna. `arg`: dónde queda la argolla en cada uno
const PASOS = { marrajo: { n: 'corre-f', alto: 0.93, arg: [[0.668, 0.53], [0.943, 0.52], [0.925, 0.52], [0.647, 0.515]] }, 'marrajo-e': { n: 'corre-e', alto: 0.93, arg: [null, null, [0.06, 0.545], [0.068, 0.535]] }, // de espaldas: en los dos primeros lleva el ancla por delante y no se ve
  'zurda-l': { n: 'zurda-p', alto: 0.94, largo: 2.3, momentos: 6 }, 'tres-l': { n: 'tres-p', alto: 1, largo: 1.95, momentos: 6 }, 'mecha-l': { n: 'mecha-p', alto: 0.87, largo: 2.6, momentos: 6 },
  marea: { n: 'marea-p', alto: 0.8, largo: 1.7, momentos: 6 }, bigotes: { n: 'bigotes-p', alto: 0.68, largo: 1.6, momentos: 6 }, largo: { n: 'largo-p', alto: 1.04, largo: 2.9, momentos: 6 } }; // `largo`: lo que avanza en dos pasos (metros), para que los pies no resbalen
for (const k of Object.values(PASOS)) for (let i = 0; i < (k.momentos ??= k.arg.length); i++) PIR[k.n + (i + 1)] = { alto: k.alto, cadera: 1, arg: k.arg?.[i], rit: 1 };
const momento = (id, paso, anda) => { const k = PASOS[id], n = k && anda > 0.3 && k.n + (1 + floor((((paso / (2 * PI)) % 1 + 1) % 1) * k.momentos)); return n && T[n] && T[k.n + k.momentos] ? n : id; };
/** Los pasos de perfil pesan (5 MB cada pirata): se cargan de uno en uno al acercarse ella y se sueltan al dejarlo atrás. El último en llegar es el último momento de persona: hasta entonces se ve el dibujo quieto. */
const PASO_P = /^(zurda|tres|mecha|marea|bigotes|largo)-p\d/, momentosDe = (id) => { const k = PASOS[id], l = Array.from({ length: k.momentos }, (_, i) => k.n + (i + 1)); return [...l.map((n) => `${n}-h`), ...l]; };
async function cargaPasos(id, una = s) { for (const n of momentosDe(id)) { if (T[n] || !DATOS.img[n]) continue; const i = new Image(); i.src = DATOS.img[n]; await i.decode(); await new Promise(requestAnimationFrame); if (s !== una) return; textura(n, i); } }
const sueltaPasos = (id) => { for (const n of momentosDe(id)) if (T[n]) { gl.deleteTexture(T[n].t); delete T[n]; } };
const DE_LUNA = `uniform sampler2D t2;uniform vec4 R[4];uniform vec2 RA[4];uniform vec2 LL;uniform vec4 P4;float franja(vec2 p,vec4 r,vec2 a){vec2 d=r.zw-r.xy;float l=dot(d,d)+.001,t=dot(p-r.xy,d)/l,s=abs((p.x-r.x)*d.y-(p.y-r.y)*d.x)/sqrt(l),w=mix(a.x,a.y,t);return smoothstep(w+3.,w-3.,s)*step(-.02,t)*step(t,1.3)*step(.5,w);}
vec2 anda(vec2 u){float k=max(0.,u.y-P4.x);if(k>0.){u.y=P4.x+k*(1.+mix(P4.y,P4.z,smoothstep(.42,.58,u.x)));u.x+=(u.x-.5)*P4.w*k/(1.-P4.x);}return u;}
vec4 vivo(sampler2D s,vec2 u){u=anda(u);return u.y>.997||u.x<0.||u.x>1.?vec4(0.):texture2D(s,u);}`;
const HUESO = (k, luz) => `{float k=${k};k=max(k,LL.x*smoothstep(LL.y-.03,LL.y+.03,1.-uv.y));if(k>.003){vec4 h=vivo(t2,uv);h.rgb*=${luz};c=mix(c,h,k);c.rgb+=vec3(.2,.42,.9)*k*(1.-k)*1.7*c.a;}}`;
const LUNA_CINE = progVol(MIRA_CINE, `${LUZ}${LUZ_N}${DE_LUNA}vec3 luzVol(vec3 n,vec3 p){return mix(luzN(0.,n),vec3(1.)*(.8+.3*n.y-.12*n.x),bri.z);}`, HUESO('max(max(franja(vec2(m.x,-m.y),R[0],RA[0]),franja(vec2(m.x,-m.y),R[1],RA[1])),max(franja(vec2(m.x,-m.y),R[2],RA[2]),franja(vec2(m.x,-m.y),R[3],RA[3])))', '(.55*luzVol(normalize(n),m)+vec3(.62,.7,.82))'), 'gl_Position.z=(capa+v.z/dim.y*.003)*gl_Position.w;', 'vivo(t,uv)');
const LUNA_CAMINO = progVol(`varying float d;${CURVA}`, `varying float d;${LUZ}${LUZ_N}${DE_LUNA}${RAYA}vec3 luzVol(vec3 n,vec3 p){return mix(luzN(d,n),vec3(1.),bri.z);}`, `${HUESO('raya(m)', '(.45*luzVol(normalize(n),m)+vec3(.55,.64,.8))')}c.rgb=mix(c.rgb,nie.rgb*c.a,bruma(d)*(1.-.8*bri.z));`, `${PLANA}d=gl_Position.w;`, 'vivo(t,uv)');
const CAMINO_PIR = (P) => { camaraEn(P); gl.uniform4f(P.u('per'), ...s.per); };
/** Lo que cambia de un pirata a otro: el hueso, los rayos, cuánto le da la luna y las piernas. */
function ponLuna(P, n, { llena = 0, cura = 0, paso = 0, anda = 0, rayos = [] }) {
  const p = PIR[n] || { cadera: 1 }, lado = n.endsWith('-l'), g = sin(paso); gl.useProgram(P.p); const R = new Float32Array(16), A = new Float32Array(8); rayos.slice(0, 4).forEach((r, i) => { R.set(r.slice(0, 4), i * 4); A.set(r.slice(4), i * 2); }); gl.uniform4fv(P.u('R'), R); gl.uniform2fv(P.u('RA'), A);
  const hay = T[`${n}-h`]; gl.uniform2f(P.u('LL'), hay ? llena : 0, cura); if (!hay) gl.uniform4fv(P.u('R'), new Float32Array(16)); gl.uniform4f(P.u('P4'), min(0.98, p.cadera), lado ? 0 : 0.3 * max(0, g) * anda, lado ? 0 : 0.3 * max(0, -g) * anda, lado ? 0.55 * g * anda : 0); gl.uniform1i(P.u('t2'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (hay || T[n]).t); gl.activeTexture(gl.TEXTURE0);
}
/** El ancla colgando de la argolla con tres eslabones. `pon(dibujo, dx, dy, alto, giro)` la dibuja; medidas en fracciones de su altura. */
function cuelgaAncla(H, vaiven, pon) { const L = 0.05 * H, x = (i) => i * L * 0.8 * sin(vaiven), y = (i) => -i * L * 0.8 * cos(vaiven); for (let i = 0; i < 3; i++) pon('eslabon', x(i + 0.5), y(i + 0.5), L, vaiven); pon('ancla', x(3), y(3), 0.26 * H, vaiven * 0.7); }
/** Un pirata en una lámina: `x`, `y` = sus pies; `H` = lo que mediría Marrajo ahí. */
function pirata(n, x, y, H, o = {}) {
  n = momento(n, o.paso || 0, o.anda || 0);
  const p = PIR[n] || { alto: 1 }, { paso = 0, anda = 0, esp = 1, al = 1, tin = [1, 1, 1], emis = 0.12, rot = 0, luz = 0, sinAncla, sombra: so = 0.5 } = o, h = H * p.alto, w = h * T[n].a, b = anda * abs(sin(paso)) * 0.012 * h, r = rot + anda * 0.022 * sin(paso) + 0.004 * sin(s.A * 1.4 + x); if (al < 0.01) return; if (so) somb(x, y, w * 0.95, so * al);
  gl.useProgram(LUNA_CINE.p); if (volHecho !== LUNA_CINE) { camaraCine(LUNA_CINE); volHecho = LUNA_CINE; } gl.uniform1f(LUNA_CINE.u('capa'), 0.99 - 0.004 * min(capa++, 480)); ponLuna(LUNA_CINE, n, o); volumen(LUNA_CINE, CINE, camaraCine, n, [x, -(y - b), 0], w, h, 0.5, 0, { rot: r, ox: 0, oy: 0, esp, al, bri: luz, tin, lejos: 0, emis, vuelta: 0.05 * sin(s.A * 0.7 + x * 0.01) });
  if (p.arg && !sinAncla) { const ax = (p.arg[0] - 0.5) * w * esp, ay = (1 - p.arg[1]) * h, c = cos(r), q = sin(r), X = x + ax * c - ay * q, Y = y - b - (ax * q + ay * c); cuelgaAncla(h / p.alto, 0.1 * sin(s.A * 1.7) + 0.12 * anda * sin(paso + 1), (d, dx, dy, a, g) => trozo(d, X + dx, Y - dy, a, { py: d === 'ancla' ? 1 : 0.5, rot: g, al, tin, emis })); }
}
/** Uno que anda por el camino: { t: 'pirata', id, x, z, h, paso, anda, llena, cura, esp }. */
function pirataEn(o) {
  const id = momento(o.id, o.paso || 0, o.anda || 0);
  const p = PIR[id], { al = 1, esp = 1, paso = 0, anda = 0, emis = 0.1 } = o, h = o.h * p.alto, w = h * T[id].a, d = o.z - s.camara.z, b = (o.y ?? 0) + anda * abs(sin(paso)) * 0.02 * h, rot = anda * 0.025 * sin(paso) + (o.rot || 0); if (d < 0.8 || al < 0.01) return; sombra(o.x, o.z, w * 0.55, al * lim(1 - (o.y || 0) * 0.5));
  ponLuna(LUNA_CAMINO, id, o); volumen(LUNA_CAMINO, DIBUJO, CAMINO_PIR, id, [o.x, b, o.z], w, h, 0.5, 0, { rot, ox: 0, oy: 0, esp, al: al * su(0.8, 1.8, d), bri: 0, tin: [1, 1, 1], lejos: 0, emis, vuelta: 0.06 * sin(s.A + o.z), sol: 1 }, true);
  if (p.arg && !o.sinAncla) { const ax = (p.arg[0] - 0.5) * w * esp, ay = (1 - p.arg[1]) * h; cuelgaAncla(h, 0.14 * sin(s.A * 1.9) + 0.25 * anda * sin(paso + 1), (n, dx, dy, a, g) => pinta(n, o.x, b, o.z - 0.05, a, { ox: ax + dx, oy: ay + dy, py: n === 'ancla' ? 1 : 0.5, rot: g, al, emis })); }
  if (o.miedo) pinta('punto', o.x - sin(rot) * h * 0.68, b + cos(rot) * h * 0.68 + 0.012 * sin(s.A * 31), o.z - 0.06, 0.5 + 0.06 * sin(s.A * 13), { py: 0.5, emis: 1, al: 0.9 * al, tin: [1, 0.84, 0.48] }); // el miedo, de vuelta en su pecho, temblando
}
PINTA.pirata = pirataEn;

// --- La cena entera, en dos láminas que calcan: con vida y en los huesos. Cada punto es de una o de otra según le dé la luna, y las cabezas se mueven un poco (es la propia lámina, que se estira)
const CENA = prog(`precision highp float;attribute vec2 q;varying vec2 uv;uniform vec4 enc;void main(){uv=vec2(q.x,1.-q.y);gl_Position=vec4((q.x*1000.-enc.x)*enc.z,(enc.y-667.+q.y*667.)*enc.w,0.,1.);}`,
  `precision highp float;varying vec2 uv;uniform sampler2D t;uniform sampler2D t2;uniform sampler2D t3;uniform vec4 R;uniform vec2 RA;uniform float todo;uniform vec4 B[4];uniform vec2 D[4];uniform vec4 E;uniform vec2 cae;${LUZ}
  float franja(vec2 p){vec2 d=R.zw-R.xy;float l=dot(d,d)+.001,t=dot(p-R.xy,d)/l,s=abs((p.x-R.x)*d.y-(p.y-R.y)*d.x)/sqrt(l),w=mix(RA.x,RA.y,t);return smoothstep(w+4.,w-4.,s)*smoothstep(1.32,1.12,t)*step(.5,w);}
  void main(){vec2 p=uv*vec2(1000.,667.),o=p;for(int i=0;i<4;i++){vec2 g=(o-B[i].xy)/B[i].zw;p-=D[i]*exp(-dot(g,g));}vec2 u=clamp(p/vec2(1000.,667.),.001,.999);float k=max(franja(o),todo);vec3 v=texture2D(t,u).rgb*luz(0.);vec3 h=texture2D(t2,u).rgb*(.35*luz(0.)+vec3(.72,.8,.95));vec3 c=mix(v,h,k)+vec3(.2,.42,.9)*k*(1.-k)*.9;
  vec2 e=(o-vec2(0.,cae.x)-E.xy)/E.zw;vec4 n=texture2D(t3,clamp(e,0.,1.));float dentro=cae.y*step(0.,e.x)*step(e.x,1.)*step(0.,e.y)*step(e.y,1.);if(cae.x>.5)dentro*=1.-smoothstep(455.,457.,o.y+16.*smoothstep(40.,30.,abs(o.x-500.)));vec3 lu=mix(luz(0.),vec3(1.1,1.04,1.06),k);c=mix(c,n.rgb/max(n.a,.01)*lu,n.a*dentro);gl_FragColor=vec4(c,1.);}`);
/** `o`: { rayo, todo (la luna entra de lleno, 0 a 1), cabezas: [[x, y, ancho, alto, dx, dy] ×4], ella: dibujo o null, cae: cuánto ha bajado } */
function laCena(o) {
  gl.useProgram(CENA.p); const u = CENA.u, t = (i, n) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[n].t); }; t(2, o.ella || 'punto'); t(1, 'cena-h'); t(0, 'cena-v'); gl.uniform1i(u('t2'), 1); gl.uniform1i(u('t3'), 2); gl.uniform4f(u('enc'), ...enc.slice(0, 4)); ponLuces(CENA);
  const r = o.rayo || [0, 0, 0, 1, 0, 0]; gl.uniform4f(u('R'), ...r.slice(0, 4)); gl.uniform2f(u('RA'), r[4], r[5]); gl.uniform1f(u('todo'), o.todo || 0); gl.uniform4fv(u('B'), new Float32Array(o.cabezas.flatMap((c) => c.slice(0, 4)))); gl.uniform2fv(u('D'), new Float32Array(o.cabezas.flatMap((c) => c.slice(4)))); gl.uniform4f(u('E'), 439.9, 334.94, 122.2, 145); gl.uniform2f(u('cae'), o.cae || 0, o.ella ? 1 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(CINE.p); volHecho = null;
}
