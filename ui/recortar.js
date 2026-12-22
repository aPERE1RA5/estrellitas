// Recortador de imágenes para la tablet.
// Arrastrar con un dedo = mover; pellizcar con dos dedos (o ➖ ➕) = zoom; ⟳ = girar.
// "✨" deja blanco el papel de un dibujo fotografiado (quita sombras y luz amarilla).
// El resultado es un cuadrado de 512×512 px comprimido (WebP o JPEG): ocupa ~20–60 KB.
import { el, boton } from './dom.js';

export const TAM_SALIDA = 512;
const TAM_TRABAJO = 1600; // la foto original se reduce a esto para ir fluido

function cargarImagen(archivo) {
  return new Promise((resolver, rechazar) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => resolver({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      rechazar(new Error('No se pudo abrir la imagen.'));
    };
    img.src = url; // los navegadores actuales ya aplican la orientación de la foto (EXIF)
  });
}

/** Reduce la foto a un tamaño manejable (una foto de 12 MP es muy lenta de mover). */
function reducir(img, lado = TAM_TRABAJO) {
  const escala = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * escala);
  c.height = Math.round(img.naturalHeight * escala);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/**
 * Deja el papel blanco aunque la foto tenga sombras o luz amarilla
 * (como las apps de escanear documentos). Se aplica a la foto entera, antes de encuadrar.
 *  1. Divide la foto en celdas y, en cada una, estima el color del papel con los
 *     píxeles claros y sin color (así una cara pintada de rosa no cuenta como papel).
 *  2. Las celdas sin papel visible (dentro de un dibujo grande) se rellenan con sus vecinas,
 *     y la estimación se suaviza para que no se noten bloques.
 *  3. Cada píxel se divide por el color del papel de su zona.
 * Devuelve un canvas nuevo; si no encuentra papel, devuelve el original.
 */
