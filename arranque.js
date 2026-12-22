// Red de seguridad del arranque: si algún archivo de la app no llega (la tablet justo cambiaba de versión, un corte de internet…), el
// módulo principal no se ejecuta y la pantalla se quedaría en «cargando» para siempre. Se vuelve a abrir sola, una vez por minuto como
// mucho. Va aparte, sin módulos y antes que app.js, para que funcione aunque todo lo demás falle.
(() => {
  const CLAVE = 'recargaArranque';
  const reintentar = () => {
    try {
      if (Date.now() - Number(sessionStorage.getItem(CLAVE) || 0) < 60000) return false;
      sessionStorage.setItem(CLAVE, String(Date.now()));
    } catch { return false; } // sin memoria no se puede contar: mejor no recargar en bucle
    location.reload();
    return true;
  };
  window.reintentarArranque = reintentar;
  // Los fallos de carga no «suben»: hay que escucharlos en la bajada (capture).
  addEventListener('error', (e) => { if (e.target?.tagName === 'SCRIPT') reintentar(); }, true);
  setTimeout(() => { if (document.querySelector('.cargando')) reintentar(); }, 20000);
})();
