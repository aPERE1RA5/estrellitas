// Zona 4 del Reino: la Bahía Pirata. Prototipo suelto; se monta con monta-bahia.mjs. Guion en docs/disenos/reino-bahia.md.
// Aquí, el motor de los tramos andando (la playa de día, la bodega a oscuras y la cubierta que se inclina), la cámara y los actos. Los piratas, en bahia-piratas.js; lo que ya está en 3D (barco, cocina, cañón, pulpo y ballena) se abre aparte con bahia-marcos.js.
let recto = 0, bal = 0; // cuánto se curva el camino (0 = recto) y cuánto se inclina el barco (radianes)
const C = (z) => recto * (3.2 * sin(z * 0.05) + 1.1 * sin(z * 0.1 + 1)), dC = (z) => recto * (0.16 * cos(z * 0.05) + 0.11 * cos(z * 0.1 + 1)), H = () => 0, TILE = 11.4; // TILE: lo que mide a lo ancho la lámina del suelo, en metros
const CURVA = `uniform vec4 cam;uniform vec4 vis;uniform vec2 cur;uniform vec2 rec;float C(float z){return rec.x*(3.2*sin(z*.05)+1.1*sin(z*.1+1.));}
vec4 mira(vec3 p,vec2 o){float d=p.z-cam.z;vec3 v=vec3(p.x+C(p.z)-C(cam.z)-cur.x*d-cam.x+o.x,p.y-cam.y-.0001*d*d+o.y,d);float s=sin(cam.w),c=cos(cam.w);float z=v.z*c-v.y*s,y=v.y*c+v.z*s,k=cos(rec.y),l=sin(rec.y);return vec4((v.x*k-y*l)*vis.x,(v.x*l+y*k)*vis.y,z*.01-.1,z);}`;
// Las rayas de luna: caen inclinadas y son las mismas para el suelo, las paredes y los piratas
const RAYA = 'uniform vec4 per;float raya(vec3 p){float t=fract((p.x+.45*p.y)/per.y),k=smoothstep(0.,.05,t)*smoothstep(.36,.30,t);return k*per.x*smoothstep(per.z-1.2,per.z,p.z)*smoothstep(per.w+1.2,per.w,p.z);}';
// La noche: una luz general más hasta 5 luces redondas (dónde se ven, su radio, su fuerza y a qué profundidad; −1: alumbra todo lo que pilla). A lo lejos, niebla
const LUZ = `uniform vec4 L[5];uniform vec3 K[5];uniform float LZ[5];uniform vec3 amb;uniform vec4 nie;
vec3 luz(float d){vec3 s=amb;for(int i=0;i<5;i++){vec2 q=(gl_FragCoord.xy-L[i].xy)/L[i].z;float a=max(0.,1.-dot(q,q));a=a*a*(3.-2.*a);if(LZ[i]>0.){float e=(d-LZ[i])/6.;a*=max(0.,1.-e*e);}s+=K[i]*(a*L[i].w);}return min(s,vec3(1.3));}
float bruma(float d){return smoothstep(nie.a,nie.a+44.,d);}`;
// `tipo` 0: la playa (arena, y el mar a la izquierda desde `orilla`); 1: tablas (y fuera de `ancha`, el mar)
const SUELO = prog(`precision highp float;attribute vec2 q;varying vec3 w;varying float d;${CURVA}
void main(){d=q.y;float z=cam.z+q.y,x=q.x*(5.+1.05*max(q.y,0.));w=vec3(x,0.,z);gl_Position=mira(w,vec2(0.));}`,
`precision highp float;varying vec3 w;varying float d;uniform sampler2D t;uniform sampler2D t2;uniform vec4 tip;uniform float A;uniform float cala;${LUZ}${RAYA}
vec3 mar(){vec2 u=vec2(w.x,w.z)/9.;return mix(texture2D(t2,u+vec2(A*.008,.01*sin(A*.5))).rgb,texture2D(t2,u.yx*.61+vec2(-A*.006,A*.004)).rgb,.45);}
void main(){vec3 c,L=luz(d);if(tip.x<.5){float e=abs(w.x)/${TILE},m=mod(e-.47,.52);e=e<.47?e:.47-(m<.26?m:.52-m);c=texture2D(t,vec2(.5+sign(w.x)*e,-w.z/${TILE})).rgb;
float o=w.x-tip.y-17.*smoothstep(cala,cala+9.,w.z)+.7*sin(w.z*.31)+.3*sin(w.z*.83+1.)+.35*sin(A*.7+w.z*.05),h=smoothstep(1.1,.1,o),k=smoothstep(.12,-.12,o);vec3 g=mar()*1.12;g=mix(g,vec3(1.),smoothstep(-1.1,-.05,o)*(.55+.3*sin(w.z*5.+w.x*7.+A)));c=mix(c*mix(1.,.72,h),g,k);}
else{c=texture2D(t,vec2(w.z/7.,w.x/5.2)).rgb*tip.w;float k=smoothstep(tip.z,tip.z+.1,abs(w.x));c=mix(c,mar()*.55,k);}
c*=L;c+=texture2D(t,vec2(w.z/7.,w.x/5.2)).rgb*vec3(1.5,1.9,2.6)*raya(w);gl_FragColor=vec4(mix(c,nie.rgb,bruma(d)),1.);}`);
// Una pared, un techo o la borda: de (x0, y0) a (x1, y1), a todo lo largo del camino, con sus tablas y sus costillas
const PARED = prog(`precision highp float;attribute vec2 q;varying vec3 w;varying float d,a;uniform vec4 de;${CURVA}
void main(){d=q.y;a=q.x*.5+.5;w=vec3(mix(de.xy,de.zw,a),cam.z+q.y);gl_Position=mira(w,vec2(0.));}`,
`precision highp float;varying vec3 w;varying float d,a;uniform sampler2D t;uniform vec4 de;uniform vec4 pinta;${LUZ}${RAYA}
void main(){float l=length(de.zw-de.xy);vec3 c=texture2D(t,vec2(w.z/14.,a*l/4.)).rgb*pinta.rgb;float z=abs(fract(w.z/4.)-.5)*4.;c*=mix(.55,1.,smoothstep(.1,.42,2.-z))*(1.-.35*smoothstep(.75,1.,a)-.3*smoothstep(.12,0.,a));c*=luz(d);c+=vec3(.34,.44,.62)*raya(w)*pinta.w;gl_FragColor=vec4(mix(c,nie.rgb,bruma(d)),1.);}`);
const LEJOS = prog(`precision highp float;attribute vec2 q;varying vec2 v;uniform vec2 dim;uniform vec4 bal;void main(){v=q;vec2 p=vec2(q.x*2.-1.,mix(dim.x,1.3,q.y))*vec2(bal.z,1.)*vec2(1.2,1.);p=vec2(p.x*bal.x-p.y*bal.y,p.x*bal.y+p.y*bal.x);gl_Position=vec4(p/vec2(bal.z,1.),0.,1.);}`,
`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 dim;uniform vec4 est;uniform vec3 tono;uniform vec4 nie;void main(){float y=v.y*est.y;vec3 c=texture2D(t,vec2(v.x*est.x+est.z,.95-y)).rgb*tono;gl_FragColor=vec4(mix(nie.rgb,c,smoothstep(.0,.05,y)),1.);}`);
const DIBUJO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d;uniform vec3 pos;uniform vec4 dim;uniform vec4 giro;uniform float plano;uniform vec2 dir;${CURVA}
void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c)+giro.yz;gl_Position=plano>.5?mira(pos+vec3(o.x,.02,o.y),vec2(0.)):dir.x!=0.||dir.y!=0.?mira(pos+vec3(o.x*dir.x,o.y,o.x*dir.y),vec2(0.)):mira(pos,o);d=gl_Position.w;}`,
`precision highp float;varying vec2 uv;varying float d;uniform sampler2D t;uniform vec4 tin;uniform vec2 brillo;uniform float onda;uniform float corte;${LUZ}void main(){vec4 c=texture2D(t,vec2(uv.x+onda*uv.y*uv.y,uv.y));if(c.a<corte)discard;vec3 k=c.rgb*tin.rgb*(1.+brillo.x)*mix(luz(d),vec3(1.),brillo.y);gl_FragColor=vec4(mix(k,nie.rgb*c.a,bruma(d)*(1.-.8*brillo.y)),c.a)*tin.a;}`);
// lo mismo, contando hacia dónde mira cada cara (para los dibujos con volumen)
const LUZ_N = `vec3 luzN(float d,vec3 n){vec3 v=vec3(n.xy,-n.z),s=amb*(.86+.34*v.y+.2*v.z);for(int i=0;i<5;i++){vec2 q=(gl_FragCoord.xy-L[i].xy)/L[i].z;float a=max(0.,1.-dot(q,q));a=a*a*(3.-2.*a);if(LZ[i]>0.){float e=(d-LZ[i])/6.;a*=max(0.,1.-e*e);}s+=K[i]*(a*L[i].w*(.4+.95*clamp(dot(v,vec3(-q*1.5,.62)),0.,1.)));}return min(s,vec3(1.35));}`;
for (const [f, g, l] of [[34, 0.62, 'palmera cocotero resto boca pal-incl pal-tres pal-baja pal-rota arbol hogar-p'], [30, 0.8, 'marrajo marrajo-l marrajo-e corre-f1 corre-f2 corre-f3 corre-f4 corre-e1 corre-e2 corre-e3 corre-e4 zurda zurda-l tres tres-l mecha mecha-l '+['zurda-p','tres-p','mecha-p','marea-p','bigotes-p','largo-p'].flatMap((n)=>[1,2,3,4,5,6].map((i)=>n+i)).join(' ')+' marea bigotes largo zurda-t tres-t mecha-t marea-t bigotes-t largo-t mecha-v mecha-m marea-v marea-r marrajo-pide marrajo-rie marrajo-miedo pulgas pulgas-susto pulgas-calla pulgas-saluda pulgas-mira pulgas-susurra pulgas-corre pulgas-gorra pen-palo pen-llora pen-bote cz1 cz2 cz3 casa casa-r traje loro'], [22, 0.8, 'roca helecho picacho charca anclote barca-v totem caballito cofre-v mata coco coco-r saco cofre barril barril-c noray cangrejo cangrejo2 dedal delfin raton raton2 pez calamar canon-l toneles peces ancla eslabon bola sopa jarra candelabro cofa baul baul-b aldaba farol farolillo caracola red-c h-craneo h-costillas h-pelvis h-humero h-femur h-tibia h-columna tarro1 tarro2 tarro3 tarro4 tarro5 tarro6 tarro7 tarro-r tenta1 tenta2 tenta3 tenta4 gaviota somb-n somb-r silla ba-espalda ba-frente']]) for (const n of l.split(' ')) GRUESOS[n] = [g, f];
const VOLUMEN = progVol(`varying float d;${CURVA}`, `varying float d;${LUZ}${LUZ_N}vec3 luzVol(vec3 n,vec3 p){return mix(luzN(d,n),vec3(1.),bri.z);}`, 'c.rgb=mix(c.rgb,nie.rgb*c.a,bruma(d)*(1.-.8*bri.z));', `${PLANA}d=gl_Position.w;`);
const camaraEn = (P) => { const c = s.camara; gl.uniform4f(P.u('cam'), c.x, c.y, c.z, c.p); gl.uniform4f(P.u('vis'), fx, fy, 0, 0); gl.uniform2f(P.u('cur'), dC(c.z), 0); gl.uniform2f(P.u('rec'), recto, bal); ponLuces(P); };
const CINE = hazCine(LUZ, 'luz(0.)');
const XS = [-1, -0.45, -0.15, 0, 0.15, 0.45, 1], DS = Array.from({ length: 49 }, (_, i) => -1.5 + 74 * (i / 48) ** 1.7), tri = [];
for (let i = DS.length - 2; i >= 0; i--) for (let j = 0; j < XS.length - 1; j++) { const [a, b, c, d] = [XS[j], XS[j + 1], DS[i], DS[i + 1]]; tri.push(a, c, b, c, a, d, b, c, b, d, a, d); }
const MALLA = buf(tri), QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Sonidos: sueltos, con silencio entre ellos y un poco de eco
const eco = () => { if (!ac || bus) return; bus = ac.createGain(); const d = ac.createDelay(1), g = ac.createGain(), f = ac.createBiquadFilter(); d.delayTime.value = 0.27; g.gain.value = 0.2; f.type = 'lowpass'; f.frequency.value = 1500; bus.connect(altoTotal()); bus.connect(d); d.connect(f).connect(g); g.connect(d); g.connect(altoTotal()); };
const son = { ...hazSon('madera') };

const hileras = (z0, z1, xs, salta = () => false) => { const r = []; let n = 0; for (let z = z0; z < z1; z += 1.8) { const k = n++ % 7, c = floor(n / 7) % xs.length; if (k < 4 && !salta(z)) r.push({ t: 'estrella', x: xs[c], z, y: 0.55 }); } return r; };
const nuevo = () => ({
  A: 0, z: 0, x: 0, meta: 0, quiso: 0, tope: 0, y: 0, vy: 0, vel: 0, paso: 0, giro: -9, celebra: -9, susto: -9, ultimo: 0, vuelta: 1, n: 0, guia: false, foco: 0, focoA: 0, focoZ: 0, focoX: 0, focoY: 2.35, focoP: 0.02, sola: false, marco: null, mv: null, acto: '', vacio: false, ancho: 1.6, brinco: 0, tw: [], tinta: [0, 0, 0], alAvanzar: null, alMirar: null, rayo: -9, tiembla: -9, vara: 1, spot: null,
  agua: [1e6, 1e6], niebla: 13, base: [1, 1, 1], nieC: [0.78, 0.9, 0.96], suelo: 'arena', orilla: -4.6, paredes: null, per: [0, 1.5, 0, 0], detras: 'lejos-dia', tonoL: 1, cosas: [], parts: [], fase: 'inicio', cam: { x: 0, y: 2.25, d: 5.2, p: 0.11 }, camara: { x: 0, y: 2.25, z: -5.2, p: 0.11 }, cine: null,
});
let s = nuevo(), suave = false;

// --- Pintar
let luces = [], noche = [0.3, 0.36, 0.55], nieblaC = [0.13, 0.2, 0.31];
const alumbra = (x, y, r, fuerza, color, z = -1) => { if (fuerza > 0.01 && luces.length < 5) luces.push([x, y, r, fuerza, color, z]); };
function ponLuces(P) {
  const L = new Float32Array(20).fill(1), K = new Float32Array(15), Z = new Float32Array(5).fill(-1);
  luces.forEach(([x, y, r, f, c, z], i) => { L.set([x * res, (HH - y) * res, r * res, f], i * 4); K.set(c, i * 3); Z[i] = z; }); for (let i = luces.length; i < 5; i++) L[i * 4 + 3] = 0;
  gl.uniform4fv(P.u('L'), L); gl.uniform3fv(P.u('K'), K); gl.uniform1fv(P.u('LZ'), Z); gl.uniform3f(P.u('amb'), ...noche); gl.uniform4f(P.u('nie'), ...nieblaC, s.niebla);
}
const pon = (P) => { gl.useProgram(P.p); gl.uniform1f(P.u('corte'), corte); const c = s.camara; gl.uniform4f(P.u('cam'), c.x, c.y, c.z, c.p); gl.uniform4f(P.u('vis'), fx, fy, 0, 0); gl.uniform2f(P.u('cur'), dC(c.z), 0); gl.uniform2f(P.u('rec'), recto, bal); ponLuces(P); };
let corte = 0.004; // en la primera pasada, solo lo opaco
function pinta(n, x, y, z, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, ox = 0, oy = 0, al = 1, bri = 0, emis = 0, tin = [1, 1, 1], esp = 1, plano = false, lejos = null, onda = 0, dir = [0, 0], enorme = false } = {}) {
  if (al < 0.01) return; const u = DIBUJO.u, d = z - s.camara.z; if (!enorme) al *= su(56, 46, d) * su(0.7, 1.6, d); if (al < (corte > 0.5 ? 0.999 : 0.01)) return;
  if (VOL[n] && !plano && d < 30 && !s.sinVol) { volumen(VOLUMEN, DIBUJO, camaraEn, n, [x, y, z], w, h, px, py, { rot, ox, oy, esp, al, bri, tin, lejos: 0, emis, onda, vuelta: Math.atan2(-dir[1], dir[0] || 1), sol: su(30, 20, d) }, true); if (corte > 0.5) gl.depthMask(true); return; }
  if (lejos !== null) emis = max(emis, 0.35); // la princesa se ve siempre un poco
  gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, ox, oy, esp); gl.uniform1f(u('plano'), plano ? 1 : 0); gl.uniform1f(u('onda'), onda); gl.uniform4f(u('tin'), ...tin, al); gl.uniform2f(u('brillo'), bri, emis); gl.uniform2f(u('dir'), ...dir);
  gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const sombra = (x, z, r, al = 1) => pinta('sombra', x, 0, z, r * 1.1, { w: r * 2, px: 0.5, py: 0.5, plano: true, al, tin: [0.3, 0.35, 0.5] });
const flama = (x, y, z, ox, oy, k, f) => { const v = 0.9 + 0.1 * sin(s.A * 11 + f) + 0.06 * sin(s.A * 17 + f * 2); pinta('punto', x, y, z, 0.9 * k, { py: 0.5, ox, oy: oy + 0.08, al: 0.3 * k, emis: 1, tin: [1, 0.75, 0.35] }); pinta('llama', x, y, z, 0.24 * v * k, { ox, oy, emis: 1, rot: 0.06 * sin(s.A * 5 + f) }); };
/** Un trozo de cuerda o de palo entre dos puntos del mundo, [x, y, z]. */
const tramo = (n, a, b, g, o = {}) => { const [x0, y0, , d0] = pantalla(...a), [x1, y1, , d1] = pantalla(...b); if (d0 < 0.7 || d1 < 0.7) return; const c = a.map((v, i) => (v + b[i]) / 2), [mx, my, m] = pantalla(...c); pinta(n, ...c, g, { w: hypot(x1 - x0, y1 - y0) / m * (o.pasa ?? 1.04), py: 0.5, rot: Math.atan2(y0 - y1, x1 - x0), ox: ((x0 + x1) / 2 - mx) / m, oy: (my - (y0 + y1) / 2) / m, ...o }); };
const PINTA = {
  estrella: (o) => { if (o.ya) return; pinta('estrella', o.x, o.y + 0.07 * sin(s.A * 3 + o.z), o.z, 0.46, { w: 0.46 * T.estrella.a * (0.75 + 0.25 * cos(s.A * 2.4 + o.z)), emis: 0.75, bri: 0.08 * sin(s.A * 5) }); },
  /** Lo de los lados: hace una gracia al tocarlo. */
  deco: (o) => {
    const t = s.A - o.toca, k = t < 1.2 ? sin(t * 14) * (1 - t / 1.2) : 0; if (o.sombra !== 0) sombra(o.x, o.z, o.sombra ?? o.h * T[o.id].a * 0.45, 0.75); const v = o.vuela && t < 9 ? t : 0;
    pinta(o.id, o.x + v * (o.x < 0 ? -1.6 : 1.6), (o.y ?? -0.05) + v * 1.5, o.z, o.h, { esp: o.esp, rot: (o.incl || 0) + 0.05 * k + (o.mece ? o.mece * sin(s.A * 1.3 + o.z) : 0), onda: o.onda ? o.onda * sin(s.A * 1.4 + o.z) : 0, emis: o.emis ?? 0, py: o.py ?? 0, dir: o.dir ?? [0, 0], al: lim((46 - o.z + s.camara.z) / 9) }); // lo lejano aparece poco a poco
    if (s.fase === 'paseo' && o.z - s.camara.z < 22 && abs(o.x) < 8 && !o.fijo) tocables.push([o.x, (o.y ?? 0) + (o.py ? -1 : 1) * min(2.6, o.h * 0.5), o.z, max(0.6, min(1.3, o.h * 0.4)), () => { if (s.A - o.toca < 1) return; o.toca = s.A; (GRACIAS[o.id] || son.brinco)(); chispas(o.x, min(3, o.h * 0.7), o.z, 10); if (!o.dio) { o.dio = 1; suma(1); } }]);
  },
  /** Lo mismo, en la arena: con su montoncito delante, que lo sujeta. */
  duna: (o) => pinta('duna', o.x, -0.04, o.z, o.h, { w: o.w ?? o.h * 3.4, esp: o.esp ?? 1 }),
  /** Un dibujo suelto que se puede mover: { t: 'adorno', id, x, y, z, h, … }. */
  adorno: (o) => { if (o.sombra) sombra(o.x, o.z, o.sombra); const h = o.h * (o.alto ?? 1); pinta(o.id, o.x, o.y + (o.bota ? abs(sin(s.A * o.bota + o.x)) * 0.12 : 0), o.z, h, { w: o.h * T[o.id].a * (o.anchoK ?? 1), esp: o.esp ?? 1, rot: (o.rot ?? 0) + (o.mece ? o.mece * sin(s.A * 1.7 + o.x) : 0), al: o.al ?? 1, emis: o.emis ?? 0, py: o.py ?? 0, onda: o.onda ?? 0, tin: o.tin, enorme: o.enorme, dir: o.dir }); },
};
function pintaLejos() {
  const L = T[s.detras]; if (!L) return; const c = s.camara, hy = (Math.tan(c.p) - (c.y + 0.6) / 72) * fy - 0.01, Hb = max(0.66, 0.3 + 0.35 * HH / W) * 2, giro = Math.atan(dC(c.z)) * 1.1 - c.x * 0.004; gl.useProgram(LEJOS.p); usa(CUAD); gl.uniform2f(LEJOS.u('dim'), hy, 0); gl.uniform4f(LEJOS.u('bal'), cos(bal), sin(bal), W / HH, 0); gl.uniform4f(LEJOS.u('est'), W / (HH * Hb / 2 * L.a), (1.3 - hy) / Hb * 0.95, giro * 1.4, 0); gl.uniform3f(LEJOS.u('tono'), s.tonoL, s.tonoL, s.tonoL); gl.uniform4f(LEJOS.u('nie'), ...nieblaC, 0); gl.bindTexture(gl.TEXTURE_2D, L.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function cuadro() {
  gl.viewport(0, 0, lienzo.width, lienzo.height); gl.depthMask(true); gl.clearColor(...nieblaC.map((v) => v * 0.4), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); tocables = []; luces = []; if (!s.vacio && s.pintaTodo) { s.pintaTodo(); return; } if (s.vacio || (!s.cine && !T[s.suelo])) return; // entre un acto y otro, tras el velo, aún no hay camino que pintar
  if (s.cine) { gl.disable(gl.DEPTH_TEST); const f = s.cine, [e, cx, cy] = encuadra(f); f.vx = cx; f.vy = cy; f.cuarto(f, e); return; }
  const c = s.camara, ve = (o) => o.enorme || (o.z > c.z + 0.6 && o.z < c.z + 46), b = brillaTodo(); noche = s.base.map((v) => v * (suave ? 1.12 : 1) + b * 0.5); nieblaC = s.nieC.map((v) => v + b * 0.1);
  if (s.vara) { const [vx, vy, m] = pantalla(s.x, 1 + s.y, s.z); alumbra(vx, vy, m * 2.8 * (1 + 0.03 * sin(s.A * 5)), 0.65 * s.vara, [1, 0.9, 0.78]); if (s.spot && !s.sinLuz) alumbra(s.spot.x, s.spot.y, s.spot.r, 0.8 * s.vara, [1, 0.95, 0.82]); } s.alMirar?.(); if (s.toques) tocables.push(...s.toques());
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); if (!s.paredes || s.cielo) pintaLejos(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); volHecho = null;
  const lista = s.cosas.filter(ve); if (!s.sinElla) lista.push({ t: 'ella', z: s.z }); lista.sort((p, q) => q.z - p.z);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 2); usa(MALLA); pon(SUELO); gl.uniform4f(SUELO.u('tip'), s.suelo === 'arena' ? 0 : 1, s.orilla, s.ancha ?? 99, s.claro ?? 1.5); gl.uniform4f(SUELO.u('per'), ...s.per); gl.uniform1f(SUELO.u('A'), s.A); gl.uniform1f(SUELO.u('cala'), s.cala ?? 1e6); gl.uniform1i(SUELO.u('t2'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (T.mar || T[s.suelo]).t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[s.suelo].t); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 2);
  if (s.paredes) { pon(PARED); gl.uniform4f(PARED.u('per'), ...s.per); gl.bindTexture(gl.TEXTURE_2D, T.tablas.t); for (const [x0, y0, x1, y1, tin = [1.5, 1.4, 1.3], k = 1] of s.paredes) { gl.uniform4f(PARED.u('de'), x0, y0, x1, y1); gl.uniform4f(PARED.u('pinta'), ...tin, k); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 2); } }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false); usa(CUAD); pon(DIBUJO);
  for (const o of lista) if (o.t === 'ella' && s.pintaElla) s.pintaElla(); else if (o.t === 'ella') { princesa(); if (E && s.vara && s.y < 0.12 && s.A - s.giro > 0.75) florida(); } else PINTA[o.t](o);
  for (const p of s.parts) { const k = p.t / p.vida; pinta(p.tex, p.x, p.y, p.z, p.tam * (1 - 0.5 * k), { py: 0.5, al: 1 - k * k, tin: p.c, rot: p.rot, emis: p.emis ?? 0.8 }); }
}
const florida = () => { const e = s.A - s.susto < 1.3 || (s.A - s.celebra >= 0 && s.A - s.celebra < 2.8); if (e || s.vuelta < 0.6) return; pinta('punto', s.x, 0, s.z - 0.01, 0.75 + 0.06 * sin(s.A * 4), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.3, emis: 1, tin: [1, 0.92, 0.6] }); pinta('chispa', s.x, 0, s.z - 0.012, 0.4 + 0.07 * sin(s.A * 5), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.4, emis: 1, rot: s.A * 0.5, tin: [1, 0.96, 0.75] }); };

// --- Cada fotograma
const suma = (n) => { s.n += n; alSumar(n); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
const vuelaChispas = (dt) => { for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida); };
/** El círculo de luz de la varita: va al dedo con un poco de retraso; si no toca, vuelve despacio delante de ella. */
function mueveLuz(dt) {
  const [cx, cy] = pantalla(s.x * 0.5, 1.5, s.z + 7), toca = performance.now() - puntero.t < 1500 || dedo, r = (suave ? 0.36 : 0.29) * min(max(W, HH), 1.5 * min(W, HH)), sp = s.spot ||= { x: cx, y: cy, r }; sp.r = r;
  const q = toca ? puntero : { x: cx, y: cy }, v = 1 - exp(-dt * (toca ? 12 : 2.5)); sp.x += (q.x - sp.x) * v; sp.y += (q.y - sp.y) * v; s.apunta = lim((sp.x - W / 2) / W, -0.5, 0.5) * -0.35;
}
function mueveCamara(dt) {
  mueveMarco(dt); const k = s.cam, g = s.foco = mez(s.foco, s.focoA, 1 - exp(-dt * 2.2)), t = s.A - s.tiembla, b = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.12; k.d = mez(k.d, 5.2 + 0.4 * lim(s.vel / 4), 1 - exp(-dt * 2)); k.x = mez(k.x, s.x * 0.55, 1 - exp(-dt * 3));
  s.camara = { x: mez(k.x, s.focoX, g) + b * sin(t * 47), y: mez(k.y + s.y * 0.15, s.focoY, g) + b * sin(t * 39), z: mez(s.z - k.d, s.focoZ, g), p: mez(k.p, s.focoP, g) };
}
/** La cámara de las escenas: encuadra `ancho` × `alto` metros (a cada lado del centro) en el plano `z`, o se pone a `d` metros. */
function mueveMarco(dt) {
  const m = s.marco; if (!m) return; const q = { d: m.d ?? max((m.ancho ?? 3.5) * fx, (m.alto ?? 2.78) * fy), y: m.y ?? 2.6, x: m.x ?? 0, p: m.p ?? 0, z: m.z ?? s.z }, k = 1 - exp(-dt * (m.v ?? 2.2));
  if (!s.mv || s.foco < 0.03) s.mv = { ...q }; for (const c in q) s.mv[c] = mez(s.mv[c], q[c], k); const { d, y, x, p, z } = s.mv; s.focoA = 1; s.focoZ = z - d; s.focoY = y; s.focoP = p; s.focoX = C(z) - C(z - d) - dC(z - d) * d + x;
}
function avanza(dt) {
  s.A += dt; const { A } = s, f = s.cine; for (const w of s.tw) { w.t += dt; const k = lim(w.t / w.dura), e = w.lineal ? k : k * k * (3 - 2 * k); for (const q in w.d) w.o[q] = mez(w.de[q], w.d[q], e); if (k >= 1) w.r(); } s.tw = s.tw.filter((w) => w.t < w.dura); if (s.vacio) return; if (!f) mueveEstrellas(dt); if (s.alAvanzar?.(dt)) return;
  if (f) { mueveCine(f, dt); recuerda(dt, s.fase === 'juego'); return; }
  const quiere = s.sola || (s.fase === 'paseo' && (dedo || s.guia) && A - s.giro > 0.8);
  s.vel = mez(s.vel, quiere ? (s.rapidez ?? 4) * lim((s.tope - s.z) / 1.6, 0.12) : 0, 1 - exp(-dt * (quiere ? 5 : 9))); if (A - s.giro < 0.75) s.vel = max(s.vel, 2.2);
  const antes = s.paso; s.z = min(max(s.tope, s.z), s.z + s.vel * dt); s.paso += dt * s.vel * (s.rapidez < 2 ? 4 : 2.55); if (s.y <= 0.02 && s.vel > 0.6 && !s.rueda && floor(antes / PI) !== floor(s.paso / PI)) { (s.suelo === 'arena' ? () => suena('paso-hierba', 0.7) : son.paso)(); }
  if (s.fase === 'paseo') s.meta = lim(s.quiso, -s.ancho, s.ancho); haciaLado(dt, s.fase === 'paseo' ? 5 * lim(s.vel / 2) : 4);
  if (s.y > 0 || s.vy > 0) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); } }
  if (s.vel > 0.1 || s.fase !== 'paseo' || A - s.ultimo > 14) s.ultimo = A; mueveLuz(dt); s.pasa?.(dt); let pista = false;
  for (const o of s.cosas) {
    const d = o.z - s.z; if (d < -4 || d > 28) continue;
    if (o.t === 'estrella' && !o.ya && abs(d) < 0.5 && abs(o.x - s.x) < 0.75 && abs(o.y - s.y - 0.55) < 0.75) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 9); }
    if (o.t === 'valla' && !o.ya) { if (d > 0 && d < 6.5) { pista = true; if (!s.avisada && d < 5.5) { s.avisada = true; di('salta'); } } if (d < 0.35 && d > -0.6) { o.ya = 1; if (s.y < 0.3) { s.giro = A; son.tropiezo(); chispas(s.x, 0.7, s.z, 12); } } }
  }
  recuerda(dt, (s.fase === 'paseo' && s.vel < 0.1) || s.fase === 'toca'); $('salta').classList.toggle('late', pista && s.y === 0); $('salta').hidden = s.fase !== 'paseo' || !!s.sinSalto;
  vuelaChispas(dt); mueveCamara(dt);
}
PINTA.valla = (o) => { pinta('sombra', 0, 0, o.z - 0.05, 0.8, { w: 5, py: 0.5, plano: true }); pinta(o.id, 0, -0.06, o.z, o.h ?? 1, { w: o.w ?? 4.6 }); };

// --- Láminas: lo común a las pruebas y a las escenas en un dibujo entero (1000 × 667; `f.pinta(f, e)` dibuja lo de encima)
const enLamina = (e) => [(e.clientX - W / 2) / enc[4] + enc[0], (e.clientY - HH / 2) / enc[4] + enc[1]];
/** Media anchura de lámina que se ve: en vertical solo cabe el centro, y ahí tiene que ir todo lo que importa. */
const medio = () => min(500, W / 2 / enc[4]);
const lamina = (fondo, pinta, o = {}) => ({ x: 500, y: 333, z: 1, pasa: [], humo: [], al: 1, luz: 1, base: [1, 1, 1], focos: [], fondo, pinta, cuarto: pintaLamina, ...o });
/** Lo que sobra a los lados cuando la pantalla es más ancha que la lámina: la misma pared (o el mismo cielo) que sigue, cada vez más desenfocada y más en sombra. Ni franjas negras ni una copia que se reconozca. */
const COSTADO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d;uniform vec4 enc;uniform vec2 lado;void main(){d=q.x*lado.y;float x=lado.x>0.?1000.+d:-d;uv=vec2(lado.x>0.?1.-d/1000.:d/1000.,1.-q.y);gl_Position=vec4((x-enc.x)*enc.z,(enc.y-667.+q.y*667.)*enc.w,0.,1.);}`,
  `precision highp float;varying vec2 uv;varying float d;uniform sampler2D t;uniform float al;${LUZ}void main(){float b=smoothstep(0.,34.,d);vec3 c=vec3(0.);for(int i=-2;i<3;i++)for(int j=-1;j<2;j++)c+=texture2D(t,uv+vec2(float(i)*.026,float(j)*.05)*b,b*6.).rgb;c/=15.;gl_FragColor=vec4(c*luz(0.)*mix(1.,.34,smoothstep(0.,190.,d)),1.)*al;}`);