export function aclararPapel(origen) {
  const ancho = origen.width, alto = origen.height;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  ctx.drawImage(origen, 0, 0);
  const datos = ctx.getImageData(0, 0, ancho, alto);
  const p = datos.data;

  const lado = Math.max(16, Math.round(Math.max(ancho, alto) / 32)); // px por celda
  const gx = Math.ceil(ancho / lado), gy = Math.ceil(alto / lado);
  let papel = new Float32Array(gx * gy * 3);
  let conocido = new Uint8Array(gx * gy);
  const brillos = [];

  // 1. Papel por celda
  for (let cy = 0; cy < gy; cy++) {
    for (let cx = 0; cx < gx; cx++) {
      const candidatos = [];
      let muestras = 0;
      for (let y = cy * lado; y < Math.min(alto, (cy + 1) * lado); y += 2) {
        for (let x = cx * lado; x < Math.min(ancho, (cx + 1) * lado); x += 2) {
          const k = (y * ancho + x) * 4;
          const r = p[k], g = p[k + 1], b = p[k + 2];
          muestras++;
          if (Math.max(r, g, b) - Math.min(r, g, b) < 45) candidatos.push(k);
        }
      }
      if (candidatos.length < muestras * 0.15) continue;
      candidatos.sort((a, b) => (p[b] + p[b + 1] + p[b + 2]) - (p[a] + p[a + 1] + p[a + 2]));
      // media del tramo 10 %–30 % más claro: es papel y evita brillos sueltos
      const desde = Math.floor(candidatos.length * 0.1), hasta = Math.max(desde + 1, Math.floor(candidatos.length * 0.3));
      const suma = [0, 0, 0];
      for (let n = desde; n < hasta; n++) for (let c = 0; c < 3; c++) suma[c] += p[candidatos[n] + c];
      const i = cy * gx + cx;
      for (let c = 0; c < 3; c++) papel[i * 3 + c] = suma[c] / (hasta - desde);
      conocido[i] = 1;
      brillos.push(papel[i * 3] + papel[i * 3 + 1] + papel[i * 3 + 2]);
    }
  }
  if (!brillos.length) return origen;
  // Una celda "papel" mucho más oscura que el papel típico es en realidad un trazo grande.
  brillos.sort((a, b) => a - b);
  const mediana = brillos[Math.floor(brillos.length / 2)];
  for (let i = 0; i < gx * gy; i++) {
    if (conocido[i] && papel[i * 3] + papel[i * 3 + 1] + papel[i * 3 + 2] < mediana * 0.7) conocido[i] = 0;
  }

  // 2a. Rellenar celdas desconocidas desde sus vecinas
  const vecinas = (i) => {
    const x = i % gx, y = (i / gx) | 0, res = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < gx && ny < gy) res.push(ny * gx + nx);
    }
    return res;
  };
  for (let vuelta = 0; vuelta < gx + gy && conocido.includes(0); vuelta++) {
    const nuevoPapel = papel.slice(), nuevoConocido = conocido.slice();
    for (let i = 0; i < gx * gy; i++) {
      if (conocido[i]) continue;
      const v = vecinas(i).filter((n) => conocido[n]);
      if (!v.length) continue;
      for (let c = 0; c < 3; c++) nuevoPapel[i * 3 + c] = v.reduce((s, n) => s + papel[n * 3 + c], 0) / v.length;
      nuevoConocido[i] = 1;
    }
    papel = nuevoPapel;
    conocido = nuevoConocido;
  }
  // 2b. Suavizar (tres pasadas de media 3×3)
  for (let pasada = 0; pasada < 3; pasada++) {
    const suave = new Float32Array(papel.length);
    for (let i = 0; i < gx * gy; i++) {
      const v = [i, ...vecinas(i)];
      for (let c = 0; c < 3; c++) suave[i * 3 + c] = v.reduce((s, n) => s + papel[n * 3 + c], 0) / v.length;
    }
    papel = suave;
  }

  // 3. Dividir por el papel (interpolación bilineal entre centros de celda)
  const en = (x, y, c) => papel[(Math.min(gy - 1, Math.max(0, y)) * gx + Math.min(gx - 1, Math.max(0, x))) * 3 + c];
  for (let y = 0; y < alto; y++) {
    const fy = y / lado - 0.5, y0 = Math.floor(fy), ty = fy - y0;
    for (let x = 0; x < ancho; x++) {
      const fx = x / lado - 0.5, x0 = Math.floor(fx), tx = fx - x0;
      const k = (y * ancho + x) * 4;
      for (let c = 0; c < 3; c++) {
        const f = (en(x0, y0, c) * (1 - tx) + en(x0 + 1, y0, c) * tx) * (1 - ty)
          + (en(x0, y0 + 1, c) * (1 - tx) + en(x0 + 1, y0 + 1, c) * tx) * ty;
        const r = p[k + c] / Math.max(f, 60);
        p[k + c] = Math.max(0, Math.min(255, ((r - 0.03) / 0.94) * 255));
      }
    }
  }
  ctx.putImageData(datos, 0, 0);
  return lienzo;
}

/**
 * ¿Parece una foto de un papel? (bordes sin color y no blancos del todo:
 * papel con sombra o luz amarilla). Si es así, ✨ se activa solo.
 */
export function pareceFotoDePapel(canvas) {
  const { width: w, height: h } = canvas;
  const borde = Math.max(4, Math.round(Math.min(w, h) * 0.06));
  const d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  let n = 0, sinColor = 0, brillo = 0;
  for (let y = 0; y < h; y += 4) {
    for (let x = 0; x < w; x += 4) {
      if (x > borde && x < w - borde && y > borde && y < h - borde) continue;
      const k = (y * w + x) * 4;
      const r = d[k], g = d[k + 1], b = d[k + 2];
      n++;
      const max = Math.max(r, g, b);
      if (max && (max - Math.min(r, g, b)) / max < 0.4) sinColor++; // gris, beis o papel en sombra
      brillo += (r + g + b) / 3;
    }
  }
  brillo /= n;
  return sinColor / n > 0.65 && brillo > 100 && brillo < 236;
}

