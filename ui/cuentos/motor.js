// Motor de los cuentos animados: laminas de 2000 x 1333 con personajes recortados que se doblan (WebGL), camara, luz,
// particulas, voz frase a frase (la boca sigue su volumen) y sonidos hechos al momento. Una escena es
// { imgs, prepara(e), dibuja(e), guion: async (e) => … }; el guion se escribe seguido, con esperas.
export const lim = (v) => Math.max(0, Math.min(1, v));
export const su = (a, b, t) => { t = lim((t - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mez = (a, b, k) => a + (b - a) * k;
const S = Math.sin, NJ = 8, NL = 4, NT = 4, W = 2000, H = 1333;

const V_MALLA = `attribute vec2 q;uniform vec4 caja,cam,g;uniform vec3 gp;uniform vec4 a[${NJ}],b[${NJ}];uniform float z[${NJ}];uniform vec4 tro;varying vec2 uv;
void main(){uv=mix(tro.xy,tro.zw,q);vec2 p=mix(caja.xy,caja.zw,q),o=p;
for(int i=0;i<${NJ};i++){if(a[i].z<1.)continue;float d=distance(o,a[i].xy)/a[i].z;float w=exp(-d*d);float s=sin(a[i].w),k=cos(a[i].w);vec2 r=o-b[i].xy;p+=w*(z[i]*vec2(k*r.x-s*r.y,s*r.x+k*r.y)-r+b[i].zw);}
p-=gp.xy;p*=vec2(g.w,g.w*gp.z);float s=sin(g.z),k=cos(g.z);p=vec2(k*p.x-s*p.y,s*p.x+k*p.y)+gp.xy+g.xy;
gl_Position=vec4((p-cam.xy)/cam.zw*vec2(2.,-2.),0.,1.);}`;
const F_MALLA = 'precision mediump float;varying vec2 uv;uniform sampler2D t;uniform float al,bri;void main(){vec4 c=texture2D(t,uv);gl_FragColor=vec4(c.rgb*(1.+bri),c.a)*al;}';
const V_VELO = 'attribute vec2 q;uniform vec4 cam;varying vec2 p;void main(){vec2 s=q*2.-1.;p=cam.xy+s*vec2(.5,-.5)*cam.zw;gl_Position=vec4(s,0.,1.);}';
const F_VELO = `precision highp float;varying vec2 p;uniform float T,osc,fin,niebla,cx;uniform vec4 foco,ojos,rayo,rayoc,luz[${NL}];uniform vec3 luzc[${NL}];uniform vec4 tras[${NT}];
float h(vec2 v){return fract(sin(dot(v,vec2(12.99,78.23)))*4375.5);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 c=vec3(0);float a=0.;
if(niebla>0.){float nb=n(p/vec2(420.,120.)+vec2(T*.09,0.))*.6+n(p/vec2(190.,70.)-vec2(T*.12,0.))*.4;float f=smoothstep(.42,.85,nb)*smoothstep(520.,760.,p.y)*(1.-smoothstep(800.,1080.,p.y))*.42*niebla;c+=vec3(.62,.80,.84)*f;a+=f;}
if(rayoc.w>0.){vec2 r=p-rayo.xy;float an=atan(r.x,r.y);float m=(rayo.w-rayo.z)*.35;float ra=smoothstep(rayo.z,rayo.z+m,an)*(1.-smoothstep(rayo.w-m,rayo.w,an));ra*=(.3+.7*n(vec2(an*22.+T*.13,T*.17)))*(1.-smoothstep(500.,1150.,length(r)));c+=rayoc.rgb*ra*rayoc.w;}
vec2 v=(p-vec2(cx,680.))/vec2(1150.,800.);float d=clamp(osc*(.45+.5*dot(v,v)),0.,1.);c=mix(c,vec3(.015,.04,.07),d);a=mix(a,1.,d);
for(int i=0;i<${NL};i++){if(luz[i].w<=0.)continue;vec2 e=p-luz[i].xy;c+=luzc[i]*exp(-dot(e,e)/(luz[i].z*luz[i].z))*luz[i].w;}
if(ojos.w>0.)for(int i=0;i<2;i++){vec2 e=(p-ojos.xy-vec2(float(i)*2.-1.,.1*float(i))*1.75*ojos.z)/ojos.z;float o=1.-smoothstep(.8,1.,length(e*vec2(1.,1.9))),pu=1.-smoothstep(.16,.29,abs(e.x));c+=ojos.w*(vec3(1.,.82,.12)*o*(1.-pu*.95)+vec3(1.,.7,.1)*exp(-dot(e,e)/4.2)*.4);}
if(foco.w>0.){float q=foco.w*smoothstep(foco.z*.4,foco.z,length((p-foco.xy)*vec2(1.,1.08)));c=mix(c,vec3(.03,.008,.03),q);a=mix(a,1.,q);}
for(int i=0;i<${NT};i++){vec4 o=tras[i];if(o.w==0.)continue;vec2 e=p-o.xy;if(o.w>1.){c+=vec3(1.,.66,.26)*(exp(-dot(e,e)/(o.z*o.z))*.9+exp(-dot(e,e)/(o.z*o.z*9.))*.35)*(o.w-1.);continue;}
for(int k=0;k<2;k++){vec2 d=(e-vec2(float(k)*2.-1.,0.)*1.7*o.z)/o.z;float b=1.-smoothstep(.75,1.,length(d*vec2(1.,1.5))),n2=1.-smoothstep(.17,.3,abs(d.x));c+=o.w*(vec3(1.,.8,.16)*b*(1.-n2*.95)+vec3(1.,.66,.1)*exp(-dot(d,d)/4.)*.35);}}
c=mix(c,vec3(.03,.05,.07),fin);a=mix(a,1.,fin);gl_FragColor=vec4(c,a);}`;
const V_PUNTO = 'attribute vec4 q,c;uniform vec4 cam;uniform float esc;varying vec4 co;varying float k;void main(){co=c;k=q.w;gl_Position=vec4((q.xy-cam.xy)/cam.zw*vec2(2.,-2.),0.,1.);gl_PointSize=q.z*esc;}';
const F_PUNTO = `precision mediump float;varying vec4 co;varying float k;void main(){vec2 v=gl_PointCoord*2.-1.;float a;
if(k<.5)a=1.-smoothstep(0.,1.,length(v));
else if(k<1.5){vec2 w=abs(v);a=(1.-smoothstep(.0,.16,w.x*w.y*4.))*(1.-smoothstep(.55,1.,length(v)));}
else{float s=sin(k),c=cos(k);v=vec2(c*v.x-s*v.y,s*v.x+c*v.y);v.y*=2.4;float b=1.-abs(v.x);a=1.-smoothstep(b*.8,b,abs(v.y));}
gl_FragColor=co*a;}`; // color ya multiplicado; con alfa 0 suma luz

/** Los sonidos de los cuentos: grabaciones de verdad (tools/cuentos/sones.py). Si se cambia una ya publicada, sube el número. */
const SONES = 'cuentos/sones/sones-2.json';
/** Un nombre con varias tomas (paso-1, paso-2…) las va turnando. Hasta que llegan (o si no llegan), el cuento sigue sin efectos. */
function crearSonidos(ac, salida, archivo) {
  const tomas = {}, arpa = {}, ultima = {};
  const listo = archivo.then((l) => Promise.all(Object.entries(l).map(async ([n, b64]) => {
    const b = await ac.decodeAudioData(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer);
    if (n.startsWith('arpa.')) arpa[n.slice(5)] = b; else (tomas[n.replace(/-\d+$/, '')] ??= []).push(b);
  }))).then(() => Object.keys(tomas).length).catch(() => 0);
  const pon = (b, vol, vel, en, dura) => {
    const o = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + en; o.buffer = b; o.playbackRate.value = vel; g.gain.setValueAtTime(vol, t); o.connect(g).connect(salida); o.start(t);
    if (dura && dura * vel < b.duration) { g.gain.setValueAtTime(vol, t + dura * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dura); o.stop(t + dura + 0.02); }
  };
  const suena = (n, vol = 1, vel = 1, en = 0) => { const l = tomas[n]; if (!l) return; ultima[n] = ((ultima[n] ?? -1) + 1) % l.length; pon(l[ultima[n]], vol, vel * (0.97 + Math.random() * 0.06), en); };
  /** Una nota de arpa: sale de la cuerda grabada más cercana. */
  const nota = (f, vol = 0.7, en = 0, dura = 1.4) => {
    const m = 69 + 12 * Math.log2(f / 440), c = Object.keys(arpa).reduce((a, b) => (a === null || Math.abs(b - m) < Math.abs(a - m) ? b : a), null);
    if (c !== null) pon(arpa[c], vol, 2 ** ((m - c) / 12), en, dura);
  };
  const camas = {}, CAMA = { // cada uno suena una vez y dice cuantos segundos faltan para el siguiente. Nada de golpecitos seguidos (ascuas, gotas): en la tablet parecían un teclado
    viento: (v) => { suena('rafaga', v * 9, 0.85 + Math.random() * 0.3); return 7 + Math.random() * 6; },
    arroyo: (v) => { suena('gota', v * 11, 0.55 + Math.random() * 0.25); return 2.5 + Math.random() * 4; },
  };
  const de = (n, vol = 1) => () => suena(n, vol);
  return {
    listo, suena, nota,
    ...Object.fromEntries(['plop', 'coge', 'brillo', 'paso', 'aleteo', 'golpe', 'hojas', 'toc', 'chirria', 'bocado', 'latido', 'campana', 'ronca', 'clonc', 'puntada', 'chasca', 'ronronea', 'relincha', 'chof', 'achis', 'tiron', 'ulula', 'croa', 'cuco', 'brinca', 'ruge', 'barrita', 'cohete', 'estalla', 'crepita', 'raja', 'cruje', 'parte', 'bellota', 'latigazo', 'barro', 'resbala', 'hipo', 'cazuela', 'tambor', 'trompeta', 'despierta', 'tictac', 'huele'].map((n) => [n, de(n)])),
    pio: (alto = 1) => suena('pio', 1, Math.max(0.7, alto)),
    grunye: (vol = 1) => suena('grunye', vol),
    maulla: (alto = 1) => suena('maulla', 1, alto),
    rie: (alto = 1) => suena('rie', 1, alto),
    oink: (alto = 1) => { suena('oink', 1, alto); suena('oink', 0.9, alto, 0.24); },
    tijera: () => { suena('tijera'); suena('tijera', 0.9, 1.05, 0.2); },
    chilla: () => { for (let i = 0; i < 3; i++) suena('chilla', 0.9, 0.95 + Math.random() * 0.15, i * 0.17); },
    aire: (vol = 1, en = 0) => suena('aire', vol, 1, en),
    cae: () => suena('brinca', 1.2, 0.6),
    jojo: () => suena('rie', 1.1, 0.62), // la risa del rey
    traga: (k = 1) => suena('traga', 1, 0.75 + 0.08 * k), // el lobo coge aire: cada vez más
    soplido: () => suena('soplido'),
    // El ambiente son sonidos sueltos con silencio entre ellos: un ruido seguido se oye como un «shhh» en los altavoces pequenos
    cama: (n, vol) => { if (camas[n]) camas[n].vol = vol; else camas[n] = { vol, en: 0.4 }; },
    ambiente: (dt) => Object.entries(camas).forEach(([n, c]) => { c.en -= dt; if (c.en > 0 || c.vol < 0.001) return; c.en = CAMA[n](c.vol); }),
    callan: () => Object.keys(camas).forEach((n) => delete camas[n]),
  };
}

async function bajar(u) { const r = await fetch(u); if (!r.ok) throw new Error(`No llega ${u}`); return r.arrayBuffer(); }

/** `url(nombre)` da la direccion de una imagen o de una frase (`voz-<n>`); `cajas`, donde va cada recorte; `frases`, { n: { q, t, p } }. */
export function crearMotor({ raiz, url, cajas, frases, voz = async (n) => ({ datos: await bajar(url(`voz-${n}`)) }), micro = null, sones = async () => JSON.parse(new TextDecoder().decode(await bajar(SONES))), tonos = {}, leer = false, calma = false, volumen = 1, efectos = true, alPalabra = () => {} }) {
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
  const son = crearSonidos(ac, ruidos, sones());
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

  let oido = null, muerto = false, cam = [1000, 666, 2000, 1333], mira = [1000, 700, 1], desde = null, temblor = 0, esperas = [], marcas = {}, parts = [], escena = null, vivo = false, pausa = false, ult = 0, habla = null, suave = {}, palabras = [];
  const e = {
    A: 0, dt: 0, son, cajas, micro: async () => { try { oido?.cierra(); oido = micro && !leer ? await micro(ac) : null; if (muerto) oido?.cierra(); return oido; } catch { return null; } }, velo: {}, al: {}, sor: [], mano: null, sigue: null, est: {},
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
    nace: (p) => nace(p), pinta, veladura, gl, vista: () => cam, textura: (n) => TX[n], lienzo: (n, l) => { if (TX[n]) gl.deleteTexture(TX[n]); textura(n, l); }, // `lienzo`: un dibujo hecho aquí (lo que ella escribe)
    mundo: (ev) => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * cam[2] + cam[0] - cam[2] / 2, (ev.clientY - r.top) / r.height * cam[3] + cam[1] - cam[3] / 2]; },
    pantalla: (x, y) => [(x - cam[0] + cam[2] / 2) / cam[2] * c.clientWidth, (y - cam[1] + cam[3] / 2) / cam[3] * c.clientHeight],
  };
  const nace = (p) => { if (!calma && parts.length < MAX - 2) parts.push({ t: 0, vx: 0, vy: 0, g: 0, suma: 1, ...p }); };

  const ENTERO = [0, 0, 1, 1];
  function pinta(n, { caja = cajas[n], j = [], x = 0, y = 0, rot = 0, esc = 1, alto = 1, px = 0, py = 0, al = 1, bri = 0, trozo = ENTERO } = {}) {
    if (al < 0.004 || !TX[n]) return; gl.useProgram(P.p); gl.uniform4fv(P.u('cam'), cam); gl.uniform4fv(P.u('caja'), caja); gl.uniform4f(P.u('g'), x, y, rot, esc); gl.uniform3f(P.u('gp'), px, py, alto);
    const a = new Float32Array(NJ * 4), b = new Float32Array(NJ * 4), z = new Float32Array(NJ).fill(1); j.forEach(([cx, cy, r, an = 0, qx = cx, qy = cy, tx = 0, ty = 0, ez = 1], i) => { z[i] = ez; a.set([cx, cy, r, an], i * 4); b.set([qx, qy, tx, ty], i * 4); });
    gl.uniform4fv(P.u('a'), a); gl.uniform4fv(P.u('b'), b); gl.uniform1fv(P.u('z'), z); gl.uniform1f(P.u('al'), al); gl.uniform1f(P.u('bri'), bri); gl.uniform4fv(P.u('tro'), trozo); gl.bindTexture(gl.TEXTURE_2D, TX[n]); malla();
  }
  function malla() { gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); }
  function veladura({ osc = 0, fin = 0, niebla = 0, foco = [0, 0, 1, 0], rayo = [0, 0, 0, 1], rayoc = [0, 0, 0, 0], ojos = [0, 0, 1, 0], luces = [], tras = [] } = {}) {
    // `tras`: lo que brilla en la oscuridad de `foco` = [x, y, radio, fuerza]: de 0 a 1, un par de ojos; de 1 a 2, un farol lejano
    gl.useProgram(F.p); gl.uniform4fv(F.u('cam'), cam); for (const [n, v] of Object.entries({ T: e.A, osc, fin, niebla, cx: ancho() / 2 })) gl.uniform1f(F.u(n), v); gl.uniform4fv(F.u('rayo'), rayo); gl.uniform4fv(F.u('foco'), foco); gl.uniform4fv(F.u('rayoc'), rayoc); gl.uniform4fv(F.u('ojos'), ojos);
    const l = new Float32Array(NL * 4), k = new Float32Array(NL * 3); luces.forEach(([x, y, r, i, co], q) => { l.set([x, y, r, i], q * 4); k.set(co, q * 3); }); gl.uniform4fv(F.u('luz'), l); gl.uniform3fv(F.u('luzc'), k); const o = new Float32Array(NT * 4); tras.slice(0, NT).forEach((q, i) => o.set(q, i * 4)); gl.uniform4fv(F.u('tras'), o); malla();
  }
  function puntos(esc) {
    parts = parts.filter((p) => (p.t += e.dt) < p.vida); if (!parts.length) return;
    parts.forEach((p, i) => { p.vy += p.g * e.dt; p.x += (p.vx + (p.onda ? S(e.A * 1.3 + p.onda) * 26 : 0)) * e.dt; p.y += p.vy * e.dt; const k = p.t / p.vida, a = Math.min(1, k * 6, (1 - k) * 2.5) * (p.fuerza ?? 1), co = p.color; pun.set([p.x, p.y, p.tam * (p.crece ? 1 + k * p.crece : 1), p.tipo > 1 ? 2 + (e.A * 1.4 + p.x * 0.01) % 6.28 : p.tipo, co[0] * a, co[1] * a, co[2] * a, p.suma ? 0 : a], i * 8); });
    gl.useProgram(G.p); gl.uniform4fv(G.u('cam'), cam); gl.uniform1f(G.u('esc'), esc); gl.bindBuffer(gl.ARRAY_BUFFER, PB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pun.subarray(0, parts.length * 8));
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.POINTS, 0, parts.length); gl.disableVertexAttribArray(1);
  }
  const ancho = () => escena?.ancho || W; // las láminas anchas (2370 × 1333) se recorren de lado a lado
  function encuadra(w, h) {
    if (e.sigue) { const o = e.sigue(), k = 1 - Math.exp(-e.dt * 2.6); mira = mira.map((v, i) => mez(v, o[i], k)); } else if (desde) { const k = su(0, desde.dur, e.A - desde.t); mira = desde.a.map((v, i) => mez(v, desde.b[i], k)); }
    let [x, y, z] = mira; temblor *= Math.exp(-e.dt * 4); x += S(e.A * 47) * 9 * temblor + S(e.A * 0.31) * 7; y += S(e.A * 53) * 7 * temblor + S(e.A * 0.23) * 5; z *= 1.012;
    const r = w / h; let a, b; const L = ancho(); if (r > L / H) { a = L / z; b = a / r; } else { b = H / z; a = b * r; }
    return [Math.max(a / 2, Math.min(L - a / 2, x)), Math.max(b / 2, Math.min(H - b / 2, y + (r > 1.55 ? b * 0.05 : 0))), a, b];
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
  lamina.addEventListener('pointerdown', (ev) => { if (dedo !== null) return; dedo = ev.pointerId; lamina.setPointerCapture?.(dedo); const p = e.mundo(ev); e.lejos = (x, y) => Math.hypot(x - p[0], y - p[1]) > 45; if (e.al.baja?.(...p) !== true) sorpresa(...p); });
  /** Lo que hace gracia al tocarlo sin cambiar el cuento: `e.sor` = [[x, y, radio, hacer]…]. */
  function sorpresa(x, y) { if (pausa || !vivo) return; const s = e.sor.filter(([a, b, r]) => Math.hypot(a - x, b - y) < r).sort((p, q) => p[2] - q[2])[0]; if (s && !(e.A - s.ult < 0.9)) { s.ult = e.A; s[3](); } }
  lamina.addEventListener('pointermove', (ev) => { if (ev.pointerId === dedo) { e.dedo = ev; e.al.mueve?.(...e.mundo(ev)); } });
  const suelta = (ev) => { if (ev.pointerId !== dedo) return; dedo = null; e.dedo = null; e.al.sube?.(...e.mundo(ev)); }; lamina.addEventListener('pointerup', suelta); lamina.addEventListener('pointercancel', suelta);
  // Una escena con otra versión en 3D (`en3d`): se usa si llega todo lo suyo; si no, la de siempre.
  const tres = new Map(), listas3 = new Map(), en3d = (es) => { if (!tres.has(es)) tres.set(es, (async () => { const o = await es.en3d(); Object.assign(cajas, o.cajas); const [datos, hoja] = await Promise.all([bajar(url(o.archivo).replace(/\.webp$/, '.json')), foto(o.archivo)]); o.datos = JSON.parse(new TextDecoder().decode(datos)); o.hoja = hoja; await Promise.all(o.imgs.map(cargaImagen)); listas3.set(es, o); return o; })().catch((x) => { console.warn('Sin la casa en 3D:', x); return null; })); return tres.get(es); };
  const carga = async (es, ns) => { const [o] = await Promise.all([es.en3d ? en3d(es) : null, ...(es.en3d ? [] : es.imgs.map(cargaImagen)), ...(leer ? [] : ns.map(cargaVoz))]); if (es.en3d && !o) await Promise.all(es.imgs.map(cargaImagen)); return o || es; };
  return {
    e,
    prepara: carga,
    /** Cuenta una escena entera; se cumple cuando acaba. */
    async cuenta(es, ns) {
      await ac.resume(); const base = es; es = await carga(es, ns); if (muerto) return new Promise(() => {}); escena = es; e.arriba(false); e.A = 0; marcas = {}; esperas = []; parts = []; e.est = {}; e.al = {}; e.sor = []; e.mano = null; e.sigue = null; e.velo = {}; desde = null; temblor = 0;
      try { es.prepara?.(e); } catch (x) { if (es === base) throw x; console.warn('Sin la casa en 3D:', x); es = base; await Promise.all(es.imgs.map(cargaImagen)); e.est = {}; e.sor = []; es.prepara(e); escena = es; }
      lamina.dataset.tres = es === base ? '' : es.archivo; ult = performance.now();
      if (!vivo) { vivo = true; requestAnimationFrame(cuadro); }
      await es.guion(e); e.al = {}; e.mano = null; e.marca('fin'); son.callan(); await e.espera(1);
    },
    /** Suelta los dibujos y las voces de una escena que la siguiente no usa. */
    olvida: (es, ns = [], sigue = null) => {
      ns.forEach((n) => { delete voces[n]; }); const de = (x) => (x ? [...x.imgs, ...(listas3.get(x)?.imgs || [])] : []), suyas = new Set(de(es)), quedan = new Set(de(sigue)), o = listas3.get(es);
      if (es.en3d) { if (o && escena === o) escena = { dibuja() {} }; o?.fin?.(); if (o) o.datos = o.hoja = null; listas3.delete(es); tres.delete(es); }
      [...suyas].filter((n) => !quedan.has(n)).forEach((n) => { if (TX[n]) { gl.deleteTexture(TX[n]); delete TX[n]; } });
    },
    fijaCamara: (x, y, z) => { mira = [x, y, z]; desde = null; },
    prisa: (n) => { prisa = n; }, // solo para las pruebas: el cuento, n veces más rápido
    pausa: (si) => { pausa = si; if (si) oido?.cierra(); if (si) ac.suspend(); else ac.resume(); },
    fin: () => { vivo = false; muerto = true; oido?.cierra(); ac.close().catch(() => {}); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