function costados(n, al = 1) { const X = W / 2 / enc[4] - 500 + abs(enc[0] - 500) + 2; if (X <= 2) return; const u = COSTADO.u; gl.useProgram(COSTADO.p); usa(CUAD); ponLuces(COSTADO); gl.uniform4f(u('enc'), ...enc.slice(0, 4)); gl.uniform1f(u('al'), al); gl.bindTexture(gl.TEXTURE_2D, T[n].t); for (const l of [-1, 1]) { gl.uniform2f(u('lado'), l, X); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.useProgram(CINE.p); }
function pintaLamina(f, e) {
  noche = f.base.map((v) => v * f.luz); for (const [x, y, r, fu, c] of typeof f.focos === 'function' ? f.focos(f) : f.focos) { const [a, b] = aPx(x, y); alumbra(a, b, r * e, fu, c); }
  gl.useProgram(CINE.p); usa(CUAD); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4)); const mar = /^(hondo|mar-)/.test(f.fondo), una = (n, o = {}) => { if (mar) { fondoEntero(n, false, o); return; } trozo(n, 500, 667, 667, { w: 1000, ...o }); costados(n, o.al); }; una(f.fondo); if (f.fondo2 && f.otro > 0.01) una(f.fondo2, { al: f.otro }); f.pinta(f, e);
  for (const h of f.humo) { const q = h.t / h.vida; if (h.t < 0) continue; trozo(h.tex || 'chispa', h.x, h.y, h.tam * (h.crece ? 0.6 + h.crece * q : 1 - 0.4 * q), { py: 0.5, al: (h.al ?? 1) * (1 - q * q), tin: h.c, emis: h.emis ?? 1, rot: h.x + q * (h.gira ?? 3) }); }
}
const brillos = (f, x, y, m, c = [1, 0.86, 0.4], k = 1) => { for (let i = 0; i < m && f.humo.length < 160; i++) { const a = random() * 6.28, q = (20 + random() * 60) * k; f.humo.push({ x, y, vx: cos(a) * q, vy: sin(a) * q - 15, t: 0, vida: 0.6 + random() * 0.7, tam: (9 + random() * 13) * k, c }); } };
const resplandor = (x, y, h, c = [1, 0.85, 0.45], al = 0.4) => trozo('punto', x, y, h, { py: 0.5, emis: 1, al, tin: c });
const somb = (x, y, w, al = 0.45) => trozo('punto', x, y - 1, w * 0.18, { w, py: 0.5, tin: [0, 0.01, 0.03], al });
let puesto3 = null; for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) lienzo.addEventListener(t, (e) => { puesto3 = t === 'pointerdown' || (t === 'pointermove' && e.buttons) ? e : null; });
/** En lo que se juega sin levantar el dedo: si ya lo traía puesto de la escena de antes, vale como si lo acabara de poner. */
const yaPuesto = (f) => { if (puesto3 && f.baja) f.baja(...enLamina(puesto3), puesto3); };
for (const [t, n] of [['pointerdown', 'baja'], ['pointermove', 'mueve'], ['pointerup', 'sube'], ['pointercancel', 'sube']]) lienzo.addEventListener(t, (e) => { if (s.fase === 'juego' && s.cine?.[n]) { if (n === 'baja') quieta = 0; s.cine[n](...enLamina(e), e); } });