/** El muñeco del cuerpo (`cuerpo-<figura>`, 640×880) y las caritas (`cara-<id>`, 480×480, con su transparencia): se guardan enteros, sin quitar fondo ni recortar, con la proporción de su plantilla. */
export async function imagenMuneco(archivo, ancho = 640, alto = 880, fondo = '#fff') {
  const bmp = await createImageBitmap(archivo);
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  const g = c.getContext('2d');
  if (fondo) {
    g.fillStyle = fondo;
    g.fillRect(0, 0, ancho, alto);
  }
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, ancho, alto);
  bmp.close?.();
  return new Promise((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal(new Error('sin imagen'))), 'image/webp', 0.88));
}

/**
 * Recorte automático, sin pantalla (para subir varias a la vez), a tam × tam (512 por defecto; lo que se ve pequeño se sube más pequeño):
 *  - imagen con fondo transparente (un personaje, un objeto recortado): se ajusta entera a un cuadrado, sin cortar nada;
 *  - foto normal: el cuadrado central.
 */
export async function recorteCentrado(archivo, tam = TAM_SALIDA) {
  let bmp = await createImageBitmap(archivo);
  // Un dibujo sobre fondo blanco (lo normal al pedirlos a una IA): se le quita el fondo para que quede recortado por su forma.
  const sinFondo = quitarFondoBlanco(bmp);
  if (sinFondo) { bmp.close?.(); bmp = sinFondo; }
  const c = document.createElement('canvas');
  c.width = c.height = tam;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  // ¿Tiene transparencia? Se mira en una copia pequeña.
  const m = document.createElement('canvas');
  m.width = m.height = 48;
  const gm = m.getContext('2d', { willReadFrequently: true });
  gm.drawImage(bmp, 0, 0, 48, 48);
  const d = gm.getImageData(0, 0, 48, 48).data;
  let transparentes = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 200) transparentes++;
  if (transparentes > 48 * 48 * 0.08) {
    // Recortar los bordes vacíos y centrar entero.
    const t = document.createElement('canvas');
    t.width = bmp.width;
    t.height = bmp.height;
    const gt = t.getContext('2d', { willReadFrequently: true });
    gt.drawImage(bmp, 0, 0);
    const px = gt.getImageData(0, 0, t.width, t.height).data;
    let [x0, y0, x1, y1] = [t.width, t.height, -1, -1];
    for (let y = 0; y < t.height; y += 2) {
      for (let x = 0; x < t.width; x += 2) {
        if (px[(y * t.width + x) * 4 + 3] > 20) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) [x0, y0, x1, y1] = [0, 0, t.width - 1, t.height - 1];
    const [w, h] = [x1 - x0 + 2, y1 - y0 + 2];
    const k = (tam * 0.94) / Math.max(w, h);
    g.drawImage(bmp, x0, y0, w, h, (tam - w * k) / 2, (tam - h * k) / 2, w * k, h * k);
  } else {
    const lado = Math.min(bmp.width, bmp.height);
    g.drawImage(bmp, (bmp.width - lado) / 2, (bmp.height - lado) / 2, lado, lado, 0, 0, tam, tam);
  }
  bmp.close?.();
  return aBlob(c);
}

/**
 * Si la imagen es opaca y su borde es casi todo blanco, devuelve un lienzo con ese fondo transparente (se rellena desde
 * los bordes: el blanco de DENTRO del dibujo se queda); si no, null. Las fotos normales no cumplen lo del borde.
 */
