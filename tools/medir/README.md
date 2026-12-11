# Medir el rendimiento como en la tablet

Scripts de Playwright (sin dependencias nuevas) que miden la app **instalada** (con service worker) y con el procesador más lento.
Antes: `node tools/preparar-publicacion.mjs` (crea `_site`) y `ln -sfn "$(npm root -g)/playwright" node_modules/playwright`.

- `lentitud.mjs [carpeta] [cpu=6]`: cuánto tarda cada toque (mapa → asignatura, juego, álbum, avatar, Familia).
- `reposo.mjs`: % del hilo principal ocupado con el mapa quieto (objetivo: ≤ 5 %; antes del arreglo 89 %).
- `perfil-mapa.mjs`: qué animaciones infinitas hay y dónde (ninguna dentro de un SVG).
- `arranque.mjs`: peticiones y KB al arrancar. `medir-sw.mjs`: coste del service worker al arrancar.
Resultados de referencia (CPU ×6): mapa quieto 2 %, juego 2 %, mapa → álbum ~770 ms, elegir juego → pregunta ~70 ms.