// --- La historia: actos seguidos. Cada uno prepara sus dibujos (los demás se sueltan, para no llenar la tarjeta gráfica)
if (window.M3D?.pulpo) DATOS.img.piel = M3D.pulpo.piel; // la piel del pulpo gigante, para el tentáculo-tobogán
const REPITE = new Set(['piel', 'arena', 'mar', 'tablas', 'lejos-dia', 'lejos-noche']), ELLA = /^ella-(brazo|pierna|pelo|cuerpo|suela|salta|alegre|sorpresa|piensa|vara|varita|atras)$/;
async function prepara(usa) {
  const hace = (n) => n === 'estrella' || ELLA.test(n) || (quien() ? ANIMALES[quien()].dibujos.test(n) : false) || (!PASO_P.test(n) && usa.test(n)); // los pasos de los piratas se cargan aparte (cargaPasos)
  for (const n of Object.keys(T)) if (DATOS.img[n] && !hace(n)) { gl.deleteTexture(T[n].t); delete T[n]; }
  await Promise.all(Object.entries(DATOS.img).filter(([n]) => !T[n] && hace(n)).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, REPITE.has(n)); })); programaVol(); calienta();
}
/** Empieza un acto con la pantalla tapada: lo suyo en `cambia` y sus dibujos en `usa`. */
/** Las partes con más cosas moviéndose deprisa (lo dijo la tablet: 11 % y 7 % de tirones) se pintan con menos nitidez: no se nota y cuesta un tercio menos. Al salir vuelve la de antes. */
/** Los siete tarros de la persecución, arriba: encendidos los que ya ha devuelto. `null` = fuera. */
const tarrosQue = (dados) => { const t = $('tarros'); t.hidden = !dados; if (dados) t.innerHTML = [2, 7, 6, 4, 5, 3, 1].map((n) => `<img alt="" class="${dados.includes(n) ? 'si' : ''}" src="${DATOS.img[`tarro${n}`]}">`).join(''); };
const LIGERA = { caza: 1.2, bodega: 1.3 }; let plena = 0;
function ajustaNitidez(acto) { const q = LIGERA[acto]; if (plena) { res = max(res, plena); plena = 0; } if (q && res > q) { plena = res; res = q; } medidas(); }
async function monta(v, usa, cambia = {}) {
  const { n } = s; bal = recto = 0; s = Object.assign(nuevo(), { n, vacio: true }); $('salta').hidden = $('destello').hidden = true; await prepara(usa); if (!sigue(v)) return false;
  s = Object.assign(nuevo(), { n, fase: 'saluda' }, cambia); ajustaNitidez(s.acto); s.camara = { x: 0, y: 2.25, z: s.z - 5.2, p: 0.11 }; s.tope = s.z; return true;
}
let tiene = 1; const tapa = async (como = '') => { $('velo').className = `va ${como}`; await espera(0.95); }, destapa = () => { document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false; $('velo').classList.remove('va'); joyasQue(tiene); };
async function llega(z, v) { s.tope = z; s.fase = 'paseo'; await hasta(() => s.z >= z - 0.15, v); s.guia = false; }
const FUERA = Symbol('fuera');
/** Lleva los valores `d` de `o` a su sitio en `t` segundos (hasta que cambie la escena). */
const lleva3 = (o, d, t, lineal) => new Promise((r) => { s.tw = s.tw.filter((w) => w.o !== o || !Object.keys(d).some((k) => k in w.d)); s.tw.push({ o, d, de: Object.fromEntries(Object.keys(d).map((k) => [k, o[k] ?? (/^(al|alto|anchoK|esp)$/.test(k) ? 1 : 0)])), t: 0, dura: QUIETO ? 0.01 : t, lineal, r }); });
/** Una escena de película: bandas negras y ⏭. Si la pasa, se deja a medias y sigue lo de después. */
async function escena(v, guion) {
  const de = s, f = {}; let fuera = false; const ok = () => { if (fuera || !sigue(v) || s !== de) throw FUERA; }; s.fase = 'cine'; document.body.classList.add('cine'); $('pasa').hidden = false; $('mandos').hidden = true;
  $('pasa').onclick = () => { fuera = true; hablando?.(); calla(); };
  Object.assign(f, { espera: async (t) => { const fin = s.A + t; await hasta(() => fuera || s !== de || s.A >= fin, v); ok(); }, di: async (n) => { await di(n); ok(); }, va: async (...a) => { await Promise.race([lleva3(...a), hasta(() => fuera || s !== de, v)]); ok(); }, cam: (d, t, l) => { lleva3(s.cine, d, t, l); } });
  try { await guion(f); } catch (e) { if (e !== FUERA) throw e; }
  if (!sigue(v) || s !== de) return; s.tw = []; document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false;
}
/** Empieza una escena o una prueba en una lámina, con la pantalla tapada; deja `s.cine` puesto. */
async function montaLamina(v, usa, f, cambia = {}) { if (!await monta(v, usa, { cine: f, ...cambia })) return false; encuadra(f); $('mandos').hidden = s.fase === 'cine'; $('velo').classList.remove('va'); joyasQue(tiene); return true; }
let nivelAhora = 'normal';
/** Juega desde el acto `desde` hasta el final (o solo `cuantos` actos, en las pruebas). */
async function empieza(desde = 0, miedo = false, nivel = nivelAhora, cuantos = 99) {
  abreAudio(); eco(); suave = miedo; const v = ++vivo; hablando?.(); empiezaMedida(); lentos = 0; s = nuevo(); s.vacio = true; llenaBolsa(PRUEBAS[desde]?.bolsa); const p = PRUEBAS[desde]; desde = p?.desde ?? desde; tiene = desde >= JOYA_EN ? 3 : 2; recto = bal = 0; cierraMarco(); tarrosQue(null); cinto(['varita', 'zapatos', 'cinta', ...(desde > 29 && desde < 32 ? ['polvera'] : [])]); $('portada').hidden = true; $('mandos').hidden = true; await tapa(); if (!sigue(v)) return;
  for (const acto of p?.acto ? [p.acto] : ACTOS.slice(desde, desde + cuantos)) { window.ACTO = acto.name; await acto(v, nivel); if (!sigue(v)) return; }
  tarrosQue(null); mision = null; s.fase = 'fin'; $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('portada').hidden = false; $('velo').className = '';
}
for (const b of document.querySelectorAll('[data-desde]')) b.addEventListener('click', () => empieza(+b.dataset.desde, !!b.dataset.suave));
for (const b of document.querySelectorAll('[data-nivel]')) b.addEventListener('click', () => { nivelAhora = b.dataset.nivel; for (const o of document.querySelectorAll('[data-nivel]')) o.classList.toggle('puesto', o === b); });
(async () => {
  await null; // primero se lee todo lo que va detrás
  await Promise.all([...Object.entries({ ...PIEZAS, ...DIBUJOS }).map(([n, [w, h, d]]) => deSvg(n, w, h, d)), prepara(/^$/)]);
  s.vacio = true; medidas(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
})().catch((e) => { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; });
window.paseo = { get ac() { return ac; }, get s() { return s; }, prisa: (n) => { PRISA = n; }, empieza, di, pantalla, salta, cuadro, avanza, gl, toca: () => tocables, enc: () => enc, aPx: (x, y) => aPx(x, y), get mision() { return mision; }, get bolsa() { return bolsa; }, destello: () => destello(), memoria: () => Object.values(T).reduce((a, t) => a + t.w * t.h * 4 * 4 / 3, 0) / 1048576 };