export function quitarFondoBlanco(bmp, tope = 640) {
  const k = Math.min(1, tope / Math.max(bmp.width, bmp.height));
  const [w, h] = [Math.max(1, Math.round(bmp.width * k)), Math.max(1, Math.round(bmp.height * k))];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const blanco = (i) => d[i + 3] > 200 && Math.min(d[i], d[i + 1], d[i + 2]) >= 232 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) <= 24;
  let borde = 0;
  let blancos = 0;
  const mira = (x, y) => { borde++; if (blanco((y * w + x) * 4)) blancos++; };
  for (let x = 0; x < w; x++) { mira(x, 0); mira(x, h - 1); }
  for (let y = 1; y < h - 1; y++) { mira(0, y); mira(w - 1, y); }
  if (blancos < borde * 0.92) return null;
  const quitado = new Uint8Array(w * h);
  const pila = [];
  const meter = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const j = y * w + x;
    if (quitado[j] || !blanco(j * 4)) return;
    quitado[j] = 1;
    pila.push(j);
  };
  for (let x = 0; x < w; x++) { meter(x, 0); meter(x, h - 1); }
  for (let y = 0; y < h; y++) { meter(0, y); meter(w - 1, y); }
  while (pila.length) {
    const j = pila.pop();
    const [x, y] = [j % w, (j / w) | 0];
    meter(x + 1, y); meter(x - 1, y); meter(x, y + 1); meter(x, y - 1);
  }
  let fuera = 0;
  for (let j = 0; j < w * h; j++) if (quitado[j]) { d[j * 4 + 3] = 0; fuera++; }
  if (fuera < w * h * 0.1) return null; // casi no había fondo que quitar
  // Orilla: los píxeles claros pegados al fondo quitado se vuelven medio transparentes (sin halo blanco).
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const j = y * w + x;
      if (quitado[j] || !(quitado[j - 1] || quitado[j + 1] || quitado[j - w] || quitado[j + w])) continue;
      const claro = Math.min(d[j * 4], d[j * 4 + 1], d[j * 4 + 2]);
      if (claro > 200) d[j * 4 + 3] = Math.round(d[j * 4 + 3] * (255 - claro) / 55);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** La foto entera (sin recortar), a un tamaño razonable. Al rehacerla se pierden los datos ocultos de la cámara (lugar, fecha). */
export async function fotoEntera(archivo, lado = 960) {
  const { img, url } = await cargarImagen(archivo);
  const blob = await aBlob(reducir(img, lado));
  URL.revokeObjectURL(url);
  return blob;
}

export function aBlob(canvas) {
  return new Promise((resolver) => {
    canvas.toBlob((b) => {
      // Safari no sabe crear WebP y devuelve PNG (pesa mucho): en ese caso, JPEG.
      if (b && b.type === 'image/webp') return resolver(b);
      canvas.toBlob(resolver, 'image/jpeg', 0.86);
    }, 'image/webp', 0.85);
  });
}

/**
 * Abre el recortador a pantalla completa.
 * Devuelve una promesa con el Blob recortado, o null si se cancela.
 */
