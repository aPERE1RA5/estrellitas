// Calentar: la primera vez que se usa un dibujo o un programa, la tarjeta gráfica lo prepara en ese momento, y ahí se nota un tirón. `calienta()` los usa todos una vez, en un solo punto de la pantalla, mientras está tapada.
// Va delante de comun.js y de los marcos en 3D (barco.js, canon.js). Se apunta solo lo que se sube, así que nadie tiene que acordarse de nada al añadir un dibujo.
function calor(gl) {
  const nuevos = new Set(), hechos = new WeakSet(), programas = [], enlaza = gl.linkProgram.bind(gl), sube = gl.texImage2D.bind(gl), borra = gl.deleteTexture.bind(gl); let mio = null, vacio = null, lleno = null, vistos = 0;
  gl.linkProgram = (p) => { enlaza(p); programas.push(p); };
  gl.texImage2D = (...a) => { sube(...a); if (a.length === 6) { const t = gl.getParameter(gl.TEXTURE_BINDING_2D); if (t && !hechos.has(t)) nuevos.add(t); } };
  gl.deleteTexture = (t) => { nuevos.delete(t); borra(t); };
  /** Devuelve cuántas cosas ha calentado. Al final lee un punto: así espera de verdad a que la tarjeta termine, con la pantalla aún tapada. */
  return window.calienta = () => {
    const P = gl.getParameter(gl.CURRENT_PROGRAM), va = gl.getParameter(gl.VERTEX_ARRAY_BINDING), b = gl.getParameter(gl.ARRAY_BUFFER_BINDING), z = gl.getParameter(gl.ACTIVE_TEXTURE);
    if (!mio) {
      mio = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, 'void main(){gl_Position=vec4(-1.,-1.,0.,1.);gl_PointSize=2.;}'], [gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vec2(.5))*.004;}']]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(mio, x); } enlaza(mio);
      vacio = gl.createVertexArray(); lleno = gl.createVertexArray(); gl.bindVertexArray(lleno); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(48), gl.STATIC_DRAW); for (let i = 0; i < 8; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); }
    }
    const cuantos = nuevos.size + programas.length - vistos; if (!cuantos) { gl.bindVertexArray(va); return 0; }
    gl.activeTexture(gl.TEXTURE0); const t0 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindVertexArray(vacio); gl.useProgram(mio);
    for (const t of nuevos) { gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.POINTS, 0, 1); hechos.add(t); } nuevos.clear();
    gl.bindVertexArray(lleno); for (; vistos < programas.length; vistos++) { if (!gl.isProgram(programas[vistos])) continue; gl.useProgram(programas[vistos]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.bindTexture(gl.TEXTURE_2D, t0); gl.activeTexture(z); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.useProgram(P); return cuantos;
  };
}
