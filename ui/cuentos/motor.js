// Motor de los cuentos animados: laminas de 2000 x 1333 con personajes recortados que se doblan (WebGL), camara, luz,
// particulas, voz frase a frase (la boca sigue su volumen) y sonidos hechos al momento. Una escena es
// { imgs, prepara(e), dibuja(e), guion: async (e) => … }; el guion se escribe seguido, con esperas.
export const lim = (v) => Math.max(0, Math.min(1, v));
export const su = (a, b, t) => { t = lim((t - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mez = (a, b, k) => a + (b - a) * k;
const S = Math.sin, NJ = 8, NL = 4, W = 2000, H = 1333;

const V_MALLA = `attribute vec2 q;uniform vec4 caja,cam,g;uniform vec3 gp;uniform vec4 a[${NJ}],b[${NJ}];uniform float z[${NJ}];varying vec2 uv;
void main(){uv=q;vec2 p=mix(caja.xy,caja.zw,q),o=p;
for(int i=0;i<${NJ};i++){if(a[i].z<1.)continue;float d=distance(o,a[i].xy)/a[i].z;float w=exp(-d*d);float s=sin(a[i].w),k=cos(a[i].w);vec2 r=o-b[i].xy;p+=w*(z[i]*vec2(k*r.x-s*r.y,s*r.x+k*r.y)-r+b[i].zw);}
p-=gp.xy;p*=vec2(g.w,g.w*gp.z);float s=sin(g.z),k=cos(g.z);p=vec2(k*p.x-s*p.y,s*p.x+k*p.y)+gp.xy+g.xy;
gl_Position=vec4((p-cam.xy)/cam.zw*vec2(2.,-2.),0.,1.);}`;
const F_MALLA = 'precision mediump float;varying vec2 uv;uniform sampler2D t;uniform float al,bri;void main(){vec4 c=texture2D(t,uv);gl_FragColor=vec4(c.rgb*(1.+bri),c.a)*al;}';
const V_VELO = 'attribute vec2 q;uniform vec4 cam;varying vec2 p;void main(){vec2 s=q*2.-1.;p=cam.xy+s*vec2(.5,-.5)*cam.zw;gl_Position=vec4(s,0.,1.);}';
const F_VELO = `precision highp float;varying vec2 p;uniform float T,osc,fin,niebla;uniform vec4 ojos,rayo,rayoc,luz[${NL}];uniform vec3 luzc[${NL}];
float h(vec2 v){return fract(sin(dot(v,vec2(12.99,78.23)))*4375.5);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 c=vec3(0);float a=0.;
if(niebla>0.){float nb=n(p/vec2(420.,120.)+vec2(T*.09,0.))*.6+n(p/vec2(190.,70.)-vec2(T*.12,0.))*.4;float f=smoothstep(.42,.85,nb)*smoothstep(520.,760.,p.y)*(1.-smoothstep(800.,1080.,p.y))*.42*niebla;c+=vec3(.62,.80,.84)*f;a+=f;}
if(rayoc.w>0.){vec2 r=p-rayo.xy;float an=atan(r.x,r.y);float m=(rayo.w-rayo.z)*.35;float ra=smoothstep(rayo.z,rayo.z+m,an)*(1.-smoothstep(rayo.w-m,rayo.w,an));ra*=(.3+.7*n(vec2(an*22.+T*.13,T*.17)))*(1.-smoothstep(500.,1150.,length(r)));c+=rayoc.rgb*ra*rayoc.w;}
vec2 v=(p-vec2(1000.,680.))/vec2(1150.,800.);float d=clamp(osc*(.45+.5*dot(v,v)),0.,1.);c=mix(c,vec3(.015,.04,.07),d);a=mix(a,1.,d);
for(int i=0;i<${NL};i++){if(luz[i].w<=0.)continue;vec2 e=p-luz[i].xy;c+=luzc[i]*exp(-dot(e,e)/(luz[i].z*luz[i].z))*luz[i].w;}
if(ojos.w>0.)for(int i=0;i<2;i++){vec2 e=(p-ojos.xy-vec2(float(i)*2.-1.,.1*float(i))*1.75*ojos.z)/ojos.z;float o=1.-smoothstep(.8,1.,length(e*vec2(1.,1.9))),pu=1.-smoothstep(.16,.29,abs(e.x));c+=ojos.w*(vec3(1.,.82,.12)*o*(1.-pu*.95)+vec3(1.,.7,.1)*exp(-dot(e,e)/4.2)*.4);}
c=mix(c,vec3(.03,.05,.07),fin);a=mix(a,1.,fin);gl_FragColor=vec4(c,a);}`;
const V_PUNTO = 'attribute vec4 q,c;uniform vec4 cam;uniform float esc;varying vec4 co;varying float k;void main(){co=c;k=q.w;gl_Position=vec4((q.xy-cam.xy)/cam.zw*vec2(2.,-2.),0.,1.);gl_PointSize=q.z*esc;}';
const F_PUNTO = `precision mediump float;varying vec4 co;varying float k;void main(){vec2 v=gl_PointCoord*2.-1.;float a;
if(k<.5)a=1.-smoothstep(0.,1.,length(v));
else if(k<1.5){vec2 w=abs(v);a=(1.-smoothstep(.0,.16,w.x*w.y*4.))*(1.-smoothstep(.55,1.,length(v)));}
else{float s=sin(k),c=cos(k);v=vec2(c*v.x-s*v.y,s*v.x+c*v.y);v.y*=2.4;float b=1.-abs(v.x);a=1.-smoothstep(b*.8,b,abs(v.y));}
gl_FragColor=co*a;}`; // color ya multiplicado; con alfa 0 suma luz

/** Sonidos hechos al momento con ruido y tonos: ni archivos ni derechos. */
function crearSonidos(ac, salida) {
  const ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const nodo = (g) => { const n = ac.createGain(); n.gain.value = g; n.connect(salida); return n; };
  const tono = (f0, f1, dur, vol, { tipo = 'sine', en = 0 } = {}) => {
    const o = ac.createOscillator(), g = nodo(0), t = ac.currentTime + en; o.type = tipo; o.connect(g);
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  };
  const soplo = (f, q, dur, vol, en = 0) => {
    const o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = nodo(0), t = ac.currentTime + en; o.buffer = ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    o.connect(b).connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t, Math.random() * 2); o.stop(t + dur + 0.02);
  };
  const rafaga = (vol, dur) => { // una rafaga: sube, cambia de tono y se apaga del todo
    const o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = nodo(0), t = ac.currentTime, f = 230 + Math.random() * 120; o.buffer = ruido; o.loop = true; b.type = 'bandpass'; b.Q.value = 3;
    b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(f * 1.7, t + dur * 0.45); b.frequency.linearRampToValueAtTime(f * 0.8, t + dur);
    o.connect(b).connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.4); g.gain.linearRampToValueAtTime(0, t + dur); o.start(t, Math.random() * 2); o.stop(t + dur + 0.02);
  };
  const camas = {}, CAMA = { // cada uno suena una vez y dice cuantos segundos faltan para el siguiente
    viento: (v) => { const dur = 2 + Math.random() * 1.2; rafaga(v * 1.6, dur); return dur + 5 + Math.random() * 5; },
    arroyo: (v) => { const f = 420 + Math.random() * 520; tono(f, f * 1.5, 0.07, v * 0.9); if (Math.random() < 0.4) tono(f * 1.3, f * 1.8, 0.06, v * 0.6, { en: 0.09 }); return 0.35 + Math.random() * 1.1; },
    fuego: (v) => { soplo(1500 + Math.random() * 2500, 3, 0.03, v * 1.6); return 0.25 + Math.random() * 1.3; },
  };
  return {
    tono, soplo,
    pio: (alto = 1) => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tono(2600 * alto + Math.random() * 500, 3500 * alto + Math.random() * 700, 0.09, 0.05, { en: i * 0.13 }); },
    plop: () => { tono(320, 130, 0.16, 0.35); soplo(1800, 0.7, 0.12, 0.12); },
    coge: () => tono(420, 640, 0.09, 0.14),
    brillo: () => [784, 988, 1175, 1568].forEach((f, i) => tono(f, f * 1.003, 0.4, 0.09, { tipo: 'triangle', en: i * 0.08 })),
    paso: () => { soplo(300, 1, 0.09, 0.22); soplo(2400, 0.7, 0.06, 0.05, 0.02); },
    aleteo: () => { for (let i = 0; i < 9; i++) soplo(900, 0.8, 0.07, 0.13, i * 0.075); },
    golpe: () => tono(62, 34, 1.4, 0.55),
    grunye: (vol = 1) => { tono(96, 44, 1.1, 0.16 * vol, { tipo: 'sawtooth' }); tono(71, 38, 1.2, 0.2 * vol, { tipo: 'sawtooth' }); for (let i = 0; i < 12; i++) soplo(230 + Math.random() * 120, 1.4, 0.09, 0.3 * vol, i * 0.08); },
    hojas: () => { for (let i = 0; i < 7; i++) soplo(2600 + Math.random() * 2200, 0.8, 0.1, 0.13, i * 0.07 + Math.random() * 0.04); },
    toc: () => { tono(190, 88, 0.13, 0.6); soplo(700, 1.1, 0.07, 0.4); },
    chirria: () => { for (let i = 0; i < 9; i++) tono(330 + i * 24 + Math.random() * 40, 300 + i * 24, 0.09, 0.05, { tipo: 'sawtooth', en: i * 0.09 }); },
    bocado: () => { tono(150, 40, 0.35, 0.7); soplo(900, 0.6, 0.12, 0.6, 0.02); soplo(400, 0.6, 0.2, 0.5, 0.2); tono(62, 30, 1.6, 0.6, { en: 0.05 }); },
    latido: () => { tono(58, 40, 0.16, 0.5); tono(52, 36, 0.2, 0.4, { en: 0.26 }); },
    campana: () => [1046, 2093, 2790, 4180].forEach((f, i) => tono(f, f * 0.998, 2.2 - i * 0.4, 0.2 / (i + 1))),
    ronca: () => { for (let i = 0; i < 14; i++) soplo(170 + i * 6, 2.2, 0.08, 0.34, i * 0.075); soplo(1300, 2, 0.9, 0.045, 1.4); },
    tijera: () => { soplo(5200, 2.5, 0.09, 0.3); tono(2400, 3300, 0.06, 0.05); soplo(3800, 2.5, 0.1, 0.3, 0.17); },
    clonc: () => { tono(230 + Math.random() * 60, 120, 0.12, 0.5); soplo(620, 3, 0.08, 0.4); tono(300, 170, 0.09, 0.3, { en: 0.09 }); },
    puntada: () => { soplo(3000, 1.5, 0.08, 0.1); tono(700, 950, 0.07, 0.07); },
    chasca: () => soplo(1500 + Math.random() * 2500, 3, 0.03, 0.1),
    maulla: (alto = 1) => { tono(560 * alto, 980 * alto, 0.16, 0.16, { tipo: 'triangle' }); tono(980 * alto, 470 * alto, 0.42, 0.18, { tipo: 'triangle', en: 0.15 }); tono(1960 * alto, 940 * alto, 0.36, 0.04, { en: 0.16 }); },
    ronronea: () => { for (let i = 0; i < 26; i++) { tono(82 + (i % 2) * 14, 58, 0.05, 0.2, { tipo: 'triangle', en: i * 0.055 }); soplo(240, 1.5, 0.045, 0.12, i * 0.055); } },
    relincha: () => { for (let i = 0; i < 15; i++) { const f = 1500 - i * 62 + (i % 2) * 190; tono(f, f * 0.9, 0.06, 0.07 * (1 - i / 22), { tipo: 'sawtooth', en: i * 0.052 }); } soplo(700, 1.2, 0.3, 0.16, 0.85); },
    chof: () => { soplo(520, 0.6, 0.5, 0.8); soplo(1700, 0.6, 0.45, 0.35, 0.04); tono(300, 80, 0.26, 0.35); for (let i = 0; i < 5; i++) tono(620 + Math.random() * 500, 1200, 0.06, 0.08, { en: 0.4 + i * 0.09 }); },
    achis: () => { soplo(2400, 0.8, 0.3, 0.12); soplo(3400, 0.6, 0.28, 0.55, 0.36); tono(620, 230, 0.2, 0.2, { tipo: 'triangle', en: 0.36 }); },
    tiron: () => { soplo(420, 2, 0.24, 0.35); tono(130, 200, 0.24, 0.16, { tipo: 'triangle' }); },
    oink: (alto = 1) => { tono(190 * alto, 340 * alto, 0.09, 0.09, { tipo: 'sawtooth' }); soplo(620 * alto, 2.4, 0.09, 0.26); tono(250 * alto, 150 * alto, 0.17, 0.1, { tipo: 'sawtooth', en: 0.15 }); soplo(520 * alto, 2.4, 0.16, 0.3, 0.15); },
    rie: (alto = 1) => { for (let i = 0; i < 5; i++) tono((620 - i * 34) * alto, (470 - i * 26) * alto, 0.09, 0.13, { tipo: 'triangle', en: i * 0.12 }); },
    ulula: () => { tono(392, 370, 0.22, 0.2); tono(392, 330, 0.5, 0.2, { en: 0.34 }); },
    croa: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) tono(210 - i * 8, 150, 0.03, 0.11, { tipo: 'sawtooth', en: k * 0.32 + i * 0.03 }); },
    cuco: () => { for (let k = 0; k < 2; k++) { tono(784, 780, 0.2, 0.16, { tipo: 'triangle', en: k * 0.75 }); tono(622, 618, 0.3, 0.16, { tipo: 'triangle', en: k * 0.75 + 0.27 }); } },
    brinca: () => tono(300, 660, 0.13, 0.13),
    ruge: () => { tono(150, 96, 0.3, 0.12, { tipo: 'sawtooth' }); tono(112, 52, 1, 0.14, { tipo: 'sawtooth', en: 0.2 }); for (let i = 0; i < 10; i++) soplo(320 - i * 14, 1.2, 0.1, 0.22, 0.1 + i * 0.09); },
    barrita: () => { for (let i = 0; i < 9; i++) tono(430 + i * 34 + (i % 2) * 46, 470 + i * 34, 0.07, 0.07, { tipo: 'sawtooth', en: i * 0.05 }); tono(760, 520, 0.55, 0.08, { tipo: 'sawtooth', en: 0.45 }); tono(1140, 780, 0.5, 0.05, { tipo: 'triangle', en: 0.45 }); },
    chilla: () => { for (let i = 0; i < 3; i++) tono(2300 + Math.random() * 300, 3000, 0.07, 0.07, { tipo: 'triangle', en: i * 0.12 }); },
    cohete: () => { tono(500, 1500, 0.55, 0.05, { tipo: 'triangle' }); soplo(1700, 1, 0.5, 0.06); },
    estalla: () => { tono(150, 50, 0.4, 0.28); for (let i = 0; i < 9; i++) soplo(1800 + Math.random() * 2600, 2, 0.04, 0.13, 0.1 + i * 0.06 + Math.random() * 0.04); },
    crepita: () => { for (let i = 0; i < 9; i++) soplo(1500 + Math.random() * 2600, 3, 0.03, 0.24, i * 0.06 + Math.random() * 0.05); soplo(500, 0.7, 0.5, 0.12); },
    // El ambiente son sonidos sueltos con silencio entre ellos: un ruido seguido se oye como un «shhh» en los altavoces pequenos
    cama: (n, vol) => { if (camas[n]) camas[n].vol = vol; else camas[n] = { vol, en: 0.4 }; },
    ambiente: (dt) => Object.entries(camas).forEach(([n, c]) => { c.en -= dt; if (c.en > 0 || c.vol < 0.001) return; c.en = CAMA[n](c.vol); }),
    callan: () => Object.keys(camas).forEach((n) => delete camas[n]),
  };
}