export async function recortarImagen(archivo, { aclarar } = {}) {
  const { img, url } = await cargarImagen(archivo);
  const original = reducir(img);
  URL.revokeObjectURL(url);
  let aclarada = null; // se calcula la primera vez que hace falta
  aclarar ??= pareceFotoDePapel(original);

  return new Promise((resolver) => {
    const lienzo = el('canvas.recorte-lienzo');
    const ctx = lienzo.getContext('2d');
    let lado = 0; // tamaño en px CSS del cuadro de recorte
    let giro = 0; // cuartos de vuelta
    let zoom = 1; // px de pantalla por px de la fuente
    let dx = 0, dy = 0; // desplazamiento del centro de la imagen respecto al centro del cuadro
    let mejorar = aclarar;
    const fuenteActual = () => (mejorar ? (aclarada ??= aclararPapel(original)) : original);
    let fuente = fuenteActual();

    const dimensiones = () => (giro % 2 ? [fuente.height, fuente.width] : [fuente.width, fuente.height]);
    const zoomCubrir = () => lado / Math.min(...dimensiones());
    const zoomMinimo = () => (lado / Math.max(...dimensiones())) * 0.8;

    function encuadrar() {
      zoom = zoomCubrir();
      dx = dy = 0;
    }

    function pintarEn(c, tam) {
      const k = tam / lado;
      c.fillStyle = '#fff';
      c.fillRect(0, 0, tam, tam);
      c.save();
      c.translate(tam / 2 + dx * k, tam / 2 + dy * k);
      c.rotate((giro * Math.PI) / 2);
      c.scale(zoom * k, zoom * k);
      c.imageSmoothingQuality = 'high';
      c.drawImage(fuente, -fuente.width / 2, -fuente.height / 2);
      c.restore();
    }

    function pintar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.round(lado * dpr);
      if (lienzo.width !== px) lienzo.width = lienzo.height = px;
      pintarEn(ctx, px);
    }

    function medir() {
      const disponible = Math.min(window.innerWidth - 32, window.innerHeight - 200, 560);
      lado = Math.max(200, Math.floor(disponible));
      lienzo.style.width = lienzo.style.height = `${lado}px`;
    }

    function ajustarZoom(factor) {
      zoom = Math.min(Math.max(zoom * factor, zoomMinimo()), zoomCubrir() * 6);
      pintar();
    }

    // --- Gestos: un dedo mueve, dos dedos hacen zoom.
    const dedos = new Map();
    let distanciaPrevia = 0;
    let centroPrevio = null;
    const distancia = () => {
      const [a, b] = [...dedos.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const centro = () => {
      const v = [...dedos.values()];
      return { x: v.reduce((s, p) => s + p.x, 0) / v.length, y: v.reduce((s, p) => s + p.y, 0) / v.length };
    };
    lienzo.addEventListener('pointerdown', (e) => {
      lienzo.setPointerCapture(e.pointerId);
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      centroPrevio = centro();
      if (dedos.size === 2) distanciaPrevia = distancia();
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const c = centro();
      dx += c.x - centroPrevio.x;
      dy += c.y - centroPrevio.y;
      centroPrevio = c;
      if (dedos.size === 2) {
        const d = distancia();
        if (distanciaPrevia) ajustarZoom(d / distanciaPrevia);
        distanciaPrevia = d;
      }
      pintar();
    });
    const soltar = (e) => {
      dedos.delete(e.pointerId);
      distanciaPrevia = dedos.size === 2 ? distancia() : 0;
      centroPrevio = dedos.size ? centro() : null;

    };
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);
    lienzo.addEventListener('wheel', (e) => {
      e.preventDefault();
      ajustarZoom(e.deltaY < 0 ? 1.1 : 1 / 1.1);
    }, { passive: false });

    const botonAclarar = boton('✨', () => {
      mejorar = !mejorar;
      botonAclarar.classList.toggle('activo', mejorar);
      botonAclarar.textContent = '⏳';
      // Se deja pintar el ⏳ antes del cálculo (en una tablet puede tardar medio segundo).
      setTimeout(() => {
        fuente = fuenteActual();
        botonAclarar.textContent = '✨';
        pintar();
      }, 30);
    }, { clase: `redondo${mejorar ? ' activo' : ''}`, etiqueta: 'Aclarar el papel' });

    function cerrar(resultado) {
      window.removeEventListener('resize', alCambiarTamano);
      capa.remove();
      resolver(resultado);
    }

    async function guardar() {
      const salida = document.createElement('canvas');
      salida.width = salida.height = TAM_SALIDA;
      const c = salida.getContext('2d');
      pintarEn(c, TAM_SALIDA);
      cerrar(await aBlob(salida));
    }

    const capa = el('div.recortador', { role: 'dialog', 'aria-label': 'Recortar imagen' },
      el('p.recorte-ayuda', 'Mueve y amplía con los dedos hasta que el dibujo llene el cuadro'),
      el('div.recorte-marco', lienzo),
      el('div.recorte-botones',
        boton('✕', () => cerrar(null), { clase: 'redondo', etiqueta: 'Cancelar' }),
        boton('➖', () => ajustarZoom(1 / 1.15), { clase: 'redondo', etiqueta: 'Alejar' }),
        boton('➕', () => ajustarZoom(1.15), { clase: 'redondo', etiqueta: 'Acercar' }),
        boton('⟳', () => { giro = (giro + 1) % 4; encuadrar(); pintar(); }, { clase: 'redondo', etiqueta: 'Girar' }),
        botonAclarar,
        boton('✓', guardar, { clase: 'redondo verde', etiqueta: 'Guardar' })));

    function alCambiarTamano() {
      const anterior = lado;
      medir();
      const k = lado / anterior;
      zoom *= k;
      dx *= k;
      dy *= k;
      pintar();
    }

    document.body.append(capa);
    medir();
    encuadrar();
    pintar();
    window.addEventListener('resize', alCambiarTamano);
  });
}
