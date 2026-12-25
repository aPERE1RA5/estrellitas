// El tobogán del Palacio: se baja de verdad. Un canal de piedra en 3D dentro de un túnel, con curvas, bajadas y faroles; con el dedo se va a los lados (sube por las paredes del canal) y coge estrellas. No se puede caer. Va detrás de palacio-estrellas.js.
// Todo sale de una sección (el perfil del canal y el del túnel) que se repite a lo largo de un camino, `TX` y `TY`: lo mismo en el dibujo (GLSL) que aquí.
const TX = (z) => 4.2 * sin(z * 0.085) + 1.5 * sin(z * 0.19 + 1), dTX = (z) => 0.357 * cos(z * 0.085) + 0.285 * cos(z * 0.19 + 1), ddTX = (z) => -0.0303 * sin(z * 0.085) - 0.0542 * sin(z * 0.19 + 1);
const TY = (z) => -0.35 * z + 0.95 * sin(z * 0.13), dTY = (z) => -0.35 + 0.1235 * cos(z * 0.13);
const CANAL = 1.35, LARGO_TOB = 148, CADA_FAROL = 9, SUELO_TUNEL = -0.55, ANCHO_TUNEL = 2.95, ARRANQUE = 1.35; // radio del canal; metros que se bajan; un farol cada tantos metros, a un lado y a otro; y el túnel
const CAMINO = `uniform vec4 cam;uniform vec4 vis;uniform vec4 der;
vec4 mira(vec3 p){float d=p.z-cam.z;vec3 v=vec3(p.x+4.2*sin(p.z*.085)+1.5*sin(p.z*.19+1.)-der.x*d-cam.x,p.y-.35*p.z+.95*sin(p.z*.13)-der.y*d-cam.y,d);float s=sin(cam.w),c=cos(cam.w);v=vec3(v.x,v.y*c+v.z*s,v.z*c-v.y*s);v.xy=vec2(v.x*vis.z-v.y*vis.w,v.x*vis.w+v.y*vis.z);return vec4(v.x*vis.x,v.y*vis.y,v.z*.01-.1,v.z);}`;
// La sección: [x, y, hacia dónde mira (x, y), medida a lo largo de la piel, qué es (0 canal, 1 borde, 2 túnel, 3 suelo)]
const SECCION = (() => {
  const l = []; let n = null; const pon = (x, y, a, b, q, nuevo) => { const u = nuevo || !n ? 0 : n[4] + hypot(x - n[0], y - n[1]); n = [x, y, a, b, u, q]; l.push(n); }, corta = () => l.push(null), T = 1.42;
  for (let i = 0; i <= 14; i++) { const a = (i / 14 * 2 - 1) * T; pon(CANAL * sin(a), CANAL * (1 - cos(a)), -sin(a), cos(a), 0, !i); l.at(-1)[4] = CANAL * a; } corta();
  for (const k of [-1, 1]) { const x = CANAL * sin(T), y = CANAL * (1 - cos(T)); pon(k * x, y, -k * 0.7, 0.7, 1, true); pon(k * (x + 0.05), y + 0.05, -k * 0.2, 1, 1); pon(k * (x + 0.27), y + 0.05, k * 0.2, 1, 1); pon(k * (x + 0.33), y - 0.02, k * 0.8, 0.6, 1); corta(); pon(k * (x + 0.33), y - 0.02, k, 0, 2, true); pon(k * (x + 0.33), SUELO_TUNEL, k, 0, 2); corta(); pon(k * (x + 0.33), SUELO_TUNEL, 0, 1, 3, true); pon(k * ANCHO_TUNEL, SUELO_TUNEL, 0, 1, 3); corta(); }
  pon(-ANCHO_TUNEL, SUELO_TUNEL, 1, 0, 2, true); for (let i = 0; i <= 14; i++) { const a = PI * i / 14; pon(-ANCHO_TUNEL * cos(a), ARRANQUE + 2.5 * sin(a), cos(a), -sin(a) * 0.9, 2); } pon(ANCHO_TUNEL, SUELO_TUNEL, -1, 0, 2); return l;
})();
const FILAS_TOB = 74, LEJOS_TOB = 58, aLoLargo = (i) => 0.12 + LEJOS_TOB * (i / FILAS_TOB) ** 1.75; let mallaTob = null, programas = null;
function hazTobogan() {
  if (programas) return; const t = []; SECCION.forEach((a, i) => { const b = SECCION[i + 1]; if (!a || !b) return; for (let j = 0; j < FILAS_TOB; j++) t.push(i, j, i + 1, j, i, j + 1, i, j + 1, i + 1, j, i + 1, j + 1); });
  mallaTob = buf(t); mallaTob.n = t.length / 2; const N = SECCION.length, S = new Float32Array(N * 4), X = new Float32Array(N * 2); SECCION.forEach((p, i) => { if (p) { S.set(p.slice(0, 4), i * 4); X.set(p.slice(4), i * 2); } });
  programas = {
    // la piedra: cada farol alumbra lo que tiene cerca (con su distancia de verdad), la Varita alumbra alrededor de ella y al fondo entra la luna
    piedra: prog(`precision highp float;attribute vec2 q;uniform vec4 S[${N}];uniform vec2 X[${N}];varying vec3 p,n;varying vec2 m;varying float d;${CAMINO}
void main(){int i=int(q.x+.5);vec4 a=S[i];float z=cam.z+.12+${LEJOS_TOB}.*pow(q.y/${FILAS_TOB}.,1.75);p=vec3(a.xy,z);n=vec3(a.zw,0.);m=X[i];gl_Position=mira(p);d=gl_Position.w;}`,
    `precision highp float;varying vec3 p,n;varying vec2 m;varying float d;uniform sampler2D t,c;uniform vec4 ella;uniform float A,fin,base;
void main(){float z=p.z;vec3 pi=texture2D(t,vec2(z*.27,m.x*.27+.02)).rgb,ca=texture2D(c,vec2(m.x*.42,z*.21)).rgb;float ec=step(m.y,.5),eb=step(.5,m.y)*step(m.y,1.5),es=step(2.5,m.y);
float jz=abs(fract(z/2.6)-.5)*2.6,w=.006+d*.0016,jn=smoothstep(w*2.2,w*.6,1.3-jz);vec3 l=mix(pi,ca*vec3(.93,1.,1.08),ec+eb);
float u=m.x/${(CANAL * 1.42).toFixed(3)};float pul=ec*(.5+.5*sin(m.x*19.+sin(z*.7)*1.4))*(.5+.5*sin(m.x*47.+z*.35));l*=mix(1.,1.3+.2*pul,ec);l*=1.-.8*jn*(ec+eb);l*=1.-.55*ec*smoothstep(.93,1.,abs(u));l*=mix(1.,1.18,eb);
l*=1.+.3*(ec+eb)*smoothstep(.12,.0,abs(1.3-jz-.09));l*=mix(1.,.6,es);
vec3 s=vec3(.15,.18,.27)*base;float k0=floor(z/${CADA_FAROL}.);for(int i=0;i<3;i++){float k=k0+float(i)-.5;k=floor(k+.01);float x=mod(k,2.)<.5?-1.:1.;vec3 f=vec3(x*2.35,2.05,k*${CADA_FAROL}.)-p;float r=length(f);float v=max(0.,dot(n,f/r))*.75+.25;s+=vec3(1.45,.93,.46)*v*(1./(1.+r*r*.36))*(1.+.05*sin(A*9.+k*2.));}
vec3 g=vec3(ella.x,ella.y+.75,ella.z+.35)-p;float r=length(g);s+=vec3(.58,.54,.48)*(max(0.,dot(n,g/r))*.7+.3)/(1.+r*r*.9);
vec3 lu=vec3(0.,1.6,fin+3.)-p;r=length(lu);s+=vec3(.42,.6,1.05)*smoothstep(30.,4.,r)*(.35+.65*max(0.,dot(n,lu/r)));
float br=ec*pow(max(0.,1.-abs(abs(u)-.42)*3.2),3.)*.16*(.6+.4*sin(z*1.7));l+=br*s;
float so=ec*exp(-(pow((m.x-ella.w)/.52,2.)+pow((z-ella.z-.05)/.42,2.)));l*=1.-.72*so;
gl_FragColor=vec4(min(l*s,vec3(1.))*exp(-max(0.,d-14.)*.052)+vec3(.012,.018,.04),1.);}`),
    dibujo: prog(`precision highp float;attribute vec2 q;varying vec2 uv;uniform vec3 pos;uniform vec4 dim;uniform vec4 giro;${CAMINO}void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c);gl_Position=mira(vec3(pos.xy+o,pos.z));gl_Position.z-=giro.y*.1/gl_Position.w;}`,
    `precision highp float;varying vec2 uv;uniform sampler2D t;uniform vec4 tin;void main(){vec4 c=texture2D(t,uv);gl_FragColor=vec4(c.rgb*tin.rgb,c.a)*tin.a;}`),
  };
  gl.useProgram(programas.piedra.p); gl.uniform4fv(programas.piedra.u('S'), S); gl.uniform2fv(programas.piedra.u('X'), X); gl.uniform1i(programas.piedra.u('t'), 0); gl.uniform1i(programas.piedra.u('c'), 1);
}
const ponCamara = (P, k) => { gl.useProgram(P.p); gl.uniform4f(P.u('cam'), k.x + TX(k.z), k.y + TY(k.z), k.z, k.p); gl.uniform4f(P.u('vis'), fx * k.zoom, fy * k.zoom, cos(k.g), sin(k.g)); gl.uniform4f(P.u('der'), dTX(k.z), dTY(k.z), 0, 0); };
/** Un dibujo dentro del tobogán. `cerca`: cuánto se adelanta, para que la piedra no lo corte. */
function pinta3(n, x, y, z, h, { w = h * T[n].a, px = 0.5, py = 0.5, rot = 0, esp = 1, al = 1, tin = [1, 1, 1], cerca = 0 } = {}) { const d = z - s.tob.cam.z; al *= su(0.4, 1.4, d); if (al < 0.01) return; const u = programas.dibujo.u, q = exp(-max(0, d - 14) * 0.052); gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, cerca, 0, esp); gl.uniform4f(u('tin'), tin[0] * q, tin[1] * q, tin[2] * q, al); gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
/** Un punto del canal: a qué ángulo está de la pared y cuánto se separa de ella. */
const enCanal = (a, r = 0) => [(CANAL - r) * sin(a), CANAL - (CANAL - r) * cos(a)];
function pintaTobogan() {
  const b = s.tob, k = b.cam, { A } = s; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); usa(mallaTob); const P = programas.piedra; ponCamara(P, k); const [ex, ey] = enCanal(b.a);
  gl.uniform4f(P.u('ella'), ex, ey, b.z, CANAL * b.a); gl.uniform1f(P.u('A'), A); gl.uniform1f(P.u('fin'), LARGO_TOB); gl.uniform1f(P.u('base'), suave ? 1.6 : 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T['t-canal'].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T['t-piedra'].t); gl.drawArrays(gl.TRIANGLES, 0, mallaTob.n);
  gl.depthMask(false); usa(CUAD); ponCamara(programas.dibujo, k); const l = b.cosas.filter((o) => !o.ya && o.z > k.z + 0.4 && o.z < k.z + 56); l.push({ t: 'ella', z: b.z }); l.sort((p, q) => q.z - p.z);
  for (const o of l) DE_TOBOGAN[o.t](o, b, A); for (const p of s.parts) { const q = p.t / p.vida; pinta3(p.tex, p.x, p.y, p.z, p.tam * (1 - 0.5 * q), { al: 1 - q * q, tin: p.c, rot: p.rot, cerca: 1 }); }
}
const DE_TOBOGAN = {
  farol: (o, b, A) => { const v = 1 + 0.05 * sin(A * 9 + o.z), x = o.l * (ANCHO_TUNEL - 0.02); pinta3('punto', x - o.l * 0.42, 2.02, o.z, 3 * v, { al: 0.3, tin: [1, 0.72, 0.34], cerca: 0.6 }); pinta3('t-farol', x, 2.62, o.z, 1.15, { px: o.l < 0 ? 0 : 1, py: 1, esp: -o.l, tin: [1.1, 1.05, 1], cerca: 0.5 }); pinta3('punto', x - o.l * 0.42, 2.0, o.z - 0.02, 0.55 * v, { al: 0.35, tin: [1, 0.85, 0.5], cerca: 0.6 }); },
  raiz: (o) => pinta3('t-raiz', o.x, o.y, o.z, o.h, { py: 1, px: 0.8, esp: o.e, tin: [0.6, 0.58, 0.62], cerca: 0.3, rot: 0.02 * sin(s.A * 0.8 + o.z) }),
  tela: (o) => pinta3('telarana', o.x, o.y, o.z, 2.1, { tin: [0.55, 0.6, 0.72], al: 0.75, cerca: 0.4, rot: o.r }),
  // la boca del túnel: la noche y la luna, y dentro nada más
  boca: (o) => { pinta3('bosque', 0.2, 0.4, o.z, 13, { px: 0.63, py: 0.62, tin: [1.5, 1.5, 1.5].map((n) => n * su(60, 25, o.z - s.tob.cam.z)) }); },
  estrella: (o, b, A) => { if (o.z < b.z - 0.7) return; const [x, y] = enCanal(o.a, 0.42); pinta3('punto', x, y, o.z, 0.75, { al: 0.22, tin: [1, 0.85, 0.4], cerca: 1 }); pinta3('estrella', x, y + 0.04 * sin(A * 3 + o.z), o.z, 0.46, { w: 0.46 * T.estrella.a * (0.72 + 0.28 * cos(A * 2.6 + o.z)), rot: -o.a * 0.5, cerca: 1 }); },
  ella: (o, b, A) => { const [x, y] = enCanal(b.a), n = E && T['ella-tobogan'] ? 'ella-tobogan' : 'cuerpo'; pinta3(n, x, y - 0.06, b.z, n === 'cuerpo' ? 1.05 : 1.12, { py: 0, rot: -b.a * 0.72 + (b.a - b.meta) * 0.16 + 0.025 * sin(A * 7), tin: [0.9, 0.88, 0.95], cerca: 1 }); },
};
/** 🎮 La bajada: unos 18 segundos. */
async function bajaTobogan(v) {
  if (!await monta(v, /^(t-|bosque|ella-tobogan)/, { acto: 'tobogan', fase: 'baja' })) return; hazTobogan(); s.sinElla = true;
  // las estrellas van por donde es más bonito bajar: al coger la curva, por fuera, subiendo por la pared
  const cosas = [], L = LARGO_TOB; let n = 0; for (let z = 12; z < L - 10; z += 3.1) { if (n++ % 9 > 6) continue; cosas.push({ t: 'estrella', z, a: lim(-ddTX(z) * 13 + 0.36 * sin(z * 0.33), -0.92, 0.92) }); }
  for (let k = 1; k * CADA_FAROL < L - 3; k++) { const l = k % 2 ? 1 : -1, z = k * CADA_FAROL; cosas.push({ t: 'farol', z, l }); if (k % 2) cosas.push({ t: 'raiz', x: -l * 1.7, y: 3.55, z: z + 3.2, h: 1.9 + 0.5 * sin(k * 3), e: l }); if (k % 3 === 1) cosas.push({ t: 'tela', x: l * 2.2, y: 3.0, z: z + 5, r: k }); } cosas.push({ t: 'boca', z: L + 3.4 });
  const b = s.tob = { z: 0, a: 0, meta: 0, v: 3, cosas, cam: { x: 0, y: 1.9, z: -3.5, p: 0.2, g: 0, zoom: 1 }, ruido: 0, fuera: 0 }; let pasa = false; $('salta').hidden = true; $('mandos').hidden = false; document.body.classList.remove('cine'); $('pasa').hidden = false; $('pasa').onclick = () => { pasa = true; hablando?.(); }; s.pintaTodo = pintaTobogan;
  s.alAvanzar = (dt) => {
    const { A } = s, d = L - b.z; b.v = mez(b.v, 7.6 - 13 * (dTY(b.z) + 0.35), 1 - exp(-dt * 1.3)); b.z = min(L + 1.5, b.z + b.v * dt); // en las bajadas, más deprisa
    // el dedo dice por dónde; en las curvas, además, se va un poco hacia fuera, como en un tobogán de verdad
    b.meta = lim((dedo ? (puntero.x - W / 2) / min(W * 0.5, HH * 0.62) : 0) * 1.05 - ddTX(b.z) * 4.5, -1.02, 1.02); b.va = (b.va || 0) + ((b.meta - b.a) * 26 - (b.va || 0) * 8.5) * dt; b.a = lim(b.a + b.va * dt, -1.15, 1.15);
    for (const o of b.cosas) if (o.t === 'estrella' && !o.ya && abs(o.z - b.z) < 0.55 && abs(o.a - b.a) < 0.36) { o.ya = 1; suma(1); son.estrella(s.n); const [x, y] = enCanal(o.a, 0.45); for (let i = 0; i < 7; i++) parte({ x, y, z: o.z + 0.3, vx: (random() - 0.5) * 2, vy: 1 + random(), vz: b.v * 0.75, g: 2.5, vida: 0.6, tam: 0.16 }); }
    if (abs(b.a) > 0.8 && random() < dt * 22) { const [x, y] = enCanal(b.a); parte({ x, y: y + 0.05, z: b.z, vx: -Math.sign(b.a) * random(), vy: 0.8, vz: b.v * 0.5, g: 3, vida: 0.4, tam: 0.12, tex: 'punto', c: [0.75, 0.68, 0.55] }); } // polvo al subir por la pared
    if (A > b.ruido) { b.ruido = A + 0.62 + random() * 0.3; soplo(380 + b.v * 55, 0.7, 0.42, 0.035 + b.v * 0.007); } const f = floor((b.z + 2) / CADA_FAROL); if (f !== b.f) { b.f = f; soplo(900, 1.2, 0.16, 0.06); } // el viento, y cada farol que pasa
    for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
    const [x] = enCanal(b.a), k = b.cam, q = 1 - exp(-dt * 5), alta = HH > W, kk = QUIETO ? 0 : lim((b.v - 6) / 5); k.z = b.z - (alta ? 4.1 : 3.5) - 0.35 * kk; k.x = mez(k.x, x * 0.42, q); k.y = mez(k.y, 1.95 + 0.01 * kk * sin(A * 31), q); k.p = alta ? 0.24 : 0.2; k.g = mez(k.g, QUIETO ? 0 : lim(ddTX(b.z + 2) * 1.5 - b.a * 0.05, -0.14, 0.14), 1 - exp(-dt * 2.5)); return true;
  };
  son.tobogan(); $('velo').className = ''; await hasta(() => pasa || b.z > L - 1.2, v); if (!sigue(v)) return; $('mandos').hidden = true; if (pasa) await tapa(); else { $('velo').className = 'va'; await espera(0.45); } return pasa;
}