async function bajar(u) { const r = await fetch(u); if (!r.ok) throw new Error(`No llega ${u}`); return r.arrayBuffer(); }

/** `url(nombre)` da la direccion de una imagen o de una frase (`voz-<n>`); `cajas`, donde va cada recorte; `frases`, { n: { q, t, p } }. */
export function crearMotor({ raiz, url, cajas, frases, voz = async (n) => ({ datos: await bajar(url(`voz-${n}`)) }), tonos = {}, leer = false, calma = false, volumen = 1, efectos = true, alPalabra = () => {} }) {
  // `leer`: sin voz; cada frase espera a que se toque ▶ y las palabras se pueden tocar. `calma`: sin temblores ni partículas.
  const nuevo = (e, c) => { const n = document.createElement(e); n.className = c; return n; };
  const lamina = nuevo('div', 'lamina-cuento'), c = nuevo('canvas', ''), mano = nuevo('div', 'mano-cuento'), texto = nuevo('div', 'texto-cuento no');
  lamina.append(c, mano); raiz.replaceChildren(lamina, texto);
  let sigue = false; const sig = nuevo('button', 'sigue-cuento no'); sig.type = 'button'; sig.textContent = '▶'; sig.setAttribute('aria-label', 'Siguiente frase'); sig.onclick = () => { sigue = true; }; if (leer) { raiz.append(sig); texto.classList.add('se-toca'); }
  const gl = c.getContext('webgl', { alpha: false, antialias: true });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f, at) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
  const P = prog(V_MALLA, F_MALLA, ['q']), F = prog(V_VELO, F_VELO, ['q']), G = prog(V_PUNTO, F_PUNTO, ['q', 'c']);
  const N = 36, vs = [], ix = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) vs.push(x / N, y / N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * (N + 1) + x; ix.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1); }
  const buf = (t, d, m = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, m); return b; };
  const VB = buf(gl.ARRAY_BUFFER, new Float32Array(vs)), IB = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix));
  const MAX = 160, pun = new Float32Array(MAX * 8), PB = buf(gl.ARRAY_BUFFER, pun, gl.DYNAMIC_DRAW);
  const TX = {}, voces = {};
  const textura = (n, i) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const t = (TX[n] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  { const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, '#000a'); g.addColorStop(0.55, '#0006'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); textura('sombra', s); x.fillStyle = '#07090c'; x.fillRect(0, 0, 64, 64); textura('negro', s); x.clearRect(0, 0, 64, 64); x.font = '900 60px sans-serif'; x.textAlign = 'center'; x.lineWidth = 9; x.strokeStyle = '#22304a'; x.fillStyle = '#fff'; x.strokeText('Z', 32, 54); x.fillText('Z', 32, 54); textura('zeta', s); }
  const bajando = {};
  const foto = (n) => (bajando[n] ??= (async () => { const i = new Image(); i.src = url(n); await i.decode(); return i; })().finally(() => { delete bajando[n]; }));
  const cargaImagen = async (n) => {
    if (TX[n]) return;
    const { de, caja } = cajas[n] || {};
    if (!de) return textura(n, await foto(n));
    // Un fondo que es otro (`de`) con un trozo distinto: se descarga solo el trozo.
    const [base, trozo] = await Promise.all([foto(de), foto(n)]), c = document.createElement('canvas'), t = c.getContext('2d');
    c.width = W; c.height = H; t.drawImage(base, 0, 0, W, H); t.drawImage(trozo, caja[0], caja[1]); textura(n, c);
    c.width = 0; // suelta su memoria ya
  };

  const ac = new AudioContext(), maestro = ac.createGain(); maestro.connect(ac.destination); maestro.gain.value = volumen;
  const ruidos = ac.createGain(); ruidos.connect(maestro); ruidos.gain.value = efectos ? 1 : 0;
  const son = crearSonidos(ac, ruidos);
  const cargaVoz = (n) => (voces[n] ??= (async () => {
    const v = await voz(n); if (!v) return null;
    const b = await ac.decodeAudioData(v.datos), d = b.getChannelData(0), k = Math.round(b.sampleRate / 25), env = [];
    for (let i = 0; i < d.length; i += k) { let s = 0; const f = Math.min(i + k, d.length); for (let j = i; j < f; j++) s += d[j] * d[j]; env.push(Math.sqrt(s / (f - i))); }
    let ini = 0, fin = env.length, gana = 1, vel = 1;
    if (v.propia) { // grabada en casa: se quitan los silencios de los lados, se iguala el volumen y se le cambia un poco el tono a cada personaje
      const alto = Math.max(...env, 0.001), hay = (x) => x > alto * 0.06, a = env.findIndex(hay), z = env.findLastIndex(hay); ini = Math.max(0, a - 3); fin = Math.min(env.length, z + 6); gana = Math.min(8, 0.33 / alto); vel = 2 ** ((tonos[frases[n].q] || 0) / 12);
    }
    return { b, env: env.slice(ini, fin).map((x) => Math.min(1, x * gana * 7)), ini: ini / 25, dur: Math.min(b.duration, fin / 25) - ini / 25, gana, vel };
  })().catch((e) => { delete voces[n]; throw e; }));

  let muerto = false, cam = [1000, 666, 2000, 1333], mira = [1000, 700, 1], desde = null, temblor = 0, esperas = [], marcas = {}, parts = [], escena = null, vivo = false, pausa = false, ult = 0, habla = null, suave = {}, palabras = [];
  const e = {
    A: 0, dt: 0, son, cajas, velo: {}, al: {}, sor: [], mano: null, sigue: null, est: {},
    marca: (n) => { marcas[n] = e.A; }, de: (n) => (n in marcas ? e.A - marcas[n] : -1), k: (n, a, b) => (n in marcas ? su(a, b, e.A - marcas[n]) : 0),
    hasta: (f) => new Promise((ok) => { esperas.push([f, ok]); }),
    espera: (s) => { const f = e.A + s; return e.hasta(() => e.A >= f); },
    arriba: (si) => texto.classList.toggle('arriba', si), // el letrero, arriba, cuando abajo hay algo que coger
    camara: (x, y, z, dur = 1.6) => { desde = { a: [...mira], b: [x, y, z], t: e.A, dur }; e.sigue = null; },
    tiembla: (f = 1) => { if (!calma) temblor = f; },
    boca: (q) => { let v = 0; if (habla?.q === q) { const k = (ac.currentTime - habla.t) * 25 * habla.vel, i = Math.floor(k); v = mez(habla.env[i] || 0, habla.env[i + 1] || 0, k - i); } return (suave[q] = mez(v, suave[q] || 0, 0.45)); },
    habla: (q) => habla?.q === q,
    async di(n) {
      const o = frases[n], v = leer ? null : await cargaVoz(n);
      if (!v) await callada(o);
      else {
        const s = ac.createBufferSource(), g = ac.createGain(), d = v.dur / v.vel; s.buffer = v.b; s.playbackRate.value = v.vel; g.gain.value = v.gana; s.connect(g).connect(maestro);
        escribe(o); let fin = false; s.onended = () => { fin = true; }; s.start(0, v.ini, v.dur); habla = { q: o.q, t: ac.currentTime, env: v.env, vel: v.vel, d };
        const tope = e.A + d + 2; await e.hasta(() => fin || e.A > tope); // si el sonido se para sin avisar, el cuento sigue
      }
      habla = null; await e.espera(o.p * 0.6); texto.classList.add('no'); await e.espera(o.p * 0.4);
    },
    chispas: (x, y, n = 14, { v = 260, color = [1, 0.85, 0.35], tam = 34, tipo = 1, vida = 0.9, g = 300, suma = tipo === 1 ? 1 : 0 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = v * (0.35 + Math.random() * 0.65); nace({ x, y, vx: S(a) * r, vy: Math.cos(a) * r - v * 0.3, g, vida: vida * (0.6 + Math.random() * 0.6), tam: tam * (0.6 + Math.random() * 0.7), color, tipo, suma }); } },
    nace: (p) => nace(p), pinta, veladura,
    mundo: (ev) => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * cam[2] + cam[0] - cam[2] / 2, (ev.clientY - r.top) / r.height * cam[3] + cam[1] - cam[3] / 2]; },
    pantalla: (x, y) => [(x - cam[0] + cam[2] / 2) / cam[2] * c.clientWidth, (y - cam[1] + cam[3] / 2) / cam[3] * c.clientHeight],
  };
  const nace = (p) => { if (!calma && parts.length < MAX - 2) parts.push({ t: 0, vx: 0, vy: 0, g: 0, suma: 1, ...p }); };

  function pinta(n, { caja = cajas[n], j = [], x = 0, y = 0, rot = 0, esc = 1, alto = 1, px = 0, py = 0, al = 1, bri = 0 } = {}) {
    if (al < 0.004 || !TX[n]) return; gl.useProgram(P.p); gl.uniform4fv(P.u('cam'), cam); gl.uniform4fv(P.u('caja'), caja); gl.uniform4f(P.u('g'), x, y, rot, esc); gl.uniform3f(P.u('gp'), px, py, alto);
    const a = new Float32Array(NJ * 4), b = new Float32Array(NJ * 4), z = new Float32Array(NJ).fill(1); j.forEach(([cx, cy, r, an = 0, qx = cx, qy = cy, tx = 0, ty = 0, ez = 1], i) => { z[i] = ez; a.set([cx, cy, r, an], i * 4); b.set([qx, qy, tx, ty], i * 4); });
    gl.uniform4fv(P.u('a'), a); gl.uniform4fv(P.u('b'), b); gl.uniform1fv(P.u('z'), z); gl.uniform1f(P.u('al'), al); gl.uniform1f(P.u('bri'), bri); gl.bindTexture(gl.TEXTURE_2D, TX[n]); malla();
  }
  function malla() { gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); }
  function veladura({ osc = 0, fin = 0, niebla = 0, rayo = [0, 0, 0, 1], rayoc = [0, 0, 0, 0], ojos = [0, 0, 1, 0], luces = [] } = {}) {
    gl.useProgram(F.p); gl.uniform4fv(F.u('cam'), cam); for (const [n, v] of Object.entries({ T: e.A, osc, fin, niebla })) gl.uniform1f(F.u(n), v); gl.uniform4fv(F.u('rayo'), rayo); gl.uniform4fv(F.u('rayoc'), rayoc); gl.uniform4fv(F.u('ojos'), ojos);
    const l = new Float32Array(NL * 4), k = new Float32Array(NL * 3); luces.forEach(([x, y, r, i, co], q) => { l.set([x, y, r, i], q * 4); k.set(co, q * 3); }); gl.uniform4fv(F.u('luz'), l); gl.uniform3fv(F.u('luzc'), k); malla();
  }
  function puntos(esc) {
    parts = parts.filter((p) => (p.t += e.dt) < p.vida); if (!parts.length) return;
    parts.forEach((p, i) => { p.vy += p.g * e.dt; p.x += (p.vx + (p.onda ? S(e.A * 1.3 + p.onda) * 26 : 0)) * e.dt; p.y += p.vy * e.dt; const k = p.t / p.vida, a = Math.min(1, k * 6, (1 - k) * 2.5) * (p.fuerza ?? 1), co = p.color; pun.set([p.x, p.y, p.tam * (p.crece ? 1 + k * p.crece : 1), p.tipo > 1 ? 2 + (e.A * 1.4 + p.x * 0.01) % 6.28 : p.tipo, co[0] * a, co[1] * a, co[2] * a, p.suma ? 0 : a], i * 8); });
    gl.useProgram(G.p); gl.uniform4fv(G.u('cam'), cam); gl.uniform1f(G.u('esc'), esc); gl.bindBuffer(gl.ARRAY_BUFFER, PB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pun.subarray(0, parts.length * 8));
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.POINTS, 0, parts.length); gl.disableVertexAttribArray(1);
  }
  function encuadra(w, h) {
    if (e.sigue) { const o = e.sigue(), k = 1 - Math.exp(-e.dt * 2.6); mira = mira.map((v, i) => mez(v, o[i], k)); } else if (desde) { const k = su(0, desde.dur, e.A - desde.t); mira = desde.a.map((v, i) => mez(v, desde.b[i], k)); }
    let [x, y, z] = mira; temblor *= Math.exp(-e.dt * 4); x += S(e.A * 47) * 9 * temblor + S(e.A * 0.31) * 7; y += S(e.A * 53) * 7 * temblor + S(e.A * 0.23) * 5; z *= 1.012;
    const r = w / h; let a, b; if (r > 1.5) { a = W / z; b = a / r; } else { b = H / z; a = b * r; }
    return [Math.max(a / 2, Math.min(W - a / 2, x)), Math.max(b / 2, Math.min(H - b / 2, y + (r > 1.55 ? b * 0.05 : 0))), a, b];
  }
  let prisa = 1, nitidez = 1, lento = 0.016; // si la tablet no llega a unos 30 dibujos por segundo, se pinta con menos puntos
  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro); const d = (ahora - ult) / 1000; ult = ahora; if (pausa) return; lento = mez(lento, Math.min(d, 0.2), 0.03); if (lento > 0.034 && nitidez > 0.5) { nitidez *= 0.8; lento = 0.016; } son.ambiente(Math.min(d, 0.1));
    e.dt = Math.min(0.1, Math.max(0, d)) * prisa; e.A += e.dt; const listas = esperas.filter(([f]) => f()); esperas = esperas.filter((x) => !listas.includes(x)); listas.forEach(([, ok]) => ok());
    const w = c.clientWidth, h = c.clientHeight, m = Math.min(2, devicePixelRatio || 1) * nitidez, Q = Math.round(w * m), R = Math.round(h * m); if (c.width !== Q || c.height !== R) { c.width = Q; c.height = R; }
    gl.viewport(0, 0, Q, R); cam = encuadra(w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enableVertexAttribArray(0);
    escena.dibuja(e); puntos(Q / cam[2]);
    const abre = 1 - su(0, 0.9, e.A), cierra = e.k('fin', 0, 0.9); veladura({ ...e.velo, fin: Math.max(abre, cierra, e.velo.fin || 0) });
    if (e.mano) { const [x, y, x2 = x, y2 = y] = e.mano, k = su(0.25, 0.8, (e.A * 0.55) % 1), q = e.pantalla(mez(x, x2, k), mez(y, y2, k)); mano.style.left = `${q[0]}px`; mano.style.top = `${q[1]}px`; } mano.classList.toggle('si', !!e.mano); mano.classList.toggle('quieta', e.mano?.length > 2);
    if (habla && palabras.length) { const k = (ac.currentTime - habla.t) / habla.d; let u = -1; palabras.forEach((p, i) => { if (k >= p[1]) u = i; }); palabras.forEach((p, i) => p[0].classList.toggle('ya', i === u)); }
  }
  /** Una frase sin voz: al leer espera a ▶ (menos las que van solas mientras juega); si la voz está apagada, un rato según lo larga que es. */
  async function callada(o) {
    escribe(o); habla = { q: o.q, t: ac.currentTime, env: [], vel: 1, d: 1 }; palabras = [];
    if (!leer || o.sola) return e.espera(1 + o.t.length * 0.06);
    sigue = false; sig.classList.remove('no'); await e.hasta(() => sigue); sig.classList.add('no');
  }
  function escribe(o) {
    texto.dataset.q = o.q; texto.textContent = ''; let n = 0; const ps = o.t.split(' ');
    palabras = ps.map((p, k) => { const s = document.createElement('span'); s.textContent = p; if (leer) s.onclick = () => { s.classList.add('ya'); setTimeout(() => s.classList.remove('ya'), 900); alPalabra(p); }; texto.append(s, k < ps.length - 1 ? ' ' : ''); const a = n; n += p.length + 1 + (/[.,?!]$/.test(p) ? 4 : 0); return [s, a]; }); palabras.forEach((p) => { p[1] /= n; }); texto.classList.remove('no');
  }
  let dedo = null;
  lamina.addEventListener('pointerdown', (ev) => { if (dedo !== null) return; dedo = ev.pointerId; lamina.setPointerCapture?.(dedo); const p = e.mundo(ev); if (e.al.baja?.(...p) !== true) sorpresa(...p); });
  /** Lo que hace gracia al tocarlo sin cambiar el cuento: `e.sor` = [[x, y, radio, hacer]…]. */
  function sorpresa(x, y) { if (pausa || !vivo) return; const s = e.sor.filter(([a, b, r]) => Math.hypot(a - x, b - y) < r).sort((p, q) => p[2] - q[2])[0]; if (s && !(e.A - s.ult < 0.9)) { s.ult = e.A; s[3](); } }
  lamina.addEventListener('pointermove', (ev) => { if (ev.pointerId === dedo) { e.dedo = ev; e.al.mueve?.(...e.mundo(ev)); } });
  const suelta = (ev) => { if (ev.pointerId !== dedo) return; dedo = null; e.dedo = null; e.al.sube?.(...e.mundo(ev)); }; lamina.addEventListener('pointerup', suelta); lamina.addEventListener('pointercancel', suelta);
  return {
    e,
    prepara: (es, ns) => Promise.all([...es.imgs.map(cargaImagen), ...(leer ? [] : ns.map(cargaVoz))]),
    /** Cuenta una escena entera; se cumple cuando acaba. */
    async cuenta(es, ns) {
      await ac.resume(); await this.prepara(es, ns); if (muerto) return new Promise(() => {}); escena = es; e.arriba(false); e.A = 0; marcas = {}; esperas = []; parts = []; e.est = {}; e.al = {}; e.sor = []; e.mano = null; e.sigue = null; e.velo = {}; desde = null; temblor = 0; es.prepara?.(e); ult = performance.now();
      if (!vivo) { vivo = true; requestAnimationFrame(cuadro); }
      await es.guion(e); e.al = {}; e.mano = null; e.marca('fin'); son.callan(); await e.espera(1);
    },
    /** Suelta los dibujos y las voces de una escena que la siguiente no usa. */
    olvida: (es, ns = [], sigue = null) => { ns.forEach((n) => { delete voces[n]; }); es.imgs.filter((n) => !sigue?.imgs.includes(n)).forEach((n) => { if (TX[n]) { gl.deleteTexture(TX[n]); delete TX[n]; } }); },
    fijaCamara: (x, y, z) => { mira = [x, y, z]; desde = null; },
    prisa: (n) => { prisa = n; }, // solo para las pruebas: el cuento, n veces más rápido
    pausa: (si) => { pausa = si; if (si) ac.suspend(); else ac.resume(); },
    fin: () => { vivo = false; muerto = true; ac.close().catch(() => {}); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
