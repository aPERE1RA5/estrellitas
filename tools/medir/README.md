# Medir el rendimiento como en la tablet

Scripts de Playwright (sin dependencias nuevas) que miden la app **instalada** (con service worker) y con el procesador más lento.
Antes: `node tools/preparar-publicacion.mjs` (crea `_site`) y `ln -sfn "$(npm root -g)/playwright" node_modules/playwright`.

- `lentitud.mjs [carpeta] [cpu=6]`: cuánto tarda cada toque (mapa → asignatura, juego, álbum, avatar, Familia).
- `reposo.mjs`: % del hilo principal ocupado con el mapa quieto (objetivo: ≤ 5 %; antes del arreglo 89 %).
- `perfil-mapa.mjs`: qué animaciones infinitas hay y dónde (ninguna dentro de un SVG).
- `arranque.mjs`: peticiones y KB al arrancar. `medir-sw.mjs`: coste del service worker al arrancar.
Resultados de referencia (CPU ×6): mapa quieto 2 %, juego 2 %, mapa → álbum ~770 ms, elegir juego → pregunta ~70 ms.

## En la tablet de verdad (lo que no se puede medir aquí)
Las cifras de arriba son del PC con el procesador frenado; para las reales:
1. En la tablet: Ajustes → Opciones de desarrollador → Depuración por USB, y conéctala al PC.
2. En Chrome del PC: `chrome://inspect/#devices` → «inspect» junto a la app (abierta en Chrome de la tablet).
3. Pestaña **Rendimiento** (⚙️ no hace falta frenar la CPU): ● grabar, abrir una asignatura, un juego, el álbum y la tienda; parar.
   Mirar «Main» (tareas largas en rojo > 50 ms) y «Frames». Anotar cuánto tarda cada toque y compararlo con `lentitud.mjs`.
4. Pestaña **Memoria** → «Instantánea del montón» con el mapa quieto y tras abrir/cerrar la tienda (las URL de imágenes `blob:` no deben crecer sin parar).
