# Estrellitas: guía para trabajar en el proyecto

Léela entera antes de cambiar nada. Está pensada para que cualquier sesión de Claude
(o cualquier persona) pueda añadir conceptos, imágenes, juegos o cursos **sin romper la base**.

## Empieza aquí: estado actual y cómo trabajar (traspaso entre sesiones, 27 dic. 2026)

- **Publicación**: `main` se publica sola en https://apere1ra5.github.io/estrellitas/ (GitHub Pages). La familia fusiona los pull requests
  (lo pide con «créame para que pueda fusionar»); **no se crea PR si no lo piden**. Rama de trabajo de las últimas sesiones: `ccr-0b057593-cub3bf`
  (o la que indique la sesión). Tras fusionarse un PR: `git fetch origin main` y sigue desde `origin/main`. **No se puede forzar el push.**
- **Antes de cada trabajo, di qué modelo conviene** (pedido por la familia el 29 dic., para ahorrar): el sencillo vale para revisar hojas de Gemini, dar el texto siguiente, guardar, textos y arreglos pequeños; el potente, para montar escenas, 3D, movimiento, fallos difíciles y guiones. Una línea al principio, y cambiar por bloques, no en cada mensaje.
- **Cómo trabaja la familia**: prueba en la tablet en modo prueba y pega notas (receta «Te pego notas del modo prueba»); responde nota por nota.
  Tras cada implementación: revisión crítica de toda la app con datos medidos y 3-5 recomendaciones **sin hacerlas** hasta que las aprueben.
- **Último trabajo (PR del avatar nuevo)**: página **«Mi familia»** del álbum (fotos de `familia/` en grande con su nombre en voz) y **carga perezosa de `yo/`** (ver «Mi personaje»). Antes: **avatar nuevo** = su ilustración con looks, mascotas y compañeros que flotan (ver «Mi personaje»);
  el avatar de dibujos y `ui/crear-avatar.js` ya no existen; primer saludo `ui/saludo.js`. **Esperando a la familia**: subir los zips de imágenes (looks pie/celebra,
  poses, mascotas y compañeros; los entrega la sesión, no van al repositorio) y probar en la tablet. 
- **Último trabajo**: PR #22 «Más fluida»: mapa y juegos de 89 %/33 % a 2 % de procesador (animaciones fuera de los SVG), precarga de asignaturas,
  service worker más ligero y arreglo de las versiones mezcladas al actualizar con la app abierta (ver «Rendimiento en la tablet»). Antes: voz natural,
  minilecciones «Aprende», trofeos, música, Familia en pestañas. Comprobar si el PR #22 ya está fusionado antes de empezar.
- **Hecho tras la revisión del PR del avatar**: miniaturas de 256 px (`yo/mini/<id>`, `urlYoMini`, `asegurarMiniaturas`: la tienda decodifica 4× menos; no van a la copia de seguridad, se rehacen solas);
  el ambiente de la temporada (`#ambiente`) solo cae en el mapa (`body:not(:has(.pantalla.inicio))`); `app.css` 66 → 57 KB (globos, palabras, clasificar, unir y laberinto → `juegos.css`; página del álbum y trofeos → `album.css`,
  que carga `irAlbum`); guía para medir en la tablet real en `tools/medir/README.md` (no se puede hacer desde el entorno: lo hace la familia o un adulto con el cable).
- **Pendiente de aprobar (pregúntalo)**: igualar el tamaño de los iconos de texto (AEI, 123)
  y de dibujo en baldas y botones; que la familia pruebe en la tablet la duración
  de la celebración del trofeo con la voz real.
- **Hecho después (rama `ccr-0b057593-cub3bf`)**: minilecciones de números y cálculo, y luego de vocales, letras, sílabas, palabras, formas, colores y
  lógica; franja «Aprende» y lecciones vistas en Familia; texto oscuro (`.baldosa.claro`) sobre los colores claros de asignatura. **Voz natural hecha**: `audio/` con las 3507 frases (Piper, `es_ES-sharvard-medium`, hablante 1; CC BY 3.0 en `LICENCIAS.md`); tras cambiar frases, regenerar las nuevas (README, Pendiente, y `docs/VOCES-PIPER.md`).
- **Revisión de diseño (rama `ccr-0b057593-cub3bf`, skill frontend-design)**: tipo de letra propio Nunito (`styles/fuentes/`, OFL, en `LICENCIAS.md`; `--fuente`), franja «Aprende» plana y en una sola fila,
  patrones de fondo sin dibujos cortados en el borde del mosaico (`POS` en `ui/temas.js`, `SITIOS` en `ui/fondos.js`: nada pasa de los 360 px) y más suaves.
- **Lo siguiente (aprobado por la familia)**: **minilecciones «Aprende»** (explicación animada con voz antes de practicar), empezando por
  números y primeras sumas (principio 4: *Aprende* antes de *Practica*; principio 5: material manipulativo antes que símbolos).
  Después, la revisión visual pantalla por pantalla con los complementos **frontend-design** y **UI Design Review** (la familia los
  instala antes de la sesión nueva), sin perder lo infantil: nada que leer, botones de 64 px, colores alegres.
- **Esperando a la familia**: fotos del orden de trazado de letras y de sus libros (reordenar consonantes de Sílabas); subir en la tablet los
  lotes de fotos 11-13 (el pulpo pirata lleva pipa: no va al repositorio); aclarar la nota 3 antigua («categorías a elegir no se entienden»);
  idea para el «escenario completo» del mapa.
- **Auditoría (22 dic., rama `ccr-0b057593-cub3bf`)**: hecho todo lo de «Arreglos de la auditoría» del README. Reglas que salen de ahí:
  - Un juego de elegir usa `sabido(fallos, cuántasOpciones)` (`core/acierto.js`) para su `acierto`, no `fallos <= 1`.
  - Resultado `neutro: true` = resuelto, pero no dice si lo sabe (memoria). `ctx.elegido` = ha elegido ella el juego (false en el repaso mezclado).
  - Todo ítem activo debe poder preguntarlo algún juego él solo, y todo nivel de todo juego debe poder ganarse (hay pruebas).
  - Leer-cambiar-guardar un mismo valor: con `bd.enSerie(clave, …)`; varios valores que van juntos: `escribirVarios` o `reemplazar` (una transacción).
  - Un guardado que falla se avisa con `avisarFalloGuardado` (`ui/guardado.js`); los cuadros, con `guardarCuadro` (no se celebra lo que no se guardó).
  - Frase nueva fuera de los juegos: añádela a `core/frases-app.js`. **Voz**: se puede grabar aquí mismo (el modelo está en las versiones de GitHub de `k2-fsa/sherpa-onnx`,
    `tts-models/vits-piper-es_ES-sharvard-medium.tar.bz2`; `pip install piper-tts` y `tools/generar-voces.mjs`). `comprobar` avisa de frases sin grabar y de grabaciones que sobran.
  - `tools/generar-ilustraciones.mjs` rehace todo y sustituye `LICENCIAS.md` (borra Nunito y la voz): conserva lo anterior y añade solo los dibujos nuevos.
- **Mapa y álbum rápidos (22 dic.)**: una pantalla con muchos dibujos nuevos los prepara antes con `prepararDibujos(lista)` (`ui/ilustraciones.js`; `dibujosDelMapa`, `dibujosDelAlbum`).
  **Se para mientras se instala una versión nueva** (`await sinInstalar()` antes de adelantar cualquier carga; `pausarDibujos`): pedir archivos al service worker viejo en ese momento dejaba la nueva esperando.
  **Nada debe mandar trabajo (`postMessage`, cargas adelantadas) al service worker viejo cuando el nuevo está instalado**: Chrome deja la nueva esperando para siempre y la app
  se cuelga al recargar (pasaba con «precalentar» desde antes). Red de seguridad: `insistir()` en `sw.js` vuelve a pedir `skipWaiting` hasta entrar. En las pruebas, no abras con `caches.open` una caché que quizá ya no existe: la crea.
  En `ui/inicio.js`, lo que no se toca para jugar va en `adornos` (se añade tras pintarse los lugares). `album.css` se carga en reposo desde el mapa: sus reglas no pueden afectar a otras pantallas.
  **Falta para cada trofeo** en Familia: `faltaParaMedalla` y `ganadoDeTodas` (`core/dificultad.js`), con la misma cuenta que `completada`.
- **Versión en Familia → Ajustes** (`core/version.js`, `ui/version.js`): PR en la tablet y último publicado. `version.json` = `{ version, pr, titulo, fecha }`, sacado del mensaje del commit de fusión
  (`datosDeCommit`); con `?red=…` el service worker no responde y se lee lo publicado. Al crear un PR, su título es lo que verá la familia: claro y en español. Tras fusionar, publicar tarda ~10 min (y puede fallar).
- **Entrar en una asignatura**: `prepararEntrada` (`app.js`) lee juegos, niveles, lecciones y fondo a la vez al apoyar el dedo; solo vale para esa entrada (se olvida al volver al mapa). Nada de `await` nuevos en fila en `abrirAsignatura`.
- **Familia → Progreso**: cada asignatura es un `details` plegado; arriba, `masCercaDeTrofeo` (`core/dificultad.js`).
- **Resumen semanal** (Familia → Progreso): `core/diario.js` (`estado/diario`: por día, segundos, temas, nuevos y dominados; lo escriben `registrar` y, al cambiar de día, `core/tiempo.js`), `ui/semana.js` y
  `core/ideas.js` (ideas para casa por asignatura: una asignatura activa nueva necesita las suyas, hay prueba; nada de piezas pequeñas de comida con riesgo de atragantarse).
- **Misiones en casa** (`core/misiones.js`, `ui/misiones.js`): `estado/misiones` (en `CLAVES_DE_FAMILIA`: base real, no se borra al reiniciar) y la foto en `mision/<id>` del almacén `imagenes`, que **no se lee al arrancar**
  (`todosSin(…, 'yo/', 'mision/')`): antes de usar `fotoMision`, `await asegurarFotos(misiones)`. No dan estrellas (premian solo aprender en la app). `ui/ampliar.js` = ver algo en grande; `elegirArchivos` está en `ui/dom.js`.
- **Direcciones `blob:`**: al borrar o cambiar una imagen, su dirección vale 30 s más (`Direcciones` en `core/imagenes.js`): no la des de baja en el acto. En la prueba en navegador, un error de consola con `blob:` dice en qué paso fue y quién la dio de baja.
- **Medidas de referencia**: arranque hasta el mapa = 228 KB de JS en 35 archivos (los juegos se cargan al abrir su asignatura), el contenido en un solo
  `content/todo.json` (59 KB) y la lista de grabaciones `audio/lista.txt` (28 KB); instalación = 2 MB (la voz, 33 MB, llega después);
  `styles/app.css` 57 KB (juegos.css 36 KB, album.css 2 KB, adultos.css 4 KB y mesa.css 24 KB van aparte). `npm run todo` tarda unos 9 min: 62 pruebas de lógica, ~86 pasos en navegador y la prueba de actualización.
- **Trampas conocidas**:
  - Los emojis del texto se cambian por `<img>`: en las pruebas no busques por emoji (`textContent` no lo tiene); usa texto, `aria-label` o `data-*`.
  - Un clic con `{ force: true }` en la prueba puede esconder fallos reales (pasó en la carrera de laberintos): usa clics reales.
  - Familia está en pestañas: en la prueba, `entrarFamilia('<pestaña>')` o `pestana('<id>')` antes de pulsar algo de ella.
  - Los `fallo-*.png` de la prueba se quedan sin seguimiento en git: no los añadas (añade los archivos por su ruta, no con `git add -A`).
  - En esta máquina, los scripts largos de Python/JS con `${…}` dentro de un heredoc de bash pueden bloquearse: escríbelos a un archivo
    del directorio temporal y ejecútalo.

- **Voz**: `decir()` (`core/audio.js`) no resuelve su promesa mientras otra frase más reciente siga sonando; así un juego que espera la voz antes de cambiar de pantalla no se adelanta. En modo prueba todos los niveles de cada juego están abiertos (`abiertoEnPrueba`, `core/dificultad.js`). Un modo de `elegir` puede llevar `desde` (opciones mínimas).

- **Asignatura `"suave": true`** (cuerpo humano): `opcionesDeNivel(nivel, suave)` resta un escalón. **Mesa con dibujos de la familia**: `mesa-<juego>`, `mesa-op-<nombre>` (emoji → nombre en `ICONOS_OPCION_MESA`) y `ficha-<id>`; un juego, opción o ficha nuevos de la mesa deben añadirse a `IDS_MESA` / `ICONOS_OPCION_MESA` / `IDS_FICHAS` (hay prueba). Carrera de laberintos: salidas en esquinas a igual distancia, estrellas y cohetes.

## Qué es y para quién

- PWA educativa para **una niña de 4 años (2º de Educación Infantil, España)** que crecerá con ella
  por cursos (Infantil → Primaria). Se usa en una tablet, horizontal y vertical, a veces con lápiz óptico.
- Quien pide los cambios es su padre o madre (habla en español). Responde siempre en **español**.
- Todo lo que ve la niña está en español (salvo la asignatura de inglés). Mientras no sepa leer:
  **sin texto que haya que leer**, todo con iconos, imágenes y voz.

## Lo que sabemos de la niña (para diseñar; sin datos que la identifiquen)

- **Le gustan**: princesas, animales, juegos de cocina y de maquillaje. Usar estos temas en el mapa,
  la colección, el avatar y los enunciados (contar ingredientes, colores de maquillaje, animales…).
- **Nivel (4 años)**: reconoce casi todas las letras; escribe e identifica su nombre; escribe letras
  con errores; cuenta hasta 20 o más; probablemente escribe los números hasta el 10.
  → El contenido inicial (vocales, 5 letras, 1-10) se le queda corto: ampliar y adaptar la dificultad.
- En clase usan **sobre todo mayúsculas** (por confirmar). No se sabe aún si las letras se nombran
  por nombre («eme») o por sonido («mmm»), ni el método o editorial.
- **No ha usado tablet ni móvil**: la familia solo lo permite por ser didáctico y **poco tiempo al día**.
  Prioridad: límite diario con final amable y nada que enganche de forma artificial.
- Solo la usa **en la tablet: Samsung Galaxy Tab S6 Lite (Android, Chrome) con S Pen**.
  El S Pen llega a Chrome como Pointer Events con `pointerType === 'pen'` y presión.
  Pantalla de 10,4" (2000×1200): probar también en tamaños pequeños de tablet (1024×640 y 640×1024).
  Es hija única (un único perfil).
- **Voz de la familia**: graba los cuentos y el Reino (nunca al repositorio; **receta en `docs/VOCES-FAMILIA.md`**). Las asignaturas y los juegos usan la voz natural de la app.
- La familia quiere **actividades fuera de la pantalla** (misiones en casa) y poder **subir fotos de lo
  conseguido** para integrarlo en la app (fotos solo en la tablet, como Mis imágenes).
- La familia encuentra los emojis «básicos»: subirá **fotos propias** para los dibujos (ver receta «Te paso fotos para los juegos»).
- Quiere un **resumen semanal** en Familia con ideas para practicar fuera.
- **En casa** juega con laberintos «algo complicados» en papel, plastilina, recortar con tijera, construcciones
  con bloques y memoria de parejas en físico (se le da muy bien). **Le gusta pintar** y los juegos de todo tipo.
  → Laberintos de verdad (no triviales), juegos de construir y de pintar; la plastilina y las tijeras encajan
  como **misiones fuera de la pantalla** («haz una M con plastilina», «recorta una estrella»).

## Principios pedagógicos (no negociables)

1. **Nunca castigar.** Un fallo es «casi, prueba otra vez»: sin rojo, sin cruces, sin vidas, sin perder estrellas.
2. **Sesiones cortas** (unas 5 preguntas) que **terminen siempre bien**.
3. **Premiar el aprendizaje, no la velocidad.** Sin cronómetros ni rachas que castiguen no jugar un día.
4. **Aprender, no solo jugar.** Cada tema debería tener *Aprende* (explicación animada con voz),
   *Practica* (juegos con ayudas) y *Repasa* (repetición espaciada, que ya existe).
5. **Material manipulativo antes que abstracto** (sobre todo en matemáticas): primero objetos
   y animaciones, después números y símbolos.
6. Seguir el **currículo español (LOMLOE)** y lo que hacen en su clase (la familia pasará fotos de sus libros
   y de cómo trazan las letras: respetar ese método por encima de cualquier otro).

## Reglas técnicas (no romper)

- **Sin frameworks, sin dependencias en la app y sin paso de compilación.** HTML, CSS y JS con módulos ES.
  `package.json` y `tools/` son solo herramientas para el ordenador y la integración continua.
- **Sin servidores, cuentas, analíticas, anuncios ni enlaces externos** en la app.
- **Nada personal en el repositorio** (es público): ni fotos de la niña, ni su nombre, ni sus datos,
  ni fotos de sus libros, ni imágenes con derechos de autor. Las fotos de libros se usan solo para
  *leer* el concepto y pasarlo al JSON; las imágenes de la familia van en la tablet (Mis imágenes).
- **El progreso guardado es sagrado.** Se guarda en IndexedDB como `"<asignatura>/<item>"`:
  - No cambies el `id` de una asignatura ni de un ítem existentes (se perdería su progreso).
  - Los ids de asignatura son **únicos en todos los cursos** (`tools/comprobar.mjs` lo verifica).
  - Las claves de las imágenes propias salen de `asignatura/item/palabra-del-ejemplo`: cambiar la
    `palabra` de un ejemplo hace que su dibujo propio deje de usarse.
- **Ids protegidos**: `tools/ids-protegidos.json` lista los `asignatura/item` ya publicados y `tools/comprobar.mjs` falla si falta alguno.
  Tras añadir ítems o asignaturas, ejecuta `node tools/comprobar.mjs --fijar-ids` y súbelo. Nunca lo edites a mano para quitar ids.
- **Palabras protegidas**: `tools/palabras-protegidas.json` lista las `palabra` de ejemplo ya publicadas (de ellas depende el dibujo propio de la familia) y `tools/comprobar.mjs` falla si alguna cambia o desaparece: añade una palabra nueva en vez de sustituirla. Se actualiza con el mismo `--fijar-ids`.
- **Cambios en la base de datos** (`core/db.js`): solo añadir almacenes o campos, subiendo `VERSION_BD`
  y creándolos en `onupgradeneeded` sin borrar nada. Si cambia el formato de la copia de seguridad,
  sube `VERSION` en `core/copia.js` y **sigue aceptando las copias antiguas**.
- Botones de al menos **64 px**; probar en horizontal y vertical.
- El service worker se rellena solo al publicar (`tools/preparar-publicacion.mjs`): no hay que mantener listas de archivos.
- **Grabaciones de voz** (`audio/*.mp3`): nunca al instalar. Van en la caché `VOZ` de `sw.js` (`estrellitas-voz-1`), que sobrevive a las versiones;
  se llenan en segundo plano (`precalentar`). Si se regeneran **todas** con otra voz, sube el número de `VOZ`; si solo se añaden frases, no hace falta.

## Mapa del código

```
content/indice.json              cursos y sus asignaturas, en orden
content/<curso>/<asignatura>.json  contenido (formato en README.md)
content/comun.json               frases comunes (felicitaciones, «casi»…)
games/indice.js                  interfaz común de los juegos y registro (CARGADORES: cada juego con import() bajo demanda)
games/<juego>.js                 un juego (elegir, globos, contar, memoria, clasificar, trazar, laberinto,
                                 unir-puntos, palabras, colorear, construir, serie, sombras, ruta, ordenar, intruso, calcular,
                                 silabas, lugar, fabrica, escenas = hechos)
core/                            lógica sin interfaz: db, progreso, repaso, planificador, audio,
                                 sonidos, ajustes, avatar, tienda, imagenes, copia, frases, contenido,
                                 dificultad (opciones adaptativas), tiempo (límite diario),
                                 modo-prueba (datos aparte, notas y herramientas para el adulto), numeros
                                 (nombres de los números y de las letras), geometria (seguir trazos),
                                 coleccion (pegatinas del álbum), emoji (códigos de emoji), mesa (juegos en familia: lógica pura),
                                 musica (música de ambiente compuesta, por zonas), trofeos (medalla y copa por asignatura),
                                 lecciones (minilecciones «Aprende»: escenas, frases, lecciones vistas)
ui/mesa/                         Jugamos en familia: index (menú), comun (jugadores, fichas, turnos, dado, final), un archivo por juego
ui/                              pantallas: yo (su ilustración, «Mi personaje»), inicio (= mapa de aventura), album, taller, pintar, colorear + laminas,
                                 bloques, ilustraciones, mascota, fondos (fondos temáticos por asignatura), temas + sprites (temas de temporada y sus dibujos), sesion, avatar (tienda), saludo, yo (dibuja su avatar), familia, imagenes, recortar, dormir, prueba, visual, dom,
                                 efectos (animaciones), lapiz (dedo/S Pen y palma), arrastrar (arrastre común),
                                 estilos (cargar styles/<nombre>.css bajo demanda), aprende (minilecciones: mira / ahora tú)
tools/                           comprobar, pruebas, prueba-navegador, prueba-actualizacion, preparar-publicacion, listar-frases
```

Ideas clave:
- **Juego = módulo con `admite(asignatura)` y `jugar(ctx)`**, que devuelve `[{ item, acierto, intentos, confusiones }]`.
  La sesión (`ui/sesion.js`) guarda el progreso, da estrellas y muestra los puntos. Los juegos no tocan la base de datos.
- **Visual** (`ui/visual.js`): lo que se dibuja en una pregunta u opción (`texto`, `emoji`, `color`, `forma`,
  `cantidad`, `imagen`). Cualquier `emoji` del contenido puede sustituirse por un dibujo de la familia.
- **Repaso** (`core/repaso.js`): cajas de Leitner. Es lógica pura y tiene pruebas en `tools/pruebas.mjs`.

## Antes de dar un cambio por terminado

```sh
npm run todo     # comprobar contenido + pruebas + prueba en navegador real
```

(La prueba en navegador necesita Playwright; en esta máquina: `mkdir -p node_modules && ln -sfn "$(npm root -g)/playwright" node_modules/playwright`.)

- Si añades una función, **añade su paso a `tools/prueba-navegador.mjs`** y, si es lógica, una prueba en `tools/pruebas.mjs`.
- Mira capturas de pantalla de lo que cambies (tablet 1180×820 y 820×1180).
- Actualiza el README (formato del contenido y lista **Pendiente**).
- Commits pequeños y claros, en español.
- **Rendimiento**: lo que se use poco y pese (pantallas de adultos, juegos de mesa) va con `import()` bajo demanda (`cargar` en `app.js`: taller, mesa, familia, imágenes, álbum, avatar, saludo y dormir; y **cada juego** con `CARGADORES` en `games/indice.js`: `juegosDe()` solo ve los ya cargados, así que antes `await cargarJuegosDe([asignatura])`); los archivos nuevos grandes
  (ilustraciones) van en `DIFERIDOS` del service worker, no en la instalación. Los estilos de una pantalla pesada y poco usada se cargan con ella: `cargarEstilos('<nombre>')` de `ui/estilos.js` (`juegos.css`: juegos de asignaturas y taller; `adultos.css`: Familia y Mis imágenes; `album.css`: el álbum; `mesa.css`). Lo que es de un juego va en `juegos.css`, no en `app.css`. Las animaciones por JS/CSS deben probarse con `prefers-reduced-motion` (la regla global
  pone `transition-duration: 0.01ms`, que retrasa un fotograma los cambios de `transform`: usa `transition: none` si el cambio debe ser inmediato).
- **Revisión crítica de toda la app (obligatoria tras cada implementación)**: cuando termines un cambio, antes de dar el resumen, analiza la app
  en su conjunto (no solo lo que tocaste), **critica sus puntos débiles con franqueza** y **recomienda mejoras concretas** en: eficiencia y
  rapidez (carga, peso de archivos, memoria y fluidez en una tablet modesta), formato visual (claridad para quien no sabe leer, consistencia,
  tamaños, vertical/horizontal), pedagogía y seguridad del progreso. Basa la crítica en datos que midas (tamaños, tiempos, capturas, código),
  ordena las recomendaciones por impacto/esfuerzo, ofrece 3-5 como siguientes pasos y no las implementes sin que la familia lo apruebe.
  Resume el análisis a la familia en español, en pocas líneas, y apunta lo aprobado en la lista **Pendiente** del README.

## Recetas

### «Te pego notas del modo prueba»
La familia prueba la app en la tablet en **modo prueba** (Familia → Entrar en modo prueba: base de datos
aparte `estrellitas-prueba`) y copia sus notas: cada una lleva pantalla, pregunta, tamaño y versión.
Trata cada nota como un informe de fallo o una sugerencia: reprodúcela, corrígela, añade su caso a
`tools/prueba-navegador.mjs` si es un fallo, y responde nota por nota qué se ha hecho.

### «Te paso fotos para los juegos» (fotos de cosas, no de libros)
- Si son **personales** (la niña, la casa, personajes con derechos como los de Disney) o **sin licencia comprobada** (PNGWing,
  Vecteezy…): no van al repositorio. Déjalas en `fotos-privadas/` (ignorada por git), recórtalas a cuadrado con fondo transparente,
  envíalas en un zip y explica cómo ponerlas en la tablet: Familia → Mis imágenes → Fotos para toda la app → «Añadir varias
  imágenes» (las que se llaman como un dibujo lo sustituyen; las demás van a Favoritos). La familia deja a tu criterio dónde
  funciona mejor cada imagen que pase.
- Si son fotos propias de **cosas corrientes**: `node tools/anadir-fotos.mjs <carpeta>` (el nombre del archivo es la palabra
  del contenido: «gato.jpg»; si no la reconoce, lo dice). Mira una captura y `npm run todo`.

### «Te paso audios con mi voz» (cuentos o Reino)
Sigue `docs/VOCES-FAMILIA.md` paso a paso: ajustes ya aprobados por la familia (26 dic.), no los cambies sin que los oiga.

### «Te paso fotos de su libro / un concepto nuevo»
1. Lee la foto y decide **curso y asignatura**. Si no existe la asignatura, créala (receta siguiente).
2. Pasa el concepto a ítems y modos del JSON: qué se aprende (ítems), cómo se pregunta (modos de `elegir`
   u otro juego) y qué frases se dicen. Respeta el vocabulario y el método del libro.
3. Usa emojis como dibujos por defecto (la familia puede cambiarlos por los suyos desde la tablet).
4. **No subas la foto del libro al repositorio.**
5. `npm run todo`, mira una captura de la pregunta nueva y resume a la familia qué se ha añadido.

### Nueva asignatura
1. Crea `content/<curso>/<id>.json` (id en minúsculas con guiones, único en todos los cursos).
2. Añádela a `content/indice.json` en su curso. Déjala con `"estado": "preparada"` hasta que esté revisada.
3. `node tools/comprobar.mjs` explica cualquier error del JSON.

### Nuevo curso
Añádelo a `content/indice.json` (`{ "id": "primaria-1", "titulo": "1º de Primaria", "asignaturas": [] }`)
y crea la carpeta `content/<id>/`. El curso actual se elige en Familia → Ajustes.

### Nuevo juego
Mira cualquiera de los existentes como modelo (`games/globos.js` es el más corto). Útil saber:
- `ctx` trae `opciones` (nivel 2 a 4, para escalar la dificultad), `celebrar(elemento)` (confeti + el personaje celebra),
  `decir`, `sonar`, `senal` (abortar) y `alResultado`. Un juego puede declarar `itemsValidos(asignatura, { opciones })`,
  `admiteItems`, `unicos` y `maxItems` para que la sesión le dé solo ítems que sirvan.
- Arrastrar: usa `ui/arrastrar.js` (`arrastrable`, `dentroDe`). Dibujar con lápiz: SVG con `aUnidades` (convierte el puntero
  al `viewBox`), `touch-action: none` y `ui/lapiz.js` (`esPalma`). Nada de `transform` en contenedores con hijos `fixed`.
- Pon atributos `data-*` en lo que la prueba automática deba encontrar (como `data-objetivo` o `data-dueno`).
1. `games/<id>.js` con la interfaz de `games/indice.js`; añade su `import()` a `CARGADORES` (clave = su `id`; se descarga al abrir su asignatura).
2. Su configuración va en el JSON de la asignatura bajo una clave con el mismo nombre que el juego (como `"elegir"`).
3. Implementa `frases(asignatura)` para que sus frases salgan en la lista de grabaciones.
4. Pon `disponible: true` solo cuando funcione, y añade su paso a la prueba en navegador.

### Trazado de letras (cuando lleguen las fotos de clase)
- **El juego `trazar` ya existe** (trazos básicos en la asignatura `trazos`). Para las letras: añade `"trazos"` a cada ítem de
  `letras`/`vocales`/`numeros`, un bloque `"trazar": { "parejas": […] }` en esa asignatura y `"trazar"` en su lista `"juegos"`.
- Formato: cada ítem tendrá `"trazos"`: una lista ordenada de trazos, cada uno una lista de puntos
  `[x, y]` en una caja de 0 a 100, en el **orden y la dirección en que se enseñan en su clase**.
- El juego mostrará el punto de inicio y la flecha de cada trazo, y aceptará dedo o lápiz
  (Pointer Events: `pointerType === 'pen'`, presión, ignorar la palma mientras hay lápiz).
- Tablet y lápiz: Galaxy Tab S6 Lite con S Pen (ya sabido). El juego ya admite dedo o lápiz y ignora la palma.

### Recompensas
Hoy: estrellas (acertar a la primera) que se gastan en el avatar. Cualquier sistema nuevo debe
premiar **aprender** (dominar un tema, practicar), nunca castigar, y no depender de la velocidad.

Decidido por la familia (pendiente de hacer):
- **Colección** (aprobada): álbum de animales, objetos y personajes **originales** que se consiguen
  al dominar temas o al practicar. Se mantiene el avatar con estrellas.
- **Mapa de aventura** (aprobado): asignaturas como lugares, temas como paradas que se iluminan al
  dominarlos y donde viven los elementos de la colección. **Condición de la familia: no limita la
  elección** (excepción pedida después por la familia: Sílabas y Palabras se cierran 🔒 hasta ganar el nivel 2 de Vocales y Letras, y Sumas el de Números (`abreOtras`); campo `requiere`, ajuste `bloqueos`). Todo se puede tocar en cualquier momento (las «nubes» de lo no explorado se abren al tocarlas,
  no hay que desbloquear nada en orden) y el camino solo *sugiere* qué toca.

## Resultado de las primeras pruebas en la tablet (modo prueba, versión publicada 197014c)

La familia probó la app publicada y anotó:
1. El personaje debe **crearse desde cero la primera vez** (elegir cómo es y la ropa inicial) → hecho
   (sustituido después por el primer saludo y la tienda de looks: `ui/saludo.js`).
2. Las **baldosas del inicio son básicas** → se resuelve con el **mapa de aventura** (aprobado; es lo siguiente).
3. **Los juegos eran básicos** («solo elegir entre opciones, nada divertido o interactivo») → **prioridad alta**:
   más juegos interactivos. Hechos `contar` (arrastrar a la cesta) y `memoria`; siguen trazar con S Pen,
   memoria para dos, cocina, salón de belleza, pintar. Cada asignatura debería tener juegos de varios tipos.
4. Al terminar un juego, **dar opción de canjear premio** → hecho (premio al que se acerca + 🎁).

Regla que sale de aquí: **antes de dar por buena una asignatura, que tenga al menos un juego que no sea «elegir»**
(arrastrar, tocar, emparejar, trazar…).

## Plan aprobado por la familia (en este orden)

Fase 1 (mejorar lo que hay):
- [x] Límite de tiempo diario con final amable (configurable en Familia).
- [x] Ayudas progresivas al fallar (1.er fallo: ánimo y repetir; 2.º: la respuesta brilla, se explica y las cantidades se cuentan en voz alta).
- [x] Dificultad adaptativa (más o menos opciones según cómo vaya), **sin adelantar contenidos de cursos posteriores**.
- [x] Repaso de confusiones (p. ej. 6/9, b/d): preguntas que comparan los dos.
- [x] Contenido ampliado a su nivel: abecedario completo (mayúsculas) y números hasta el 20.
- [x] Selector de la mejor voz en español disponible.
- [x] Recordatorio de copia de seguridad en Familia.

Fase 1b (tras las primeras pruebas en la tablet):
- [x] Crear el personaje la primera vez.
- [x] Canjear premio al terminar una sesión.
- [x] Juegos interactivos: contar (arrastrar a la cesta) y memoria de parejas.

Fase 2 (motivación):
- [x] Mapa de aventura (`ui/inicio.js`): nubes que se abren al tocarlas, nada bloqueado, el personaje solo sugiere.
- [x] Colección / álbum (`core/coleccion.js`, `ui/album.js`): reino, animales, cocina, belleza; por dominar temas y practicar.
- [x] Celebración especial al dominar una asignatura entera: **trofeos** (`core/trofeos.js`; 🏅 todos los niveles, 🏆 todo dominado; una sola vez; página «Mis trofeos» del álbum).

Fase 3 (juegos): 
- [x] Juegos hechos: **globos**, **clasificar**, **trazar** (S Pen; trazos básicos), **laberinto** (generado, hasta 9×7),
      **unir puntos** (números y letras), **palabras** (formar palabras con letras).
- [ ] Trazar **letras y números** con el orden de su clase (el motor ya existe; faltan los `trazos` y las fotos).
- [x] **Pintar** (taller: libre con S Pen y sellos; colorear láminas) y juego **colorear**; **construir** (torres, copiar, libre).
- [x] **Lógica** (asignatura `logica`): **serie** (patrones), **sombras** y **ruta** (flechas, primeros pasos de programación).
- [x] **Explicación animada con voz al segundo fallo** en los juegos de lógica y de cálculo (patrón, solución, conteo): regla para todo juego nuevo de razonamiento.
- [x] **Fondos temáticos** por asignatura (`ui/fondos.js`, SVG propios). Una asignatura activa nueva necesita su tema (hay prueba).
- [x] **Temas de temporada** automáticos por fecha (`core/temporadas.js`, `ui/temas.js`, `ui/sprites.js`): solo apariencia, estilo cartoon propio en SVG, ajustes en Familia. Un tema nuevo necesita su entrada en las dos tablas (hay prueba).
- [x] Sumas y restas con material (`calculo`), sílabas, lugar (nociones espaciales activa), ordenar por tamaño, intruso.
- [ ] Pendientes de la lista aprobada: diferencias y búsqueda en escenas, Simon, memoria para dos, mitades (simetría), laberinto con llaves,
      matrices, sudoku de animales, balanza, vestir según la pista, rutinas, emociones/cuentos, escenas con pegatinas, misiones en casa.
- [x] Memoria para dos (y 8 juegos de mesa más): **Jugamos en familia** (`ui/mesa/`, `core/mesa.js`).
- [ ] Cocina y salón de belleza como escenarios; secuencias y patrones; palmear sílabas; nociones espaciales arrastrando.

Fase 4: [x] minilecciones «Aprende» (números y sumas/restas; faltan letras, vocales, formas…); cuentos interactivos; [x] misiones en casa con foto; [x] resumen semanal en Familia;
ilustraciones propias en SVG para sustituir a los emojis (la familia lo prefiere).

Descartado: canciones y rimas.

## Dificultad (niveles 1 a 4)
- Hay 4 niveles por asignatura (`NIVELES` en `core/dificultad.js`); el nivel N da `ctx.opciones = N+1` (2 a 5). El nivel 4 es un reto extra
  «por si le va muy bien»; se abre ganando 2 veces en el nivel 3. Cada juego decide qué cambia con `opciones` (mapas por nivel con entrada 5).
- Un juego puede declarar `itemsPara(opciones)` para fijar cuántos ítems tiene la sesión (la memoria en solitario usa 4/6/10/15 parejas según el nivel: pocas al empezar; en casa juega con 15).
- Memoria por turnos (Jugamos en familia): 15 parejas por defecto (opciones 8, 10, 12, 15).
- Los cursos siguientes se añadirán el curso que viene, con los libros de su clase.

## Jugamos en familia (juegos de mesa, pedido por la familia)
- **Cada juego lleva sus `reglas`** (lista de frases cortas en su módulo) y se muestran en «📖 Reglas del juego» al elegir jugadores, con botón 🔊 para escucharlas. Un juego nuevo debe traerlas (la prueba en navegador lo comprueba).
- Zona del mapa (🎲, junto al taller) y botón en Familia. **Con o sin límite de tiempo** según la familia (Familia → Tiempo; `limiteFamilia`, por defecto sin límite, y `limiteTaller`, por defecto con él;
  `ZONAS_TIEMPO` en `core/tiempo.js`: una pantalla nueva del taller, del Reino o de los cuentos añade ahí su clase; sin límite, también se abre desde «a dormir»), sin estrellas ni progreso, nadie pierde: al final todos aplauden.
- Cada juego es un módulo de `ui/mesa/` con `{ id, nombre, icono, min, max, maquina, opciones, jugar(raiz, ctx) }`; `ctx.terminar({ ganadores, equipo })`.
  La lógica (y cómo juega la tablet, `facil` o `lista`) va en `core/mesa.js` con pruebas. Jugadores: persona o tablet, con ficha
  (avatar, foto de la familia con nombre, personaje, ficha de la app). Un juego nuevo: añádelo a `JUEGOS_MESA` y a la prueba en navegador.
- **Mis imágenes por apartados**: cada uno dice «Se usa en: …». Personajes = `favoritos/`, fotos de la familia = `familia/` (con nombre en
  `estado.nombresImagenes`), dibujos = `dibujo/`, temas = `tema/`, cuadros = `dibujos/`. Una imagen nueva que se use en otro sitio: añádelo a su «Se usa en».

## Notas del modo prueba ya resueltas (5 de diciembre)
Siguiente nivel en el final de la sesión, pista = no sube de nivel (`ctx.marcarPista()` en todo juego con 💡), laberintos del nivel 3 más difíciles y con
borrar camino, sombras con fotos sin recortar, zoom al colorear personajes, ver en grande en el álbum, tienda más cara con mascotas, escenas y lugar
más difíciles en Nociones espaciales. Pendiente de aclarar con la familia: la nota 3 («categorías a elegir no se entienden bien»).

## Notas del modo prueba ya resueltas (versión 358fe2f7)
Escaleras más largo con premios y tropiezos, la oca (`ui/mesa/recorrido.js` es el tablero común), zoom al pintar (`ui/zoom.js`) y trazos que cruzan zonas en los dibujos,
y asignaturas cerradas con `requiere`.

## Notas del modo prueba ya resueltas (versión 76c84342)
Copos y personaje de visita enormes en el mapa: `.img-tema` (imágenes propias de los temas) estaba en `adultos.css`, que solo se carga al entrar en
Familia; ahora va en `app.css` (regla: **lo que se ve fuera de Familia no puede depender de `adultos.css`**). El personaje de visita se apoya en el
borde de abajo (`translate: -50% -100%`) y no tapa nombres. «No suena cada frase en Sonido y voz»: esa versión aún no tenía las grabaciones
(llegaron en el PR #19) y la voz del navegador de Android se salta frases al cortar una con otra; con los mp3 suena cada ▶️. Sonido y voz: el selector «Voz en español» ofrece primero **🎙️ Voz natural de la app (grabada)** (ajuste `vozGrabada`, por defecto sí; con una voz del navegador `decir()` no usa `audio/`). Además tiene un botón por efecto (`NOMBRES_EFECTOS`/`probarEfecto` en `core/sonidos.js`).

## Notas del modo prueba ya resueltas (versión 0283087d)
«⚠️ Error automático: Symbol(salir)» en una minilección: al salir con ⬅️ mientras la voz pedía qué tocar, la espera del toque (`hasta` en
`ui/aprende.js`) se rechazaba sin que nadie la esperase aún. Ahora se marca como atendida al crearla. Regla: toda promesa que se crea antes
de esperarla y puede rechazarse al salir debe llevar su `.catch`. La prueba en navegador sale a mitad de «ahora tú» y comprueba que no queda error.

## Notas del modo prueba ya resueltas (versión 5af17f57)
«⚠️ Error automático: … does not provide an export named 'probarEfecto'» (5 veces, al abrir Familia): se publicó una versión con la app abierta;
el service worker nuevo tomó el control y lo cargado bajo demanda (Familia) llegó de la versión nueva mientras `core/sonidos.js`, cargado al
arrancar, seguía siendo el viejo. Ahora `vigilarVersionNueva()` (`app.js`) recarga la app sola al pasar a segundo plano y, si antes falla una
carga por la mezcla, en ese momento (una vez por minuto como mucho). `sw.js` instala con `cache: 'reload'` (nada de la caché del navegador).
**`tools/prueba-actualizacion.mjs`** (en `npm run todo` y en la comprobación de GitHub) simula una versión nueva con la app abierta: cualquier
cambio en `sw.js` o en cómo se cargan los módulos debe pasarla. Ojo en las pruebas: `waitForFunction` con una función `async` no espera (da por buena la promesa).

## Notas del modo prueba ya resueltas (versión c80674dd, 18 dic.)
- **Mesa**: oca con tirada exacta y rebote (`OCA.exacta`, `moverTablero` devuelve `rebota`; desde el 23 dic. también escaleras y el parchís); carrera de laberintos con `laberintoJusto` (`ui/mesa/carrera.js`, BFS desde el tesoro: todos a la misma distancia; 9×7, 11×9, 13×11);
  memoria con opción `cartas` (mezcla, fotos, personajes, dibujos); bingo hasta 6 jugadores (`cartones-N.muchos`: **las clases que se pasan a `pantallaJuego` van unidas por puntos**, con espacios rompen el selector); dominó en serpiente (`porFila`, filas impares `.vuelta`);
  las opciones de `elegirJugadores` enseñan icono + texto y lo dicen en voz (`etiqueta`, `ayuda`).
- **Niveles por juego** (`core/dificultad.js`): clave `asignatura/juego` en el mismo registro `estado/dificultad`; el registro viejo de la asignatura es la semilla de un juego sin jugar. `resumenDeJuegos` (el MÍNIMO de todos los juegos de la asignatura: completada = todos han ganado todos sus niveles; hay que pasarle los juegos reales con `dificultadDe(id, null, await idsDeJuegos(a))` o `todasDificultades(asignaturas)`) alimenta `completada`, trofeos, `requiere` y Familia. Más de 5 juegos: `.baldosas.dos-filas`.
  Insignia `.nivel-juego` en cada baldosa de juego (toca para cambiar entre los abiertos) y, arriba de la sesión, `.nivel-sesion` con `.barra-nivel` (2 victorias para subir). Todo juego nuevo recibe `ctx.opciones` de SU nivel (`dificultadDe(asignatura, juego)`).
- **Memoria de Palabras** (`games/memoria.js`): `memoria.modos` = otras maneras de jugar (`a`/`b` con los valores de `visualDe` más `inicial`, `silaba`, `minuscula`); `sinImagenes` quita las parejas de personajes.
  **Unir** (`games/unir.js`, config `unir: {a, b}`; 3-6 parejas según nivel, toca un lado y luego el otro y se dibuja la línea) y **busca** (`games/busca.js`, nociones espaciales: toca el animal que está encima/debajo/izquierda/derecha/dentro/cerca/lejos de la caja).
  Un juego nuevo con icono propio: añádelo también a `IDS_JUEGOS` de `core/imagenes.js` (la familia puede subir `juego-<id>`).

## Notas del modo prueba ya resueltas (versión dd128319, notas 10-15)
- **Dibujos con fondo blanco**: al subir imágenes (`recorteCentrado` en `ui/recortar.js`), si la imagen es opaca y su borde es casi todo blanco, `quitarFondoBlanco` lo quita
  rellenando desde los bordes (el blanco de dentro del dibujo se queda) y la deja recortada por su forma. Las que ya estaban subidas hay que volver a subirlas (p. ej. la ⭐).
- **Final de sesión**: un premio caro (más de 12 estrellas) se muestra como barra que se llena (antes 80 estrellas); el regalo 🎁 del premio tiene el tamaño de un botón.
- **Memoria en Vocales y Letras**: sin elección de «imágenes» (solo letras); Números y Palabras la conservan (`memoria.etiqueta` en el JSON activa la elección).
- **Cifras de dos dígitos** con el estilo de la familia: las letras/números se subieron en cuadrados con margen; `recorteCentrado` las recorta a su contenido al subirlas.
- La franja «Aprende» con iconos de cantidad desbordaba (ya arreglado en la versión siguiente). Nota 15 (objetos que se salen de su cuadro): no reproducida; pedir captura.

**Los 160 dibujos** (`dibujos-160.zip`, nombre de archivo = palabra del contenido, sin tildes) se suben en «Añadir varias imágenes» y van a `dibujo/<emoji>`. La segunda «tarta» (🎂) se reconoce por `tarta-cumple` (`ARCHIVO_DE_DIBUJO` en `core/imagenes.js`; 🍰 es `tarta`).

## Rendimiento en la tablet (nota de la familia: «arranca lento y cada cosa tarda en abrirse»)
Medido con el procesador 6 veces más lento (`CPU ×6`, como la Tab S6 Lite) y la app instalada con su service worker:
- **Causa principal**: una animación infinita **dentro de un `<svg>`** (el parpadeo de Estrellita, y respirar/parpadear del avatar acompañante) repintaba
  el dibujo entero en cada fotograma: con el mapa quieto el hilo principal estaba ocupado el **89 %** (en juego, el 33 %), así que cada toque esperaba su turno.
  Ahora lo que no para va en la caja HTML (`.mascota`, `.avatar-grande`, `.avatar-companero`: la tarjeta gráfica lo mueve sola) y los parpadeos son una clase
  `.parpadea` que `ui/mascota.js` pone un instante cada ~4,5 s: **2 %**. La prueba en navegador falla si hay una animación infinita dentro de un SVG en el mapa.
- **Regla**: nada que no acabe nunca se anima dentro de un SVG ni sobre sus piezas; anima la caja HTML que lo contiene (`translate`/`rotate`/`scale`/`opacity`).
- Abrir una asignatura: sus juegos y lecciones se piden al apoyar el dedo (`pointerdown`) y, en reposo, `precargarEnReposo()` los deja listos de uno en uno
  (`prepararAsignatura` en `app.js`); el mapa se prepara en la portada mientras Estrellita salta (`datosInicio`); el service worker abre cada caché una vez
  y consulta lo guardado de una sola vez (antes 2.559 consultas en cada arranque).
- Esperas al tocar un lugar: 180 ms (300 si es una nube). Medir con: carpeta `_site` + Playwright + `Emulation.setCPUThrottlingRate`.

- **Imágenes de la familia (dic. 2026, con 247 imágenes / 7 MB subidas)**: `urls` en `core/imagenes.js` es una clase que crea el `objectURL` al pedirlo (crear 250 al arrancar costaba 550 ms con CPU ×6:
  portada de 5,0 s a 0,65 s tras subir también los 160 dibujos). Lo que se ve pequeño se sube pequeño (`recorteCentrado(archivo, tam)`: decorados 256, letras 320, dibujos 384, el resto 512) y `ajustarSubidas`
  (una vez, en reposo, apuntado en `estado/subidasAjustadas`) deja así lo subido antes; el cambio se ve en el siguiente arranque. Medido con CPU ×6: mapa → asignatura ~0,75 s, álbum ~0,8 s, taller ~0,65 s.
## Mi personaje (su ilustración; nunca en el repositorio)
La familia tiene una ilustración de la niña (hoja de personaje hecha con Gemini). **Es ella: no va al repositorio** (regla de «nada personal»); entra por
Familia → Mis imágenes → 🧒 Mi personaje (`POSES_YO` en `core/imagenes.js`, claves `yo/<nombre>` en el almacén `imagenes`: base real, copia de seguridad).
**El avatar de dibujos antiguo ya no existe**: el avatar es ella, con **looks completos**, **mascotas** y **compañeros que flotan** (catálogo y precios en `core/avatar.js`;
capas `look`, `mascota`, `compania`; ids `look-<id>`, `masc-<id>`, `compa-<id>`: se guardan al comprar, no se cambian). `ui/yo.js` → `dibujarAvatar(config, { pose, recorte, acompanantes })`
devuelve siempre algo que dibujar (su imagen o un dibujo de reserva) y, con `recorte: 'entera'`, la mascota (`.av-mascota`) y el compañero (`.av-compania`, flota moviendo su caja HTML) sobre el mismo cuadrado de 512.
Nombres de archivo: base `pie`, `celebra` (= `look-base-celebra`), `saluda`, `duerme` (+ reservadas `tobogan`, `mochila`, `canta`, `lado`, `espalda`); looks `look-<id>-pie` / `look-<id>-celebra`; `mascota-<id>`; `comp-<id>`.
Usos: mapa, botón y barra de juegos y fichas de Jugamos en familia = `pie` en recorte `cabeza`; Mi avatar = `pie` (y `celebra` unos segundos al comprar); final de sesión = `celebra`; portada = `mochila`/`saluda`
(solo si hay imagen); «a dormir» = `duerme` **con cualquier look** (en pijama y con su peluche; si falta la imagen, el avatar). Un look nuevo: una línea en `LOOKS` y sus dos imágenes; la prueba comprueba nombres únicos y reconocidos.
Primer contacto: `ui/saludo.js` (saluda + explica la tienda con iconos y voz; `estado/saludoHecho`). Los personajes de «Adivina quién» (12 con 4 preguntas, 24 con 6 u 8: `personajesAdivina`, `IDS_ADIVINA` = p1…p24, rasgo `nina`) se dibujan con `ui/mesa/personajes.js` (el SVG antiguo, solo para ese juego).
Las imágenes se recortaron de las hojas con un script que quita el papel por relleno desde el borde; para trajes blancos (cocinera, conejita…) no se quitan los huecos encerrados, y los huecos que sí
deben ser transparentes (entre las piernas, diadema de gato) se quitan aparte: **al recortar, comprueba huecos entre piernas, brazos y accesorios**.

**Ella de temporada**: `tema-<id>` (uno por tema de `core/temporadas.js`: colegio, otono, halloween, navidad, invierno, carnaval, primavera, verano; ella andando con la mochila vestida de la época; grupo `temporada` de Mis imágenes). Salen en la portada (`poseDeTemporada()` en `ui/temas.js`, antes que `mochila`) y en el mapa como «visita» junto a Estrellita si la familia no ha subido otra (`visitaDelMapa`). Se cargan con el arranque (`asegurarTemaYo`). Estrellita sigue con su accesorio de temporada.

**Decorados de temporada con sus imágenes**: en «📷 Añadir varias imágenes», `deco-<tema>-1…6` (decorados 1-6) y `deco-<tema>-cae` (lo que cae) van a `tema/<tema>/deco-k|ambiente` (`huecoTemaDeArchivo` en `core/imagenes.js`); el zip lo entrega la sesión (`fotos-privadas/decorados-temporada.zip`, nunca al repositorio).

**Islas del mapa**: `isla-<id>` (grupo `islas` de Mis imágenes; `IDS_ISLAS` en `core/imagenes.js`: repaso, taller, mesa y cada asignatura) sustituyen al círculo de color y su icono dentro del mismo botón `.lugar` (`isla()` en `ui/inicio.js`; nube, candado, farolillos y halo siguen siendo capas de la app; cerrado/no explorado = filtro). Se cargan en `asegurarTemaYo`. Zip: `fotos-privadas/islas-mapa.zip`.

**Fondos ilustrados**: `fondo-<nombre>` (grupo `fondos`; `IDS_FONDOS`: una por asignatura activa, `repaso`, `fin` y `reino`) sustituyen al degradado y sus dibujitos en `aplicarFondo` (`ui/fondos.js`, `background-size: cover`). Antes de aplicar uno: `await asegurarFondos([nombre])` (`yo/` es perezoso). 1280×853, ~30 KB cada uno. Zip: `fotos-privadas/fondos-asignaturas.zip`.

**Pegatinas, trofeos, regalo y «Adivina quién» con sus imágenes**: `peg-<id>` (88, una por pegatina de `core/coleccion.js`), `trofeo-medalla`, `trofeo-copa`, `regalo-cerrado`, `regalo-abierto` y `adivina-p1…p12` (grupo `premios` de Mis imágenes; `IDS_PREMIOS`, `IDS_ADIVINA`, `asegurarPegatinas`, `urlPremio` en `core/imagenes.js`). El álbum (pegatinas y baldas de trofeos; las que faltan, silueta), el final de sesión (pegatinas nuevas, regalo 🎁 y celebración de trofeo) y las cartas de «Adivina quién» usan la imagen si existe y, si no, el emoji o el dibujo de siempre. Zips: `fotos-privadas/pegatinas-album.zip`, `trofeos-regalo.zip`, `adivina-quien.zip`. `regalo-abierto` aún no se usa.

**Iconos de los juegos**: `juego-<id>` (21, `IDS_JUEGOS`; grupo `juegos` de Mis imágenes) sustituyen al emoji de la baldosa de cada juego en «elegir juego» (`ui/inicio.js`). Los pide `docs`-aparte `fotos-privadas/PROMPTS-GEMINI-DIBUJOS.md` (orden A), junto con letras/números (B) y los 160 dibujos (C). Los errores de «versión mezclada» ya no se apuntan solos en el modo prueba (la app se recarga sola). La franja «Aprende» muestra los iconos de cantidad como número (antes desbordaban y se pisaban).

**Miniaturas de lo que se ve pequeño**: `isla-`, `peg-`, `juego-` y `adivina-` (`CON_MINIATURA`) se muestran con su miniatura de 256 px (`urlIcono(id)`, la crea `asegurarMiniaturas` al subirlas o la primera vez que se ven); lo grande (ampliar una pegatina, trofeo, regalo, fondos) usa la imagen completa (`urlPremio`/`urlYo`, antes `await asegurarYo`). Instalación del service worker: 1,1 MB (los iconos de 512 px y `imagenes/laminas/` se guardan después, como `imagenes/emoji/`).

**Láminas dibujadas (colorear en el taller)**: `ui/laminas-dibujos.js` (`LAMINAS_DIBUJOS`: castillo, gato, magdalena, pez, mariposa, tulipán, casa, corona; ids `dib-<nombre>`) con las zonas sacadas del dibujo de línea (huecos entre líneas, recorridos con OpenCV y pegados sin huecos) y las líneas como imagen transparente encima (`imagenes/laminas/<nombre>.webp`, clase `con-imagen`). Van en el repositorio (dibujos genéricos de línea, nada personal). Solo salen en el taller (zonas sin nombre para la voz; el juego «colorear» no las usa). Para añadir otra: hoja de dibujos negros sobre blanco, mismo proceso (el script no se guarda; se rehace con `cv2.connectedComponents` y `findContours`).

**Estrellita con imágenes de la familia** (`estrella-idle|saluda|feliz|pensando|duerme|celebra` y `estrella-<tema>` con su accesorio; grupo `estrellita` de Mis imágenes): si están subidas, `crearMascota` (`ui/mascota.js`) dibuja una `<img class="m-img">` en lugar del SVG
(clase `con-imagen`; los estados sin imagen usan la tranquila; con tema activo, tranquila y saludando llevan `estrella-<tema>`); `celebra` (final de sesión y trofeos) cae en `feliz` y `duerme` sale en «a dormir». Sin imágenes, todo sigue igual con el dibujo. El parpadeo no existe en modo imagen.

**Carga perezosa**: `cargarImagenes()` lee todo salvo `yo/` (`bd.todosSin`) y solo el avatar puesto (`asegurarYo(imagenesDelAvatarPuesto(...))`); el resto de `yo/` se lee bajo demanda
(`leerVarios`). `dibujarAvatar` es síncrono: **antes de dibujar algo que quizá no esté cargado (tienda, vista previa de premio, Mis imágenes = `cargarTodoYo()`) haz `await asegurarYo(ids)`**.
Álbum «Mi familia»: `familia/…` con su nombre (`nombreImagen`); en «📷 Añadir varias imágenes», archivos `familia-1.png`… van directos a esa colección.

## Imágenes de la familia: siempre en la base real
Pedido por la familia: lo que suban desde la tablet (imágenes y sus nombres) **nunca** depende del modo prueba. `core/db.js` envía el almacén
`imagenes` y la clave `nombresImagenes` a la base real aunque `MODO_PRUEBA` esté activo. No guardes imágenes de la familia en otro sitio. Lo mismo para los **ajustes** (`CLAVES_DE_FAMILIA` en `core/db.js`):
nunca se borran al reiniciar progreso ni dependen del modo prueba.

## Mapa vivo (aprobado por la familia)
Farolillos de progreso (`.farolillos`, 5 por lugar; `.dominado` al 100 %), decorados y bichitos que hacen una gracia al tocarlos (sin abrir nada),
Estrellita reacciona al entrar en un lugar, nombres al lado de la isla en vertical. Lo siguiente, si se aprueba: objetos con personalidad por lugar
y escenario completo. Las animaciones del mapa usan las propiedades `translate`/`rotate`/`scale`: ojo, una animación que usa `translate`
sustituye al `translate` de centrado del elemento (por eso `.farolillos` se coloca con `left: 0`, sin `translate`).

## Sílabas para empezar a leer (asignatura `silabas-lectura`)
Juego `fabrica` (consonante + vocal = sílaba), globos y elegir. Consonantes de partida: M P L S T N (la familia aún no sabe cuáles empiezan
primero en su clase ni si dicen «eme» o «mmm»): **cuando lleguen los libros, reordenar/ampliar** (B, D, F, R, C/Q/G…) y no nombrar la consonante en voz,
solo la sílaba. Ya hecho: unir y atrapar la sílaba. Pendiente: el tren de sílabas (explorar sin preguntas), misiones fuera de pantalla.

## Letras y números con otro estilo (solo para MOSTRARLOS)
La familia puede subir un estilo propio (p. ej. letras de colores con animales, números monstruo): Familia → Mis imágenes → 🔤 Letras y números
(`letra/A`…`letra/Z`, `letra/0`…`letra/9`; el nombre del archivo dice cuál es). `ui/visual.js` (`texto`) los usa solo para mayúsculas/números
de 1-2 caracteres cuando están todos los necesarios; si no, se ve el texto. No afecta a trazar ni a las palabras. Son de terceros: nunca al repositorio.

## Ilustraciones (sustituyen a los emojis)
Los emojis del contenido se dibujan como SVG de `imagenes/emoji/` (`ui/ilustraciones.js`, automático). Si añades un emoji nuevo,
ejecuta `tools/generar-ilustraciones.mjs` (ver README). En SVG de juegos usa `svgEmoji()`. Mascota: `ui/mascota.js` (`crearMascota`, `alegrar`).

## Cuerpo humano y emociones (muñecos y caritas)
`ui/cuerpo.js`: `FIGURAS` (`musculos`, `huesos`, `organos`; cada una con `vista`, silueta y `piezas` = formas SVG con su color y partes: una pieza puede tener 2 partes, p. ej. izquierda/derecha).
Las formas están medidas sobre los 3 dibujos de Gemini de la familia (1600×2200 px, 1 unidad = 10 px; `silueta` = su contorno trazado; el dibujo se pinta siempre en 0,0,160,220; **si cambian los dibujos, hay que volver a medir las piezas**); `crearFigura` (huecos), `crearPieza`, `crearMini`, `crearEntera`, `parteLlena`. **Piel opcional**: si la familia sube `cuerpo-<figura>`
(`IDS_CUERPO`, grupo «Cuerpo humano»), cada pieza es esa imagen recortada con el `clipPath` de su forma (`rellenoPieza`). El muñeco se guarda entero a 640×880 con `imagenMuneco` (`ui/recortar.js`; nunca `recorteCentrado`, que lo recortaría y desalinearía las piezas). Caras: `TROZOS_CARA`, `EMOCIONES_CARA`,
`crearCara`/`caraDe`; **con los dibujos de la familia** (`cara-base` y `cara-<emoción>`, `IDS_CARAS`, 480×480 con transparencia, `imagenMuneco(..., 480, 480, null)`) las caras se montan recortando cejas, ojos y boca (`ZONAS_CARA`, medidas sobre esos dibujos) de la cara de cada emoción y se pueden mezclar (`carasConImagen`, `variantesCara`, `trozosDe`; antes de dibujar: `await asegurarYo(IDS_CARAS…)`). Juegos `muneco` y `cara` (en `CARGADORES`, estilos `styles/cuerpo.css`, que `ui/sesion.js` carga si la asignatura empieza por `cuerpo-`). Visuales `pieza` y `cara` en `ui/visual.js`
(`visualDe`/`TIPO_DE_CAMPO`). `elegir` admite `"mismo": "campo"` (distractores del mismo grupo). Lecciones `pieza` y `cara` (`ESCENAS` de `ui/aprende.js`). Un ítem nuevo: su `pieza` debe existir en `FIGURAS`
(hay prueba); una emoción nueva: su `cara` en `EMOCIONES_CARA`. Los ids `cuerpo-<figura>` se arrastran con el dedo: las piezas miden al menos 64 px (`medir()` en `games/muneco.js`).

## Minilecciones «Aprende» (principios 4 y 5)
Franja «Aprende» (Estrellita y el icono de cada lección, ✨ nueva / ⭐ vista) a lo ancho, encima de los juegos de una asignatura con `aprende.lecciones`
(clase `.baldosa.aprende.franja-aprende`); late mientras haya alguna sin ver. Familia → Progreso muestra las vistas (`.lecciones-familia`).
`core/lecciones.js` (lógica pura con pruebas: escenas, frases, validación; vistas en `estado/lecciones`) y `ui/aprende.js` + `styles/aprende.css`
(bajo demanda). Tipos: `contar` (con `base` 5/10), `sumar`, `restar`, `comparar`, `letra` (vocales y letras; «con» = letras que se mezclan), `silabas`
(por `consonante`; no se nombra la consonante), `palabra` (en trozos), `color`, `forma`, `serie` (patrones A B C con `serie.conjuntos`) `intruso`
(ids de `intruso.grupos`) y `lugar` (nociones espaciales: `lugares` = ids de ítems con `escena`; «mira» una escena, «ahora tú» tres escenas); los que no son de números sacan sus datos de los ítems/ajustes de la asignatura: `escenasLeccion(l, asignatura)`.
Las escenas de «ahora tú» con tarjetas comparten `tocarTarjetas` en `ui/aprende.js` (las que no valen solo se apartan y dicen por qué).
El primer ejemplo «👀 mira», los demás «✋ ahora tú» (sin fallos posibles; en comparar, si toca la fila con menos, se ponen en parejas; en letra,
un dibujo de otra letra se aparta y se dice por qué letra empieza). Frases `aprende…` en `comun.json`. Un tipo nuevo: su escena en `ESCENAS`
de `ui/aprende.js`, sus escenas y frases en `core/lecciones.js` (y `erroresLecciones`), y su paso en la prueba en navegador. No cambies el `id`
de una lección publicada (se perdería que ya la vio).

## Música de ambiente (aprobada por la familia: opción 1, melodías propias, más sus canciones)
`core/musica.js`: 9 melodías compuestas para la app y tocadas con Web Audio (nada de archivos ni música con derechos en el repositorio).
Solo en inicio, mapa, taller y Jugamos en familia (`ZONAS`, por la clase de la pantalla, la vigila `vigilarMusica` en `app.js`); **nunca mientras
aprende**. Baja sola cuando habla `decir()`, descansa tras `minutosMusica` (vuelve al cambiar de zona) y se apaga despacio al dormir.
Por zona (`musicaZonas`): una melodía, `'temporada'` (`MUSICA_TEMPORADA`: cada tema de temporada necesita la suya, hay prueba), una canción
propia (`cancion/…` en el almacén `imagenes`: base real, copia de seguridad, nunca al repositorio) o `'ninguna'`. Una pantalla nueva del taller
o de la mesa: añade su clase a `ZONAS`. `<html data-musica>` dice qué suena (lo usa la prueba).

## Familia en pestañas
Progreso, Tiempo, Sonido y voz, Imágenes y temas, Copias y Ajustes (`PESTANAS` en `ui/familia.js`); fuera de ellas, siempre visibles: «Jugar en
familia» (cabecera), aviso de copia y modo prueba activo. Una sección nueva va en la pestaña que le toque. En la prueba en navegador, abre la
pestaña antes de tocar nada de ella: `entrarFamilia('sonido')` o `pestana('copias')` (Playwright no pulsa lo que está oculto).

## Animaciones (`ui/efectos.js` y `styles/app.css`)

La familia pidió que la app tenga **animaciones dinámicas** al usarla, ganar e interactuar. Reglas:
- **Ligeras** (la tablet es modesta): solo `transform`/`opacity`/`translate`/`scale`/`rotate`; tope de partículas;
  todo se limpia solo. Para animar un elemento desde un juego, usa `mover()` o `ctx.celebrar(elemento)`.
- **Suaves**: nada que parpadee de golpe (nada de destellos rápidos), ninguna animación de más de unos 4 s.
- **Nunca castigan**: al fallar el personaje «ladea la cabeza» y la opción se aparta; no hay rojo ni sacudidas fuertes.
- **Se pueden apagar**: ajuste `animaciones` (Familia) y `prefers-reduced-motion`; cualquier efecto nuevo debe comprobar
  `hayEfectos()` (JS) y funcionar sin animar (CSS `.sin-animaciones`).
- No uses `transform` en un contenedor que tenga hijos `position: fixed` (rompe el arrastre de «contar»): usa `translate`,
  `scale` o `rotate`, y no dejes `animation-fill-mode: forwards` en contenedores.

## Recordatorios para la familia (recuérdaselos mientras sigan pendientes)

- [x] Publicar: Pages activado y pull request #1 fusionado; la app está en https://apere1ra5.github.io/estrellitas/
      (cada cambio nuevo llega a la tablet al fusionar su pull request a `main`).
- [x] Tablet y lápiz: Galaxy Tab S6 Lite con S Pen.
- [ ] Enviar **fotos del orden de trazado de las letras** que usan en su clase.
- [x] Orden T8 de Gemini (`carta-dorso`): recibida y entregada.
- [x] Colección de animales y objetos: aprobada.
- [x] Mapa de aventura: aprobado, sin limitar la elección libre.

- **Cuatro juegos nuevos de la mesa (22 dic., son 15)**: `topo`, `fruta` (pantalla partida, `ui/mesa/dividida.js`), `parchis` y `diferencias`. Lógica con pruebas en `core/reflejos.js`, `core/parchis.js` y `core/diferencias.js`.
  - En pantalla partida se toca con `alTocar` (pointerdown), **nunca con `click`**: Chrome no lo manda para el segundo dedo. Quien juega contra la tablet no tiene la mitad de enfrente girada. «Juntos» no lleva reloj.
  - Una escena nueva de diferencias: en `ui/mesa/diferencias-escenas.js` y en `IDS_ESCENAS`; las cosas no se pueden pisar, tampoco donde se mueven ni agrandadas (hay prueba). Sus fondos `escena-*` se guardan enteros (`ENTERA` en `ui/imagenes.js`).
  - En la prueba en navegador, `azarFijo(v)` decide el azar de estos juegos. El icono de un juego: primero `mesa-<id>` de la familia, luego su `iconoSvg` y luego su emoji.
  - Imágenes pedidas a Gemini: orden N de `fotos-privadas/PROMPTS-GEMINI-DIBUJOS.md` (25; recibidas y entregadas en `juegos-nuevos-25.zip`). Orden O (6): cuadro, superhéroe y otros iconos sueltos. **Todo lo nuevo que se dibuje lleva su orden para Gemini con el mismo estilo** (lo pide la familia).

- **El Reino de las Estrellas Perdidas** (22 dic., PR #38 ya fusionado): se abre desde «Jugamos en familia», pestaña Aventuras (`AVENTURAS_MESA`, `irReino` en `app.js`; la familia no lo quiere en el mapa, y los cuentos irán también ahí); tiene el límite de «Jugamos en familia», `core/reino.js` (lógica, retos por nivel y todas sus `FRASES`), `ui/reino/` y `styles/reino.css`, bajo demanda.
  Diseño y reglas en `docs/disenos/reino-estrellas-perdidas.md`. `estado/reino` = `{ hechas, prueba, aventuras }` (no cambies el orden ni los ids de `PARADAS`). **Cada parada son 4 pruebas** (`PRUEBAS`), de dos tipos que se alternan, y se guarda en cada una (`ganarPrueba`); `retoDe(id, nivel, k)`, dificultad 1-7 = nivel + k. Pedido por la familia: exigente y largo. Un reto nuevo: su función en `RETOS` y en `JUGAR`, su caso en `resolverReino` (prueba en navegador) y en la prueba de lógica.
  Cada dibujo sale de `cosa(id)` / `princesa(n)`: imagen `reino-<id>` de la familia o SVG. Imágenes: `ORDEN-P-REINO.md` (`IDS_REINO`, `IDS_FONDOS_REINO`).
- **Imágenes que faltan (22 dic.)**: la orden S llegó entera (`finales-15.zip`). La **orden T** también llegó entera: `pantallas-y-aventuras-17.zip` (`peg-aventura-1…12` y `fondo-mesa|taller|album|avatar|dormir`) y `carta-dorso.webp` suelto. La **orden U** (`mesa-op-tortuga` y `mesa-op-conejo`) también llegó: `velocidad-2.zip`. La **orden V** (personajes y escena 3 de Caperucita) también. La **orden W** (Caperucita, 29 imágenes) también llegó entera. La **orden X** (fondo de la librería) también llegó y va dentro de la app (`cuentos/libreria/`). La **orden Y** (Los tres cerditos) también llegó entera (el palaustre y los farolillos de O-1/O-2 no se usan). La **orden Z** (El gato con botas, 42 imágenes) también llegó entera: `fotos-privadas/ORDEN-Z-GATO-CON-BOTAS.md`; guion aprobado en `docs/disenos/gato-con-botas.md`. **Recibidas (24 dic.) todas las láminas y los objetos; la portada se montó aquí con los dibujos del propio cuento** (`tools/cuentos/portada-gato.py`; las dos de Gemini no valieron: el gato no era el mismo y el ogro salía más grande que el castillo). El ogro es azul con cejas moradas, como en la Z-2. Al recortar: quitar a la princesa de la ventanilla de la carroza (E-4, E-5 y F-*), aclarar la punta de la cola en A-*, usar `G-2-gato.jpg` en vez del gato de la G-2, vestir a Juan con la F-3 ampliada un 6 % sobre la F-1, y la cara de susto de Juan en la E-3 se queda (lo pide la familia). Gemini se niega si lee «el gato con botas» junto a la carroza: escribir «el gato gris del sombrero verde de la hoja adjunta».
- **Fondos de pantallas sin asignatura**: `FONDOS_PANTALLA` (`core/imagenes.js`) y su entrada vacía en `TEMAS` (`ui/fondos.js`); si la pantalla tiene fondo propio en CSS, necesita su regla `body[data-fondo="…"] .pantalla.… { background: none; }`.
- **Dibujo que se llama como una imagen de ella** (`pie`, `mochila`): el archivo lleva `dibujo-` delante.
- **Dificultad del Reino**: ajuste `dificultadReino` (`MODOS_REINO`: suave, normal, dificil). **Pegatinas de aventura** (`PAGINA_AVENTURAS`): no se guardan, salen de `estado/reino.aventuras`; no cambies su orden.
- **Menú de la mesa por grupos** (`GRUPOS_MESA`): un juego nuevo va también en su grupo; en la prueba, `tocarJuegoMesa('<id>')` abre su pestaña.
- **Fondos `fondo-*`**: se guardan enteros a 1280×853 (`ENTERA`); hasta el 22 dic. se guardaba solo el cuadrado del centro a 512: los subidos antes hay que volver a subirlos.
- **Arranque**: `arranque.js` (sin módulos, antes que `app.js`) vuelve a abrir la app sola, una vez por minuto como mucho, si un archivo no llega al arrancar (antes se quedaba en blanco; tumbó la publicación del PR #38).
- **Si la familia dice que no se actualiza**: mira primero si «Publicar en GitHub Pages» falló (`gh api repos/…/actions/runs`); si fue un fallo suelto de la prueba, relánzalo con `rerun-failed-jobs` y arregla esa prueba: ninguna debe depender de la suerte (dados, sorteos). La publicación repite la prueba una vez antes de rendirse.
- **Al recortar imágenes de Gemini**: a veces llegan como pegatina, con un borde blanco y una línea gris alrededor: quítalos también. quita también los huecos cerrados (asas de cestas, anillas, entre brazos y cuerpo), que si no se quedan blancos.

- **Hundir la flota** (`ui/mesa/flota.js`, 11.º juego de la mesa): duelo y «juntos contra la tablet» (`opciones.modo`), mar 4/5/6 (`opciones.tamano`). `juego.nivelSiempre(opciones)` hace que se pregunte el nivel de la tablet aunque no haya tablet entre los jugadores. Los barcos se dibujan vistos desde arriba para poder girarlos; los dibujos de la familia son `flota-*` (`IDS_FLOTA`). `DIBUJOS_EXTRA` (`core/imagenes.js`): emojis sueltos de la app (lógica, cálculo, botones) con nombre de archivo para sustituirlos; si la app empieza a dibujar un emoji nuevo que no es ejemplo de un ítem, añádelo ahí.
- **Voz sin cortes**: `decir()` pone en cola la frase nueva si otra está sonando y ella no ha tocado la pantalla desde entonces; `callar()` descarta la cola. Un juego que cambia de pantalla no debería usar `callar()` salvo al salir.

- **Bingo** (notas de la versión a430faef): el cartón sale ordenado (`cartonesBingo`), `lineaCompleta`/`lineasBingo` dan el premio de la línea (🏅, una vez por partida) y las casillas se reparten en el alto del cartón (`grid-auto-rows: minmax(0,1fr)`, sin `aspect-ratio`). Memoria: tras acertar una pareja ya se puede seguir sin esperar a la voz (antes la prueba de CI fallaba a veces por eso).
- **Notas de 20 dic. (versión 48708487)**: los dibujos de barco de la familia van a lo largo de sus casillas **sin deformarse** (corregido el 22 dic.: antes se estiraban): la imagen guardada es un cuadrado con el barco centrado y se pinta cuadrada, tan ancha como largo es el barco (`.barco-puesto`, `container-type: size`), y girada en vertical; los botones usan el mismo dibujo (`dibujoBarco`). El mar mide su sitio con `cqh` (`.campo-flota`). Álbum con **88 pegatinas** (36 nuevas: ids al final de cada página de `core/coleccion.js`; imágenes `peg-<id>`, orden M de `fotos-privadas/PROMPTS-GEMINI-DIBUJOS.md`). `DIBUJOS_EXTRA` +36 emojis del tablero, el taller y los botones (orden L; `lupa-zoom` y no `lupa`, que ya es 🔍).
- **Tableros como los de toda la vida (22 dic., pedido con fotos)**: `ui/mesa/tableros.js` dibuja en SVG escaleras, oca y parchís (geometría pura y con pruebas en `core/tableros.js`); `recorrido.js` recibe `cfg.dibujar(vertical)` y solo mueve fichas.
  Las fotos eran de juegos comerciales: solo formato, nunca sus dibujos. Si cambian los saltos de `ESCALERAS`, comprueba en una captura que ninguna escalera cruce un tobogán ni tape un icono (los actuales salieron de una búsqueda que lo evita).
  Parchís: 68 casillas, `progreso` 1…64 camino, 65…71 pasillo, 72 meta; estrellas = seguros; 1, 2 o 4 fichas (por defecto 1: con más, la partida es larga). Imágenes `IDS_TABLEROS`, orden R (`fotos-privadas/ORDEN-R-TABLEROS.md`): recibidas la oca y el parchís (`tableros-15.zip`); falta la hoja R3 (`escaleras-*`).
- **Atrapa la fruta, frutas pegadas al borde (nota con foto)**: no se pudo reproducir en Chromium; la foto decía que la tablet no aplicaba `left` en %. Ahora cada columna es una caja `.calle-fruta` y la fruta solo se anima en vertical (`transform`).
  Regla: lo que se anima no lleva su posición horizontal en el mismo elemento.
- **Notas del modo prueba ya resueltas (versión 34d8480e, 23 dic.)**:
  - **La oca se quedó muda y bloqueada**: `core/audio.js` creaba un `Audio` por frase y Chrome tiene un tope de reproductores a la vez (al llegar, los nuevos dan error y no suenan); además, una grabación parada sin avisar dejaba
    esperando para siempre a quien hacía `await decir()`. Ahora hay **un solo reproductor** (`altavoz`) y un vigía: si no avanza en 3 s, se da por acabada y la siguiente estrena reproductor. No crees `new Audio()` por cada sonido, y toda espera de un sonido o una descarga necesita un tope.
  - **Meta con número exacto y rebote** en los tres tableros (oca, escaleras y parchís; en el parchís rebota dentro de su pasillo, `rebota` en `moverParchis`).
  - **Ayuda ❓ de casillas** (`crearAyudaCasillas` en `ui/mesa/comun.js`): cada juego de tablero lleva `casillas: [{ tipo, icono, imagen, texto }]`; sus textos se graban como las reglas y la partida espera mientras está abierta (`await ayuda.cerrada()`). Si cambian los saltos de `OCA` o `ESCALERAS`, revisa estos textos (dicen números).
  - **Atrapa la fruta, más difícil**: `ritmoFruta` (2,4 s en caer, antes 4,6; hasta un 35 % más rápido con la cesta llena), `VELOCIDAD_FRUTA` (tranquila, rápida, muy rápida: opción `velocidad`), cestas de 20 o 30, y la bota o el calcetín paran 3 s a quien los toca (`PAUSA_FRUTA`; 2 s con ventaja). Pedido por la familia: es la única pausa así; no quita frutas.
- **Cuentos animados** (23 dic.; diseño y guion en `docs/disenos/cuentos.md`): «Jugamos en familia» → Aventuras → Cuentos (`irCuentos`) → la librería, donde se eligen por su portada (`ui/cuentos/libreria.js`) → el cuento (`irCuento`, en `app.js`). `core/cuentos.js` (textos numerados, dónde se quedó, juegos del final, voces de la familia; con pruebas),
  `ui/cuentos/motor.js` (WebGL: láminas de 2000×1333, dobleces, cámara, luz, voz y sonidos), `ui/cuentos/caperucita.js` (escenas), `ui/cuentos/index.js` (portada, pausa, juegos), `ui/cuentos/voces.js` (Familia → Sonido y voz) y `styles/cuentos.css`. Láminas y voz en `cuentos/<id>/` (8-11 MB cada uno):
  **ni se instalan ni se adelantan**; al abrir el cuento se guardan en su caché `estrellitas-cuentos-1`, que sobrevive a las versiones: si cambia una lámina o una voz ya publicada, sube el número en `sw.js`.
  - **Leer** = sin voz, ▶ pasa la frase y cada palabra se toca para oírla (las palabras sueltas están en `audio/`; `frasesCuentos`). **Escuchar** = voz con la palabra marcada. Todo lo que espera un toque tiene un tope: si no toca, el cuento la ayuda y sigue. Nada de ruido seguido de ambiente (se oye como un «shhh» en el móvil): sonidos sueltos con silencio entre ellos.
  - **No cambies el orden de las frases** de un cuento publicado: su número es el de la voz y el de las grabaciones de la familia (`voz/<cuento>/<n>` en el almacén `imagenes`: base real, copia de seguridad, nunca al repositorio; no se leen al arrancar). Una frase nueva va al final (así entraron los números, 55-60).
  - **La voz de la familia para Caperucita ya está grabada** (23 dic., las 60 frases): se le entregó en un zip para subirla en Familia → Sonido y voz; nunca al repositorio (`fotos-privadas/voz-caperucita/`).
  - **Elegir página** (🖼️ en la portada; `paginas()` en `ui/cuentos/index.js`): todas abiertas, miniaturas `archivoPagina(cuento, n)` (`tools/cuentos/paginas.mjs`, sacadas de las escenas montadas: ninguna que asuste). `vistas` = las ya contadas de esta vez: el cuento solo cuenta como acabado
    con todas vistas, en el orden que sea; si salta al final, brillan las que faltan.
  - **Pegatinas de los cuentos** (`PAGINA_CUENTOS` en `core/cuentos.js`): tres por cuento, al acabarlo una, dos y tres veces; salen de `veces`, no se guardan aparte (no cambies su orden). Dibujos `peg-<n>.webp` (`tools/cuentos/pegatinas.py`). La familia no quiere grabar la voz dentro de la app: manda los audios y se cortan aquí.
  - **Fondos que son otro con la casa distinta** (Los tres cerditos): en `cajas.json`, `{ de, caja }`; solo se descarga el trozo y `cargaImagen` lo pone sobre su base (`IGUAL` en `cerditos.py`). Pasarlos a AVIF ahorraba solo un 17 % a igual calidad: no compensa.
  - **Al recortar un personaje**, compáralo con su lámina entero (brazos, colita): verde sobre verde, el recorte automático se comió un brazo del Mediano (nota de la familia; hay prueba). `JUSTO_SI` en `cerditos.py` añade a mano lo que falte.
  - `estado/cuentos` = `{ <id>: { escena, veces, vistas } }`. Un cuento empezado se acaba aunque se agote el tiempo del día. En las pruebas, `motor.prisa(14)` lo pasa deprisa.
  - **Los tres cerditos** (`ui/cuentos/cerditos.js`, guion en `docs/disenos/tres-cerditos.md`): 58 frases, 10 escenas. Los personajes se dibujan con `fig(e, id, quien, …)` y su tabla `F` (pies, cabeza, boca, pecho, lo que se mueve; medidas sobre las láminas);
    `reparte` = llevar cosas a su sitio, `infla` = la barriga del lobo. Todo con ayuda automática. Los fondos medio hechos acaban en `-fondo`. Objetos (`o-*`) de las hojas O-1 y O-2 y portada T-1, ya puestas; `o-tocho` es el ladrillo ya colocado en el muro (plano, de la lámina: el de Gemini va en diagonal). Tras recortar objetos con `cerditos.py … o`, junta `cajas-o.json` en `cajas.json` o salen deformados.
    La voz de la familia ya está grabada (23 dic., las 58 frases) y entregada en un zip: nunca al repositorio (`fotos-privadas/voz-cerditos/`).
  - En Familia → Sonido y voz se elige primero el cuento (`data-voces-de`) y luego se suben sus grabaciones.
  - Cuento nuevo: láminas → recortes (`tools/cuentos/recorta2.py` y `retoca.py`, o `cerditos.py` como modelo), `voz.py` (con un JSON de frases), `laminas.py` (tapa, miniaturas y caras: su entrada en `CUENTO`), `pegatinas.py`, `paginas.mjs` y `aplica.mjs`; para verlo en Chrome sin la app, `node tools/cuentos/app/monta.mjs <cuento> <salida.html> [voces de la familia]` (todos los cuentos, con sus casas 3D y el micrófono); una entrada en `CUENTOS` (con sus `iconos`): la librería lo enseña sola. La portada es `tapa.webp`, **vertical 3:4** (`tapa-fondo.webp` = sus colores borrosos), y se ve siempre entera, sin estirar ni recortar (hay prueba). Fondo de la librería: `cuentos/libreria/fondo.webp` (orden X, dentro de la app; si la familia sube `fondo-cuentos`, manda el suyo).
- **El gato con botas (24 dic., tercer cuento de la librería)**: 62 frases, 10 escenas en `ui/cuentos/gato.js`, recortes con `tools/cuentos/gato.py` (siluetas a mano en `TRAZO`; `COSE` = zonas donde manda el recorte automático). Sale con la voz de la app; la de la familia ya está grabada (24 dic., las 62 frases) y entregada en un zip: nunca al repositorio (`fotos-privadas/voz-gato/`). **Con esto los cuentos quedan cerrados de momento** (lo pide la familia): ahora, el juego del Reino. El león no sale en las páginas ni en las miniaturas.
  Lo común a los cuentos está en `ui/cuentos/figuras.js` (`crearFig`, `reparte`, `pulsa`, `crearCamino`…): si se toca, hay que volver a mirar también Los tres cerditos.
  **Sorpresas**: `e.sor = [[x, y, radio, hacer], …]` (con `gracia` y `salto`): hacen gracia al tocarlas, no cambian el cuento y nunca hacen falta para seguir. Están en todas las escenas de los tres cuentos (al menos 3 por escena, de radio 60 o más y dentro de la lámina: hay prueba). La ayuda automática no debe retrasarse porque toque otra cosa: el tiempo de espera solo vuelve a empezar si de verdad ha avanzado.
- **Cuentos, después del PR #45 (24 dic.)**: la librería enseña 6 por página (`.pagina-estante`, flechas; primero el que está a medias); Familia → Copias → «Cuentos descargados» (`ui/cuentos/descargas.js`, `borrarDescarga` en `core/cuentos.js`: deja la tapa y las pegatinas, y no toca lo guardado).
  Un dibujo de cuento ya publicado que se corrige **cambia de nombre** (la caché de cuentos no mira la versión): `peg-2b.webp` de Caperucita (`dibujosPeg`).
- **Prueba del Reino en profundidad (24 dic., sin aprobar)**: `tools/reino/` = un paseo suelto de un minuto, con la princesa de espaldas por un camino (como los juegos lineales hacia delante) y dos pruebas que cortan el paso; no está en la app. Se monta con `recorta.py` (dibujos provisionales, sacados de `fotos-privadas/`: nunca al repositorio) y `monta.mjs`.
  Compara dos maneras de andar: con el dedo puesto o sola. Si gusta: orden AA de Gemini (princesa de espaldas y Jardín) y pasarlo al Reino **sin perder las 24 pruebas, la dificultad ni `estado/reino`**.
  **Aprobado (24 dic.)**: se anda **con el dedo puesto** (sin «anda sola»); en la tablet, 59 imágenes por segundo y 0,2 % de tirones a nitidez 1,5. Se hace primero **solo el Jardín** (melodía, cruce de caminos, escondite, melodía con las flores cambiando de sitio; sorpresas: setas trampolín, topo, conejito secreto que luego acompaña), con unos 20 s de camino entre pruebas; el Reino actual sigue mientras tanto.
  **La princesa es ella** (su avatar vestido de princesa, de espaldas): sus imágenes van a la tablet por Mis imágenes, **nunca al repositorio**; sin ellas, una princesa dibujada. Lo demás (jardín, flores, animales) es inventado y puede ir dentro de la app, como en los cuentos. Orden AA: `fotos-privadas/ORDEN-AA-REINO-JARDIN.md` (16 imágenes).
  Recibidas las tandas 1 y 2 (24 dic.): la princesa se separa en piezas con `tools/reino/princesa.py` y el cielo y el suelo se preparan con `jardin.py`. El castillo bueno es el de tejados de tulipán (el primero se parecía al de los parques de Disney).
  **El suelo se tiene que ver siempre** (nota de la familia: estrellas que flotaban): nada de cuestas que escondan el camino; `node tools/reino/cuesta.mjs` lo mide, y la malla se pinta de lejos a cerca.
  Recibidas también las tandas 3 y 4 (AA-7…AA-12: todo lo que hay a los lados y en el camino; valen todas). Todo lo de los lados hace una gracia al tocarlo (`GRACIA` en `paseo.js`), y las setas trampolín lanzan a la princesa. La seta rota de la AA-10 no se usa: se aplasta la buena.
  **Orden AA completa** (tanda 5 recibida el 24 dic.). El Jardín entero ya se juega en `tools/reino/paseo.js` (pasará a la app con las demás zonas): melodía → tres cruces con cartel (contar, comparar, «no tiene») → escondite de memoria → melodía con flores que cambian de sitio → joya → castillo.
  Los botones 1-4 de su portada saltan a cada prueba (son para el adulto). El camino se parte en dos con `B(z)`, igual en el dibujo (GLSL) y en los toques (JS). Al contar o comparar, los dibujos de las dos flechas miden lo mismo.
  **Aprobado para el Jardín y para todos los sitios siguientes del Reino**: (1) un túnel o paso cubierto que ella cruza, (2) ramas, hojas o lo que toque pasando muy cerca de la cámara, (3) entrar al sitio siguiente con la cámara cruzando su puerta.
  En las pruebas la princesa se pone donde no tapa nada (`mira(z, y, x, p)`).
  **Jardín entero probado por la familia en la tablet (24 dic.)**: 60 imágenes por segundo a nitidez 1,5. Todo bien salvo la última melodía, difícil para ella: ahora son 3 y 4 notas más despacio, un solo cambio de flores, y tras un fallo ya no se mueven. **El Reino nuevo pasa a la app todo de golpe**, con todas las zonas acabadas (decidido por la familia: pueden querer cambiar algo de las anteriores); hasta entonces, el Reino publicado sigue igual.
- **El Reino completo, rediseñado y aprobado (24 dic.)**: `docs/disenos/reino-viaje.md` (7 zonas seguidas, historia de la bruja Penumbra, persecuciones, plataformas, miedo, jefes, guardado). El Jardín se queda como está (tutorial).
  Las transiciones y los momentos importantes son **escenas de película, como en los cuentos**. Se hace zona a zona. Ahora: zona 2, `docs/disenos/reino-palacio.md`; orden de Gemini **AB** (`fotos-privadas/ORDEN-AB-PALACIO.md`, 19 imágenes en 5 tandas), entregada y esperando a la familia. Próxima letra: AD.
  **Pedido por la familia**: cada prueba del Reino es un juego didáctico que ella ya conoce de la app, con la estética de la zona (tabla en `reino-viaje.md`), y el final es cerrado pero deja la puerta abierta a otras aventuras. Guion del Palacio aprobado. Sonidos hechos con Web Audio.
  **Voces del Reino**: las graba la familia y se disfrazan aquí con `tools/reino/voces.py` (Penumbra, gigante, ratón, fantasma, metal; la narradora no se toca). Frases del Palacio: `fotos-privadas/VOCES-PALACIO.md`.
  Las grabaciones van a la tablet, nunca al repositorio; sin ellas, la voz de la app con el mismo disfraz. **Voces elegidas por la familia (25 dic., en todas las zonas)**: Penumbra `penumbra-4` (vieja y clara), fantasmas `fantasma-2`, ratones `raton-2`, topo `topo`. Regla: el disfraz no puede impedir que se entienda la frase; se comprueba transcribiéndola.
  **Palacio entero probado y aprobado por la familia (25 dic.)**, con las voces de antes.
  **Eficiencia (pedido por la familia, para el juego y para toda la app)**: topes por zona en `reino-viaje.md` (6 MB de descarga, 120 MB en la gráfica, 0 en instalación y arranque); se mide antes de entregar cada zona.
- **Bosque (zona 3), guion aprobado (25 dic.)**: `docs/disenos/reino-bosque.md`, con todas las frases numeradas. Decidido por la familia: **araña lo más temible posible** (nunca se vuelve graciosa), **lobos de sombra con mucha tensión**, **unicornio imponente y hermoso, no infantil**, y **zorro de estrellas de seis colas** (se pidieron nueve; con seis le vale).
  La familia mandó como idea un dibujo de otra persona de un personaje de *Naruto*: ni se copia, ni va al repositorio, ni se adjunta a Gemini; el zorro es diseño propio. Orden **AF** (`fotos-privadas/ORDEN-AF-BOSQUE.md`, 26 imágenes en 6 tandas) entregada el 25 dic. Hojas en `fotos-privadas/reino-bosque/`; guion de voces en `fotos-privadas/VOCES-BOSQUE.md`.
  Tanda 1 recibida, valen las cuatro. Al recortar: a la araña quitarle dos ojos pequeños (tiene diez) y rehacer las patas de atrás, que vienen claras; al zorro añadirle colas (4 al saltar, 5 al correr) para que siempre sean seis; al unicornio, limpiar la sombra entre las patas de atrás; el humo de los lobos es semitransparente. Tanda 2 recibida: valen todas, pero en la AF-5 el galope sale de tres cuartos y no desde detrás: pedida la **AF-5 bis** (la AF-5 sirve para las escenas de película).
  Al recortar la tanda 2: quitar las riendas a la princesa de frente (el unicornio no lleva), el tobogán de piedra de la que baja sentada, y las gotas y rayitas de movimiento sueltas (búho, lobito, princesa mojada); el asiento gris del ogro se pinta como roca. **AF-5 bis** y tanda 3 recibidas: valen las seis (en la AF-5 bis la crin cae a un lado en los dos galopes y al otro en el salto: voltear el salto).
  Al preparar la tanda 3: suelo y agua casi se repiten, pero la unión se nota: quitar unos 30 px por borde y fundir una franja; el camino del suelo ocupa un 35 % (no la mitad): se ajusta en la malla. En la luna del fondo, borrar un circulito y las estrellas pintadas encima. A las setas y flores que brillan se les quita el halo pintado (lo pone la app); a los árboles, los huecos entre ramas y el del musgo.
  Tanda 4 recibida: valen las cuatro. Al recortar: los troncos del pantano (AF-16) vienen en diagonal: girarlos unos 18° y quitarles el agua pintada (igual al nenúfar, los juncos y el arbolito); la pasarela viene con perspectiva: enderezar los tablones para ponerlos en el suelo de verdad, y los postes con cuerda, aparte. Quitar el hueco del asa del cesto, de la cuerda de la campanita, del arco y de la cueva; el humo y el remolino (AF-17) son semitransparentes.
  Tanda 5 recibida: valen las cuatro. Las velas apagadas y encendidas coinciden (las llamas, aparte) y las rayitas son quince (cuatro y una que las cruza, tres veces). Las setas no van en orden: cambiar de sitio la 3.ª y la 4.ª. Bordes claros en AF-19 y AF-21: recortar unos 30 px. A la mantita y al nido, encogerlos al ponerlos. Tanda 6 recibida (AF-22…AF-26, valen las cinco): **orden AF completa**. La noche y el amanecer del acantilado coinciden al píxel: basta fundir una en otra. Al recortar: huecos entre las cuerdas y rotos de las velas del barco, el blanco de la ventanita del catalejo.
  **El barco pirata va solo en su imagen (AF-25; las cosas de la playa, en la AF-26)**: la familia lo quiere enorme, realista, con velas negras rotas y la proa muy detallada («súper importante»). Sus dos fotos de ejemplo (una, de una película) son solo la idea: ni se copian, ni van a Gemini, ni al repositorio. Es el mismo barco de la Bahía (zona 4): las velas, los faroles y la bandera se separan para que se muevan.
  **Voces del Bosque grabadas (25 dic.)**: las 102 (`n1…n98`, donde n81-n90 = una…diez y n91-n96 = uno, once…quince; `pen-1`, `pen-2`, `ogro-1`, `ogro-2` = ronquido), cortadas y niveladas en `fotos-privadas/voz-bosque/lista/` (1,7 MB; nunca al repositorio); `corta5.py` las rehace. Ogro: elegida por la familia la `ogro-1`.
  Final aprobado: baja por el arcoíris a una cala, junto al barco, y la Bahía Pirata empieza ahí (playa → bote → barco). La joya 2 es **naranja** (`reino-joya-2`): los colores de las joyas ya están fijados.
  La niña a caballo se dibuja aparte del unicornio, para que él pueda ir en el repositorio. Se reutilizan del Jardín el erizo, la rana y la ardilla.
- **Idea de la familia (24 dic.)**: zona de escritura en el taller, con las letras y palabras que ella elija (papá, mamá, abuelito… por su imagen). Está en Pendiente del README; **recuérdala cuando lleguen los trazos de su clase**. Los nombres y las fotos de la familia, solo en la tablet.
- **Palacio (zona 2), montándose (24 dic.)**: orden AB completa (AB-1…AB-19: Penumbra, Tizón, la princesa, pared, suelo, techo, vestíbulo, muebles, retratos, obstáculos, puertas, armadura gigante, ratones, bola y lámparas; valen todas; los fantasmas buenos son los de la **AB-15 bis**, sábanas con remiendos: los de la AB-15 no se usan, que se parecían a uno famoso de dibujos animados; en `fotos-privadas/reino-palacio/`).
  Al prepararlas: el techo (AB-7) viene con perspectiva y se endereza con `cv2.getPerspectiveTransform` (centros de los cruces de vigas, en 2000 px: 499,407 · 1506,407 · 1364,1687 · 644,1687); a la pared (AB-5) se le quitan 52 px de arriba y 38 de abajo (techo y suelo pintados); los tres se repiten sin que se note la unión (comprobado).
  El vestíbulo (AB-8) es una lámina entera, como en los cuentos: Penumbra sale en el balcón, delante de la ventana, y hace falta una copia con las velas de la lámpara apagadas; no tiene arco al pasillo (se entra por una puerta de un lado).
  Tanda 3: girar la alfombra enrollada unos 16° (viene en diagonal y tiene que cruzar el pasillo); los libros son altos para saltarlos (a los lados; se saltan la maleta y la alfombra); la telaraña es entera (media fuera de la esquina, y aclarar el hilo marrón); al agujero, solo el aro de piedra; quitar el blanco entre las cuerdas del arpa y del arco; el reloj no tiene agujas (se pintan y se mueven aquí); las pupilas de los retratos se separan de los ojos. **El retrato de las gemelas serias se queda** (decidido por la familia): al iluminarlas se echan a reír.
  Tanda 4: la lámpara encendida y la apagada (AB-16) son iguales y del mismo tamaño: se borra la pintada en el vestíbulo y se cuelga esta, que se balancea; a la bola y a los zapatos se les quita la sombra del suelo; el escudo de la armadura gigante tapa un brazo: los golpes con nombre van al otro lado; quitar las rayitas de movimiento de la armadura que estornuda. Fantasmas: se recortan por su contorno azul (blanco sobre blanco), se quita la raya vertical del que se asoma (la tapa la cortina) y sus ojos se encienden aparte.
  Tanda 5: el tobogán y el bosque tienen los bordes algo claros (recortar unos 30 px por lado); en la AB-19, quitar los huecos de asas, llave, arco del violín y paraguas para que la sombra se reconozca.
  **Hecho: la escena de la puerta y el pasillo** (`tools/reino/palacio.js`, `palacio.html`; lo común a las zonas, en `comun.js`). Se prepara con `palacio.py <hojas> <salida> <salida de ella>` (lo de ella, nunca al repositorio) y se monta con `monta.mjs <dibujos> <voces> <salida.html> <ella> palacio`.
  Lo oscuro se calcula en la gráfica (`LUZ`, hasta 5 luces) y nunca es negro del todo. La escena usa coordenadas de la lámina (1000×667): las bandas negras tapan un 11 % arriba y otro abajo, y hay que mirarla también en vertical. `empieza()` no acaba hasta el final del paseo: en las pruebas, no esperarla.
  **Probado por la familia en la tablet (24 dic.)**: 60 imágenes por segundo a nitidez 1,5, y gusta. Pidió **frases que digan qué se busca y qué hay que hacer**: hechas en los dos episodios (`manda(frase)` = misión de ahora; las cinco joyas de arriba a la izquierda la repiten y, si se queda parada, se repite sola). Toda zona nueva las lleva.
  **El Jardín ya se une al Palacio** (aprobado): cuatro momentos en `paseo.js` (`elRobo`, Tizón en la farola, `elMiedo`, `elBalcon`; escenas con `pelicula()`), sin tocar sus pruebas. El conejito se queda en la puerta.
  **Habitación secreta** en cada zona (aprobada): quieta, opcional y sin prueba; la del Palacio, en `reino-palacio.md`, espera la orden **AC** (`fotos-privadas/ORDEN-AC-HABITACION-SECRETA.md`, 4 imágenes). Próxima letra: ver más abajo.
  **Prueba 1 del Palacio montada** (cada cosa con su sombra, `palacio-pruebas.js`, delante de `palacio.js`): botones de la portada para ir directo en fácil, normal o difícil. La puerta es un marco (`puerta`) con dos hojas (`hoja-i`, `hoja-d`) y se oscurece mientras juega, para que las cosas resalten. Lo demás del Palacio, más abajo.
  **Palacio entero montado (24 dic., esperando la prueba de la familia en la tablet)**: túnel de las armaduras → ¿qué falta? (lo robaba Tizón) → fantasmas y puerta de la letra → Armadura Gigante → bola de piedra → tobogán y bosque.
  Está partido en **actos** (`ACTOS`, al final de `palacio-final.js`): `monta` crea el estado de un acto y solo carga sus dibujos, soltando los del anterior (unos 70 MB en la gráfica; tope 120). Se montan en este orden: `comun.js`, `cielo.js`, `palacio-pruebas.js`, `palacio.js`, `palacio-tramos.js`, `palacio-cuarto.js`, `palacio-estrellas.js`, `palacio-final.js`.
  Recortes: `recortes.py` (lo común), `palacio.py` y `palacio2.py`. Una zona nueva sigue el mismo reparto en actos.
  Aprendido: un dibujo que se confunde con otra cosa no sirve para memoria ni letras (el espejo parecía un reloj: ahora es una estrella); lo claro sobre un fantasma blanco necesita un halo detrás; en la persecución, nada de obstáculos ni estrellas cerca de ella cuando la pilla la bola.
  En los shaders, nada de leer un dibujo dentro de un `if`/`?:`: deja una raya fina en el borde.
  **Habitación secreta montada (24 dic., esperando la prueba de la familia)**: orden AC recibida entera; `palacio-cuarto.js` (entre `-tramos` y `-final`) y `cuarto.py`. Se entra por la puertecita que queda tras la cortina de «¿qué falta?» (`secreta`): si no la toca en unos 20 s o toca la grande, la historia sigue.
  **Palacio entero probado por la familia (24 dic.)**: 56 imágenes por segundo, 0,3 % de tirones, nitidez 1,5. Gusta, sobre todo la bola. La puertecita les pasó desapercibida: ahora la cámara va a ella, llaman desde dentro y suena la nana (lo escondido tiene que avisar, no solo estar).
  **Para qué valen las estrellas del Reino (aprobado por la familia el 24 dic.; montado en el Palacio y en el Jardín)**: lo común (bolsa, botón, destello, cielo, láminas y nana) está en `tools/reino/cielo.js`; cada zona pone su `CIELO` (constelación, coste, a qué alcanza el destello) en `<zona>-estrellas.js`. Cada 25 (`LLENA`) cargan la Varita: botón abajo a la izquierda y destello que enciende velas, hace reír a los retratos, atrae estrellas y aleja la bola.
  Al caer en el bosque vuelan al cielo (`cielo(v)`) y encienden la constelación del gato (`GATO`, 16 estrellas de `COSTE` = 14 cada una; una partida andando recto da unas 144, así que sale entero a la segunda o si busca bien). Entera, el gato baja, la acompaña por los pasillos y caza las que se le escapan.
  Reglas: nunca se pierden (se guardan de una partida a otra; en la prueba, en `localStorage`; en la app, en `estado/reino`, solo añadiendo), nunca cierran el paso y no son las estrellas de la app. En el final del viaje, el cielo encendido es lo que cura a Penumbra. Una constelación por zona.
  **Los animales de estrellas pasan a la zona siguiente (aprobado, 25 dic.)**: `tools/reino/animales.js` (`ANIMALES`, `quien()`). Solo la sigue uno: el de esta zona si ya lo tiene; si no, el de la anterior, que vuelve al cielo de un salto cuando baja el de aquí. En el final del viaje bajan todos.
  Una zona nueva pone en su `CIELO` `animal` y `antes`, y añade el suyo a `ANIMALES`. Botón 🐇 en la portada del Palacio para probarlo (los dos HTML de prueba pueden no compartir memoria).
  **Jardín y Palacio, cerrados (25 dic.)**: dibujos en `tools/reino/dibujos/<zona>/` (inventados; no se publican, `tools/` no va a `_site`); las voces de la familia y las piezas de ella, solo en `fotos-privadas/copia-reino/` y en un zip que guarda la familia (`copia-reino-jardin-y-palacio.zip`).
  Se rehacen iguales con `monta.mjs dibujos/<zona> <copia>/<zona>-voz salida.html <copia>/<zona>-ella [palacio]`. Al cerrar cada zona: lo mismo. Si se toca algo común (`comun.js`, `cielo.js`, `animales.js`), volver a jugar también las zonas cerradas.
  Orden **AD** recibida y puesta (`estrellas.py`): el cielo y el gato sentado, de espaldas (la cola va aparte), cazando y dormido (si ella se queda quieta 12 s). Los puntos de `GATO` están medidos sobre la lámina.
  **Estrellas del Jardín (25 dic., esperando la prueba de la familia)**: `paseo-estrellas.js`. Tras la primera melodía las flores le dan la varita (solo la primera vez; `bolsa.vara`); el destello hace florecer lo de los lados. Después de la joya atardece (`hora`, `ponHora` en `paseo.js`: una sola luz que multiplica a todo; lo que brilla solo lleva `emis`)
  y delante del castillo ya es de noche: así enlaza con el Palacio. Constelación: el conejito (18 estrellas de 8; una partida da unas 115 como mucho andando por el centro). Sus dibujos y la varita son los de la orden **AE** (recibida y puesta; `conejo.py`); los puntos de `CONEJO` están medidos sobre `cn-salta`.
  **Voces grabadas por la familia (25 dic.)**: todo el Palacio y todo el Jardín, cortadas y disfrazadas en `fotos-privadas/voz-palacio/` (nunca al repositorio); van a 40 kb/s y sin silencio al final, o pesan demasiado. El guion de voces de una zona nueva lleva **todas** sus frases, también las de las pruebas (en el Jardín se olvidaron 33). `bien` y `casi` dicen cosas distintas en cada zona: no se comparten. Texturas 108 MB (tope 120): no añadir más dibujos al Jardín sin partirlo en actos.
  **Horizontal o vertical (nota de la familia: a Penumbra la cortaba por las rodillas y del cuervo solo se veía la cabeza)**: la postura recomendada es la **horizontal**, y en ninguna se puede perder nada importante. En pantalla ancha (7:5 o más) las bandas negras son finas (5 %) y manda el alto (`pelicula()` en `palacio.js`); una lámina en la que se juega se ve entera, con `fondoEntero` a los lados. Toda escena nueva se mira a **1333×700** (la tablet con la barra de Chrome) y a 800×1230, no solo a 1000×600.
  No es un acto: `cuarto(v)` guarda el estado del pasillo y lo devuelve al salir. Es una lámina entera (`f.cuarto`) con las cosas en `CUARTO` (sitio, dónde se pone ella, centro y radio de lo que se toca). La nana (`NANA`) es la canción del final del viaje.
  Con ella parada responden al tocarlos el reloj, el jarrón, la mesita, el arpa, los libros, la cortina y el sillón; los retratos reaccionan a la luz.
  **Tobogán del Palacio, jugable (25 dic., pedido por la familia; esperando su prueba en la tablet)**: `palacio-tobogan.js` (entre `-estrellas` y `-final`) y `tobogan.py`. Canal y túnel en 3D: una sección (`SECCION`) que se repite por el camino `TX`/`TY`, igual en GLSL que en JS; la luz de cada farol se calcula con su distancia de verdad. La piedra, el farol y la raíz (`t-*`) salen de la AB-17, sin su luz pintada; la lámina `tobogan` ya no se usa.
  `s.pintaTodo` = un acto que pinta la pantalla entera a su manera. `ella-tobogan` está ahora también en `palacio-ella` (y limpia de restos grises en las dos zonas): copias privadas nuevas entregadas, `copia-reino-bosque.zip` y `copia-reino-jardin-y-palacio-2.zip` (sustituyen a las de antes).
- **Voces del Reino, dentro del juego (25 dic., dos notas de la familia: «queda como un audio pegado ahí» y «se oye el ambiente del sitio donde grababa»; esperando que lo oiga)**. Causas medidas: el fondo de la habitación quedaba solo 20-25 dB bajo la voz en el Palacio, cada toma tenía otro timbre (hasta 4 dB en los agudos), y las voces iban tan altas que se saturaban.
  Dos pasos, siempre con todas las zonas a la vez para que casen, y **también para las voces de una zona nueva**: `tools/reino/limpia.py` (quita la habitación con un modelo de voz sobre la grabación entera; en susurros, bruja, cuervo y ogro, que el modelo se come, resta solo el fondo: lo decide solo) y `tools/reino/masteriza.py` (timbre, volumen, silencio entre palabras, disfraz y un poco de sala, `SALAS`; opus a 40 kb/s).
  Parten de `fotos-privadas/voz-maestra/` (cortes sin comprimir y `frases.json`: disfraz y toma) y de las grabaciones enteras (`voz-*/grabado/`); nunca al repositorio.
  **Nada de `ConvolverNode` ni de salas calculadas en directo**: se probó y en la tablet la voz sonaba con interferencias (cuesta 25-65 veces más que los efectos). La voz va por el reproductor del navegador (`altavoces` en `comun.js`, dos que se turnan para apagar la frase interrumpida sin cortarla), y su sala ya viene grabada en el archivo.
  La copia privada en uso es `fotos-privadas/copia-reino-4/copia-reino/` (`copia-reino-4.zip`: las tres zonas juntas; sustituye a las anteriores). **A la familia le gusta (26 dic.): voces del Reino aprobadas.** Meter los consejos para grabar en `VOCES-BAHIA.md`.
- **Voces de los cuentos, limpias también (26 dic.)**: `tools/cuentos/voz-familia.py` (las mismas herramientas, desde `fotos-privadas/voz-<cuento>/original/`; salida en `frases-2/`, nunca al repositorio). Entregadas en tres zips (`voz-nueva-<cuento>.zip`, archivos `caperucita-01.mp3`…): se suben en Familia → Sonido y voz y sustituyen a las de antes por su número; no hace falta publicar nada.
  La app sube cada grabación hasta que su trozo más fuerte llega a .33 (`ui/cuentos/motor.js`): los archivos salen ya a ese volumen y sin picos, o al subirla se satura.
- **Bosque (zona 3) entero montado (25 dic., esperando la prueba de la familia en la tablet)**: `tools/reino/bosque.js` (motor de noche, suelo y agua) y `bosque-dibujos|pruebas|tramos|cuarto|estrellas|final.js`; recortes con `bosque.py`. Se monta con `monta.mjs dibujos/bosque <copia>/bosque-voz salida.html <copia>/bosque-ella bosque`.
  Orden de los actos: ojos → ogro → merienda → pedido y caricia → pantano → animales → huellas y árbol secreto → araña → lobos → amanecer, cielo, arcoíris y cala. Unas 225 estrellas por partida; el zorro cuesta 300 (`COSTE` 20 × 15), así sale a la segunda.
  Medido: 6,1 MB de dibujos, 82 MB en la gráfica como mucho. Lo que se toca en el camino se da en `s.toques()`, que se pide al pintar cada imagen (los `tocables` se vacían al empezarla). Lo oscuro sobre oscuro (lobos) lleva detrás un halo azul claro.
  **Probado por la familia (25 dic.)**: 52 imágenes por segundo y 3,6 % de tirones. Siete notas, todas por lo mismo: **nada flota**. Regla para todas las zonas: cada cosa se apoya en algo, cuelga de algo o sale de algo que se ve, con su sombra en el suelo; y lo que se acerca o se aleja saca su tamaño y su sitio de la misma perspectiva (`enElClaro`).
  Arreglado: el unicornio de la merienda, las ramas (salen de su árbol, `PINTA.rama`) y el puente (portal del que cuelgan las cuerdas, postes y cuerdas a los lados; `tramo(…)` pinta una cuerda entre dos puntos). Los árboles se pintan en dos pasadas (`arbolito`): lo tapado no cuesta.
  La portada dice ahora en qué partes hay más tirones (`peores` en `comun.js`). **Orden AG recibida y montada (25 dic.)**: los ocho búhos salen de la diferencia entre la AG-1 y la AG-2 (`posa1…8`), así que casan al píxel con sus ramas (`POSADOS`) y salen volando hacia la cámara; Penumbra, sentada en una rama que nace del árbol de la derecha (`pen-rama`, `pen-rama2`, mismo marco);
  la pared de la cueva (`PARED`) llena la pantalla con su reflejo a los lados y arriba. Esperando que la familia lo pruebe otra vez. En las láminas que se juegan (`cuarto`), en vertical se ven solo unas 300 unidades de ancho al acercar la cámara, y las bandas tapan unas 50 de arriba.
  **Segunda prueba de la familia (25 dic.)**: 57 imágenes por segundo, 1,6 % de tirones (persecución 11 %, pantano 7 %, en difícil). Tres notas, arregladas: los lobos y los lobitos del acantilado se apoyan todos en la hierba (`sit` en `actoLuz`, sitios medidos sobre la lámina `noche`: el suelo empieza en y ≈ 480);
  la joya naranja es la de Gemini (`reino-joya-2`, orden P; **las cinco joyas ya existen en `fotos-privadas/reino/`**: no se piden otra vez ni se dibujan a mano) y ella la sostiene en la mano; el catalejo sale de un ojo de buey empotrado en el casco (`empotra` en `bosque.py`; `casco` = el mismo casco con más detalle, para cuando la cámara se acerca). La Bahía reutiliza `barco`, `casco` y `catalejo`.
  Persecución y pantano se pintan a nitidez 1,2 y 1,25 (`LIGERA` en `bosque.js`); al salir vuelve la de antes. Esperando que la familia lo confirme en la tablet para cerrar la zona.
  Copia privada entregada a la familia el 25 dic. (`copia-reino-bosque.zip`; comprobado: de ella sale el mismo archivo). Si se cambia una voz o un dibujo de ella, hay que darla otra vez.
- **Bahía Pirata (zona 4), guion en borrador (25 dic.)**: `docs/disenos/reino-bahia.md`, esperando los cambios de la familia. Capitán Marrajo (ancla por mano; la joya azul entre las costillas), piratas que la luna vuelve esqueletos porque Penumbra les quitó el miedo. Pruebas elegidas por la familia: bote torcido (peso), disfraz **más la contraseña de sílabas** (vestirse solo era fácil para ella), Tres Dientes se desmonta (huesos) y cañón de tinta (recta numérica).
  Nada de parecerse a la película conocida de piratas esqueleto. Al aprobarlo: corregir `reino-viaje.md`, el resto de la orden de Gemini y el guion de voces.
  **Personajes: ni princesa ni enemigos en 3D completo** (preguntado por la familia, 25 dic.): dibujos con más vistas, piezas que se mueven y luz por lados; en 3D de verdad, solo objetos rígidos (ancla, cañón, bote, barriles). Antes de dibujar la zona, **prueba suelta de Marrajo** en la cubierta: anda hacia la cámara, gira la cabeza y la luna lo vuelve esqueleto; si sabe a poco, se compara con uno en 3D completo.
  Orden **AH** entregada (`fotos-privadas/ORDEN-AH-MARRAJO.md`, 7 imágenes en 2 tandas; primero solo la AH-1). El brazo del ancla se dibuja con la argolla vacía: el ancla va aparte. Humano y esqueleto tienen que coincidir en silueta. Orden AI, más abajo.
  **Orden AH recibida entera (25 dic.) y prueba suelta montada, esperando que la familia la pruebe en la tablet**: `tools/reino/marrajo.py` (recortes), `marrajo.js`, `marrajo.html`; dibujos en `tools/reino/dibujos/marrajo/` (1,3 MB). Se monta con `node tools/reino/monta-marrajo.mjs tools/reino/dibujos/marrajo salida.html`.
  Hombre y esqueleto coinciden al 98 %: llevan el mismo despiece y un mapa de luna (`luna()` en el shader) dice en cada punto cuál se ve; el dedo mueve un círculo de luna. Cada pieza es una malla con relieve (`z` en `marrajo.json`) que se dobla en JS, con normales para la luz. El ancla es un modelo 3D con cadena de puntos con peso (Verlet).
  Fallos de las hojas: en AH-3 y AH-4 la primera vista salió de frente (no hay tres cuartos por delante) y en la de perfil el brazo es el bueno (el izquierdo, el que queda más cerca), pero acaba en mano y no en argolla.
  **La familia elige a Marrajo así, dibujado con relieve (25 dic.)**: nada de compararlo con uno en 3D completo; los demás piratas se hacen igual. Orden **AI** entregada (`fotos-privadas/ORDEN-AI-MARRAJO-GIRO.md`: tres cuartos y perfil, de hombre y de esqueleto). Se da la vuelta siempre por el mismo lado (mirando a la izquierda de la imagen).
  **Orden AI recibida entera (25 dic.), valen las cuatro** (`fotos-privadas/reino-bahia/AI-1…4.jpg`): ya está el giro completo (frente AH-1/2, tres cuartos AI-1/2, perfil AI-3/4; tres cuartos por detrás y espaldas, de la AH-3/4). Hombre y esqueleto coinciden al 99,5 %.
  Al montarlo: igualar la altura entre vistas (van de 2001 a 2113 px) y que el esqueleto sea el mismo en todas: **con melena gris y pendiente** (los lleva en la AI; en la AH-2, AH-4 y AH-5 no: se ponen con el pelo del hombre pasado a gris) y **sin bigote** (solo lo tiene la AI-2: se quita). En el perfil, borrar la sombra pintada bajo la argolla.
  **Guion revisado con la familia (25 dic.)**, con tres cambios: la cueva del bote se ve desde la primera escena (en las rocas de la derecha de la cala: la lámina nueva, AJ-24, sustituye también a la del final del Bosque);
  **la luna convierte en hueso solo el trozo de cuerpo al que le da** (para ser esqueleto entero tiene que darle de lleno: cubierta o columna de la escotilla); y la prueba del jefe está contada paso a paso (once calles que se alejan). Marrajo se esconde **detrás de una vela negra que cae de su verga** (la familia la prefirió a la niebla; tres rondas, tres velas), y la familia pide que se vea **real**: caída de la tela con peso, cañón por un raíl, mecha que se consume, retroceso y humo (detalle en el guion; sin fogonazo que llene la pantalla). La persecución se analiza con la prueba general: no darla por cerrada.
  Orden **AJ** entregada (`fotos-privadas/ORDEN-AJ-BAHIA.md`, 53 imágenes en 10 tandas; primero solo la AJ-1; **tanda 6 bis, AJ-50…53, añadida el 26 dic.: el barco por detrás y de perfil, y la cubierta hacia la proa, de noche y al amanecer**, que solo lo teníamos por delante; la vista desde lo alto de los palos espera a decidir la persecución; las AJ-47, 48 y 49 van en la tanda 8, con la AJ-43; la AJ-48, fuego y humo, sobre fondo negro): personajes muy detallados e imponentes, con un toque divertido (pedido por la familia). Son siete piratas: Marrajo, la Zurda, Tres Dientes, Mecha, doña Marea, Bigotes y Largo (los tres últimos no hablan). Próxima letra: AK. No se monta nada hasta que lleguen los dibujos.
  Tanda 1 recibida (`fotos-privadas/reino-bahia/AJ-1…8.jpg`): valen siete. Los huesos caen dentro de la persona (menos del 0,3 % fuera) en la Zurda, Tres Dientes, doña Marea, Bigotes y Largo. **La AJ-6 (Mecha, esqueleto) no vale**: salió más estrecho, con otra ropa y otra postura (un 5-10 % fuera); **la buena es la `AJ-6bis.jpg`**, calcada de la AJ-5 (recibida el 25 dic.): **tanda 1 completa**. Para la AJ-10 se adjunta la AJ-6 bis, no la AJ-6. Si otra pareja no encaja: conversación nueva, la persona como primera imagen y «edita, es un calco, cambia solo la piel por hueso».
  Al recortar: a la calavera de Tres Dientes dejarle solo tres dientes (salió con casi todos); el humo del sombrero de Mecha se quita (lo pone la app); huecos blancos entre las costillas de Tres Dientes, en el asa de la taza y entre las llaves de la Zurda. Falta el guion de voces (129 frases y los números).
  Tanda 2 recibida (AJ-9…AJ-14): valen las seis. Las caras y sus calaveras coinciden (menos del 0,6 % fuera; al cocinero solo se le van las orejas). Al recortar: a Tres Dientes dejarle tres dientes también en la AJ-10 y la AJ-11; sus huesos (AJ-11) se tocan en cuello, hombros, caderas, rodillas y tobillos: separarlos a mano por ahí.
  Clavo vivo no lleva el pañuelito en la postura de lado ni volando (se le pone el del esqueleto), y vivo y esqueleto no son calco (cola y patas distintas): cambia entero al cruzar la luna, con plumas que saltan, no a trozos. Quitarle la rayita del suelo. A Pulgas: quitar el segundo catalejo de la espalda en la 5, las rayitas en la 4 y la 6, y pintarle un bolsillo bajo el imperdible (el guion habla del bolsillo). A Marrajo asustado, quitar las rayitas de temblar.
  Tanda 3 recibida (AJ-15…AJ-20): valen las seis. El pulpo serio y el colorado son calco (se funde uno en otro), igual que la ballena despierta y la dormida. Al recortar: huecos blancos bajo los brazos del pulpo y en la barandilla, y dentro del rizo del tentáculo 3; los tentáculos vienen más rosados que el cuerpo: igualarles el color. Al ojo (AJ-18) recortarle los bordes claros.
  A la ballena que salta, ponerle el ojo dorado (salió oscuro). A la aleta, quitarle la raya del agua; las gotas de tinta del calamar, aparte. El chorro de estrellas es semitransparente.
  Tandas 4 y 5 recibidas (AJ-21…AJ-29): valen las nueve. La cala rosa y la de día coinciden al píxel (se funde una en otra). Al recortar: en la AJ-22, los barriles 1 y 2 tienen los pies iguales: además andan de lado (lo vio la familia) y ella va hacia delante: **en el paseo no se usan**; se pone el barril sin pies (3) sobre las piernas de espaldas que ya tiene (`ella-pierna`, `ella-suela`, comprobado: encaja y no hay que pedir nada). Los de lado, solo para una escena de película vista de costado. Quitar las rayitas de temblar; en la AJ-21, los ojos de la mareada (6) vienen claros: ponérselos marrón oscuro como en las demás. Huecos blancos: pañuelos, cinta del parche, aro, costillas del barco hundido, redes, cadenas de la balanza, boca de la cueva.
  La arena (AJ-26) se repite hacia arriba, pero se nota la unión: fundir una franja; las algas quedan cortadas en los lados: taparlas con el borde de la playa. En la cueva (AJ-28), borrar un garabato en el cielo de la salida; el muelle sube hacia la derecha: las cosas se apoyan siguiendo esa cuesta. El bote (AJ-29) se ve un poco desde arriba y no de perfil justo: mejor, porque la carga va dentro (separar el costado de delante para que la tape). Balanza: separar brazo y platos para que se muevan.
  Tandas 6 y 6 bis recibidas (AJ-30…35 y AJ-50…53): valen las diez. Los dos mares (AJ-30/31) y las dos cubiertas hacia la proa (AJ-52/53) coinciden al píxel: se funde uno en otro. Los mares llevan los bordes laterales claros: recortar unos 30 px.
  El agua (AJ-32) viene con olas y algo de perspectiva, no plana, pero puesta en el suelo 3D queda bien (probado): quitar 90 px por borde y fundir una franja de 200; borrar el garabato de abajo a la derecha. Las tablas (AJ-33) se repiten bien; solo falta pintar la junta oscura entre la última fila y la primera.
  Al recortar: en la AJ-34, huecos de la red, del asa del cubo, de la argolla, del farol y del espejo; quitar las rayitas del mantel y el charco del chorro (cae al mar), y los cerrojos sin su trozo de madera. En la AJ-35, la mirilla lleva cuatro barrotes: los ojos de la Zurda van detrás.
  En la AJ-51 las volutas doradas de la proa parecen «T2S»: tapar con los caballitos de mar de la AF-25; rellenar el hueco blanco entre el casco y el timón. En la AJ-50, la calavera de la bandera es otra: poner la de la AF-25. El fondo del casco va bajo el agua. En la AJ-52 el palo da sombra hacia nosotros, como si la luna estuviera delante: aclararla. La niebla de la AJ-53 la pone la app.
- **Mar Profundo (zona 5), guion en borrador (26 dic.)**: `docs/disenos/reino-mar.md`, esperando los cambios de la familia. Sustituye a la Torre de la Llave (se parecía al Palacio); el id `torre` no cambia. Elegido por la familia: debajo del mar, traje de buzo del barco, montada en una mantarraya, tiburón y zona oscura.
  Cambia también el final de la Bahía (escena 7: a Penumbra se le cae la joya amarilla): sus voces son ahora 134. La AJ-46 ya no se pide. Al aprobarlo: orden **AK**, empezando solo por la mantarraya para una prueba suelta de volar por el agua con el dedo. El final del viaje (apagar las lámparas) es una propuesta en `reino-viaje.md`.
  Bahía, tanda 7 recibida (AJ-36…42): valen las siete. Al recortar: en la viga (AJ-40), **quitar el lazo colgado de la derecha, que parece una horca**, y a la escalera, el trozo de techo; huecos blancos de redes, hamacas, peldaños, asa de la jarra, patas de la mesa y farolillo.
  En el pergamino (AJ-42), poner siete firmas (salieron cinco o seis) y cambiar la estrella de rayas cruzadas por una de cinco puntas normal. En el comedor (AJ-37), que la luna se vea por el ojo de buey cuando entra el rayo (viene con el sol recién puesto). En la cocina (AJ-39), el rayo está pintado: Tres Dientes necesita otro igual por delante para quedar dentro.
  La mesa (AJ-38) se alarga hacia el fondo y sus velas van aparte; el vapor de la sopa lo pone la app. El escondite (AJ-41): recortar unos 40 px de borde claro; los ocho tarros del estante se quedan pequeños para tocarlos: acercar la cámara al estante.
  **Primero se acaba la Bahía** (pedido por la familia, 26 dic.); el Mar Profundo espera. Faltan nueve imágenes: tandas 8 (AJ-43, 47, 48, 49), 9 (AJ-44, 45) y la nueva tanda 10 (AJ-54 Penumbra asustada, AJ-55 traje de buzo, AJ-56 ella de buzo, esta privada). Guion de voces entregado: `fotos-privadas/VOCES-BAHIA.md` (134 frases y «Cero»; 12 audios). Con las de Marrajo, Pulgas, la Zurda y Tres Dientes, dar muestras para que elijan.
  Tanda 8 recibida (AJ-43, 47, 48 y 49): valen las cuatro, recortadas con `tools/reino/canon.py`. Las ruedas del cañón van hacia delante y el raíl cruza de lado a lado: por eso el cañón va **sobre una plataforma cuyas ruedas ruedan por el raíl**, y las suyas sirven para el retroceso. La AJ-48 viene sobre negro (la transparencia sale de su brillo).
  **Prueba suelta del cañón montada (26 dic., esperando la prueba de la familia en la tablet)**: `tools/reino/canon.js|html` y `monta-canon.mjs <dibujos/canon> <dibujos de ella> <voces> <salida.html>` (lo de ella y las voces provisionales, en `fotos-privadas/reino-bahia/canon-ella` y `canon-voz`). Usa la cámara pintada en la lámina de la cubierta (`F`, `OJO`, `HOR`): todo se apoya en ese suelo.
  Las velas son tela con peso (puntos y muelles que solo impiden estirarse) que se rasga desde donde da la bola. Marrajo va plano de momento: en la zona, el de `marrajo.js`. Aprendido: un botón centrado con `translate` no puede hundirse con otro `translate` en `:active` (salta de sitio y el toque se pierde).
  **Cañón probado por la familia (26 dic.)**: 60 imágenes por segundo a nitidez 1,5; animación, mecha, humo y vela, «geniales»: no tocarlos. Lo de averiguar el número se quedaba corto: ahora **cada vela, de una manera** (número, pasos contados, pista: `forma` y `nuevoReto` en `canon.js`), y un reto con placas del 10 al 20 (`e.base`). **Probado y aprobado por la familia (26 dic.): no tocarlo; pasa tal cual a la zona.**
  Sus voces pasan a 156 frases y los números sueltos (`fotos-privadas/VOCES-BAHIA.md`, 13 audios; las nuevas llevan los números N57-N59 y G37-G76: no se cambia ninguno).
  **Bosque, el ogro (nota de la familia, 26 dic.)**: abre un ojo siempre, con ella parada y tensión, y luego pasa por debajo (`despierta` en `bosque-tramos.js`). **Probado y aprobado (26 dic.).**
  Faltan de la Bahía cinco imágenes: tanda 9 (AJ-44, 45) y tanda 10 (AJ-54, 55, 56), y las voces.
- **Pruebas del Reino, mejoradas (26 dic., esperando la prueba de la familia en la tablet y sus voces)**: `tools/reino/nivel.js`, común a las zonas: `escala(id, nivel)` (dificultad que se ajusta sola), `distintas`/`una` (no repetir lo que ya salió) y `cadena` (varias frases seguidas sin pisarse). Reglas en `reino-viaje.md`; la Bahía y las zonas siguientes también las usan.
  Merienda, animales, araña, mesa, letra y cruces preguntan ahora de varias maneras. 62 frases nuevas con la voz de la app: `fotos-privadas/VOCES-MEJORAS.md` (guion y a qué archivo va cada una) y las provisionales en `fotos-privadas/voz-mejoras/<zona>/`. Al grabarlas: `limpia.py` y `masteriza.py`, como siempre.
  Para montar las zonas ahora hay que juntar la carpeta de voces de la copia privada con las provisionales. **Retos secretos aprobados**, para después de la Bahía.
- **Objetos en 3D con Blender (26 dic., esperando la prueba de la familia en la tablet)**: Blender funciona aquí mismo como módulo de Python (`python3 -m venv` y `pip install bpy`, unos 430 MB, fuera del repositorio; no hace falta en el ordenador de la familia). `tools/reino/blender/casco.py` modela el casco de buzo, le pinta el color con sus sombras y su tinta (1024 px) y saca una malla pequeña (`casco.bin`, 20.000 triángulos, 0,4 MB); tarda 45 s.
  La prueba suelta es `tools/reino/casco.js|html` (`monta-casco.mjs <dibujos/casco> <salida.html> [cara de ella]`; su cara, solo en `fotos-privadas/reino-bahia/casco-ella`). La luz se calcula en directo (amanecer o bajo el mar), la tinta de alrededor es el mismo casco un poco más gordo y del revés, y la altura sale de sus puntos más bajos: siempre toca el suelo.
  Sirve para objetos rígidos (casco, ancla, cañón, bote, cofres). Los personajes siguen siendo dibujos con relieve. **Probado (26 dic.): impresiona mucho, pero la familia lo ve con menos detalle que lo que dibuja Gemini.** Por eso, para todo objeto en 3D: la forma, de Blender; la pintura, de Gemini.
  `tools/reino/blender/plantilla.py` saca una hoja de cuatro vistas sin perspectiva (y `vistas.json`, con la medida); Gemini la pinta encima sin mover nada, y luego se proyecta sobre la malla. Casco: orden **AJ-57** (adjuntar `fotos-privadas/reino-bahia/plantilla-casco.png`), antes que la AJ-55, que ya no pide el casco suelto (`adjunta-casco.jpg` ya no se usa).
  **Marrajo andando con movimientos grabados (26 dic., probado y aprobado por la familia)**: el mismo dibujo con relieve, movido por el andar de una persona. `tools/reino/movimiento.py` saca de una grabación (BVH) un paso que se repite (28 KB los tres: `pasos.json`) y `marrajo-anda.js` lo aplica: el pie que pisa queda clavado en el suelo y la pierna se calcula desde él (el andar de antes resbalaba todo el camino).
  Tres maneras: `pesado`, `cojo` (arrastra la pierna del ancla) y `chulo`; se monta con `monta-marrajo.mjs <dibujos> <salida> anda`. No hizo falta Blender. Grabaciones: base de Carnegie Mellon (uso libre, también comercial, según su página, citada en el README de la conversión a BVH de B. Hahne); **al pasar a la app, citarla en `LICENCIAS.md`**.
  **Elegido por la familia (26 dic.): `pesado`, para Marrajo y para los demás piratas**; lo que les importa es que el andar parezca real. A cada pirata, su ritmo, su largo de paso y su balanceo, para que no anden todos a la vez. Al elegir un tramo, comprobar que ande recto y de frente (la primera que se cogió iba de lado).
  Personajes, herramientas miradas: Spine y Rive obligan a meter su programa en la app (no); See-through (separa un dibujo en capas y rellena lo tapado) necesita una tarjeta gráfica de 8 GB o más; lo más útil sería mover a los piratas con huesos de Blender y movimientos grabados de personas, comprobando antes la licencia de cada movimiento. Sin aprobar.
- **Barco pirata en 3D (26 dic., prueba suelta esperando la prueba de la familia en la tablet)**: `tools/reino/barco_dib.py` (pintura, sacada de las láminas de Gemini AF-25, AJ-30…33 y AJ-49…51) → `tools/reino/blender/barco.py` (forma medida sobre el perfil AJ-51; `barco.bin`) → `barco.js|html`, montado con `monta-barco.mjs <dibujos/barco> <salida.html>`.
  Paseo en bote de unos 50 s y vuelta libre con el dedo; noche o amanecer. 91.000 triángulos (se pintan dos veces, por el reflejo en el agua), 58 MB en la gráfica, 3,7 MB de descarga. Falta el dato de fluidez en la tablet.
  Punto flojo: el pulpo visto justo de frente (está hecho con el dibujo de perfil, una mitad reflejada en la otra); si gusta, pedir a Gemini el mascarón de frente (**AJ-58**). La cubierta es solo una tapa: para andar por ella valen las láminas AJ-34, 52 y 53.
  **Probado (26 dic.): «impresionante», pero el detalle se ve suave.** Causa medida: 42 puntos de dibujo por metro, y al pasar a su lado hacen falta más de 100. Orden **AJ-58…65** entregada (`fotos-privadas/AJ-58-BARCO-3D.md`, adjuntos en `adjuntas-barco-3d.zip`): cuatro calcos del barco por trozos (`barco_trozos.py`; dónde cae cada uno, en `vistas-barco.json`), el pulpo de frente, y la ballena, el bote y el cofre en vistas planas para hacerlos en 3D. Con los trozos, unos 110 MB en la gráfica: soltar lo que no se vea. Próximo número libre: AJ-66.
  La familia quiere llevar el 3D al resto (escenarios, objetos, animales; personajes, dibujo con relieve). **Ya se puede hacer sin dibujos nuevos**: entrar en la cocina o en el rincón de Pulgas (AJ-36, 39, 41 sobre una habitación sencilla), los tentáculos del pulpo gigante (AJ-15…18) y el cañón (AJ-43 trae frente, lado y encima). Falta el dato de fluidez del barco en la tablet.
- **Cocina del barco en 3D (26 dic., prueba suelta esperando la prueba de la familia en la tablet)**: se entra andando en una lámina plana ya hecha (AJ-39), sin dibujos nuevos. `tools/reino/cocina_dib.py` recorta cada cosa, quita el rayo pintado, rellena lo que tapaban con las tablas de la AJ-33 y saca `cocina.bin` (la distancia de cada cosa); `cocina.js|html`, montado con `monta-cocina.mjs <dibujos/cocina> <voces> <salida.html> <palacio-ella>`.
  La lámina se proyecta desde su propia cámara (punto de fuga 1003,728; F 1300; ojo a 1,3 m) sobre una bodega curva. Usa `comun.js`, así que ella anda con el dedo como en las zonas. Tres Dientes es hueso solo donde le da la columna de luna, calculada en 3D (`luna` en `LUZ`). 65 MB en la gráfica, unos 2 MB de dibujos.
  Límite: la cámara puede avanzar unos 5 m; más cerca, la pared del fondo se ve blanda. Los postes de los lados tapan el borde de la lámina: sin ellos se ve cortada. Ella va a escala 0,74 (`NENA`) al lado de los piratas. La misma receta vale para AJ-36, 37 y 41 y para las láminas de otras zonas.
  **3D para las dos cosas** (lo preguntó la familia): escenas de película y también las partes que maneja ella. La fluidez del barco en la tablet, «bastante bien, como siempre».
  **Probada (26 dic.): «muy chula, parece un lugar 3D»**. 59 imágenes por segundo, 0 % de tirones, 65 MB; pero la nitidez bajó sola de 1,5 a 1,27: aligerarla al montar la zona (mirar primero las ocho capas del rayo).
- **Bahía, tanda 9 recibida (26 dic.; AJ-44 y AJ-45)**: valen las dos. De la AJ-44: huecos blancos de la barandilla, escala, cofa y red, y los rotos de la vela; la barandilla se repite cortándola de poste a poste (los extremos vienen difuminados). En la AJ-45 las dos casas no son calco: se cambia una por otra detrás de una nube de burbujas; las burbujas pintadas se quitan (las pone la app) y el borde de arena se funde con el fondo.
  **Tamaño de la casa** (duda de la familia: ¿pequeña para un pulpo más grande que el barco?). **Aprobado (26 dic.) y en el guion**: la casa mide unos 10 m (la puerta, 2 m), que es lo que puede aplastar un ancla, y el pulpo **se mete apretándose**, porque no tiene huesos: ojo en una ventana y tentáculos por las demás. Enlaza con los huesos de Tres Dientes; frase nueva N60 (las voces de la Bahía pasan a 157).
  De la Bahía solo faltan la tanda 10 (AJ-54, 55 y 56; antes, la AJ-57), los trozos del barco (AJ-58…65) y las voces.
- **Pulpo gigante en 3D (26 dic., prueba suelta esperando la prueba de la familia en la tablet)**: `tools/reino/pulpo_dib.py` (piel, cabeza y ojo, de las AJ-15, 16 y 18; sin dibujos nuevos) y `tentaculos.js`, que va detrás de `barco.js` en el mismo módulo (enganches `MAS` y `PIES`; sin `CON_PULPO`, el barco queda igual). Se monta con `monta-pulpo.mjs <dibujos/barco> <dibujos/pulpo> <salida.html>`.
  Cada tentáculo es un tubo que sigue un camino (la punta abre paso, como una serpiente), con ventosas de verdad en dos filas; su largo sale del camino (`C.L`) o se vería el corte de abajo. La cabeza es la lámina con relieve: gira para mirar siempre a la cámara, parpadea y se pone colorada (AJ-16). El ojo de cerca (AJ-18) tiene párpados hechos con su propia piel estirada.
  La cabeza va en (52, −8): así, desde babor, tapa la luna y se ve al lado de la popa, no detrás del barco. Escena de 43 s, y luego se gira con el dedo y se tocan los tentáculos. 85 MB en la gráfica, 6,5 MB el archivo suelto (5 son del barco).
- **Barco con sus dibujos finos y cubierta de verdad (26 dic., esperando la prueba de la familia en la tablet)**: AJ-58…62 recibidas; valen las cinco (calcan con 1 px de error) y ya están en el modelo: casco a 4096×2048 (`fina` y `TROZOS` en `barco_dib.py`), popa con la AJ-61 y, visto de cara, el pulpo de la AJ-62 (`pulpo-d`: otro relieve que cambia con el de lado en menos de medio segundo, `mascaron` en `barco.js`).
  **Cubierta** (nota de la familia: se veía lisa): en `barco.py`, tres alturas (`SUELO`), mamparos con puerta y ventanas encendidas, escaleras, barandillas, barriles, cañones, reja, cabrestante y timón, según la AJ-52 y la lámina de la prueba del cañón. `caja`, `barril`, `escalera`, `baranda` sirven para más cosas; hoja `cosas.webp`. Botón 🧭 «A bordo»: tres sitios de la cubierta, mirando alrededor con el dedo.
  **Fluidez**: con el pulpo, la tablet daba 56 imágenes por segundo pero la nitidez había bajado sola a 0,78 (eso emborronaba más que los dibujos). Ahora la nitidez también vuelve a subir, el cielo se pinta lo último, la madera va sin `discard`, el reflejo usa un programa sencillo y las ventosas llevan la mitad de triángulos. **Falta el dato en la tablet**: aquí, sin tarjeta gráfica, solo se nota un 5-10 %. 105 MB el barco y 114 MB con el pulpo (allí el casco se carga a 3072).
  **Recibidas también AJ-63, 64 y 65** (ballena, bote y cofre en vistas planas); valen las tres y sus vistas casan. Sin modelar todavía. De la Bahía faltan AJ-54, 55, 56 y 57, y las voces.
  **Probado por la familia (26 dic.)**: barco 50 imágenes por segundo a nitidez 1,25; a bordo, 46 a 1,10; pulpo, 44 a 0,97 (antes, 56 a 0,78). Nítido, pero lento: lo de dentro de la cubierta va ahora en la parte `cubierta` del modelo, que no se refleja ni se pinta con la cámara a ras de agua (`fuera`), y la nitidez baja antes si va justa. Falta el dato nuevo.
  Corregido de sus fotos: el costado visto desde dentro es madera (`dot(n,v)` en `uTipo==0`), la culata del cañón, redonda, y las cuerdas enrolladas, sin esquinas.
- **El pulpo de la proa, de una pieza (26 dic., nota de la familia con vídeo)**: eran dos relieves distintos (de frente y de lado) que se cambiaban al girar, y entre 30° y 60° se veía roto. Ahora es uno solo, con cabeza y ocho brazos de verdad: `tools/reino/mascaron.py` (después de `barco_dib.py`) saca los brazos de la AJ-62 a `mascaron.json` y borra el pulpo pintado en el casco; `barco.py` lo modela. 77.647 triángulos.
  Regla: nada de cambiar un dibujo por otro según el ángulo si los dos no son el mismo.
- **Ballena de estrellas en 3D (26 dic., prueba suelta esperando la prueba de la familia en la tablet)**: `tools/reino/ballena.py` saca la forma y la piel de las tres vistas de la AJ-63 (sin Blender: el cuerpo es un perfil por tiras; aletas y cola, aparte), y `ballena.js` va detrás de `barco.js`. Se monta con `monta-ballena.mjs <dibujos/barco> <dibujos/ballena> <salida.html> <cantos>`.
  Escena de 52 s: constelación en el cielo → se despierta y se zambulle → salta junto al barco → se asoma a la barca, mira y sopla estrellas → vuela alrededor. Luego: girar, tocarla y «¡Salta!». 9.600 triángulos, 99 MB en la gráfica con el barco. `uForma` va de constelación a ballena.
- **Sonidos de verdad (26 dic., pedido por la familia: los hechos con Web Audio «quedan feos y básicos»)**: la ballena los estrena. `tools/reino/sonidos.py` recorta, cambia de tono y mezcla capas de grabaciones CC0 del paquete npm `game-sound-effects` (997 sonidos: olas, chapuzones, truenos, maderas, cadenas, búhos, lobos, pasos…); 18 sonidos = 0,4 MB. El eco va grabado en el archivo, nunca calculado en la tablet.
  Los cantos son de ballena jorobada, del proyecto SanctSound de la NOAA: **no van al repositorio ni a la app publicada hasta confirmar sus condiciones** (`fotos-privadas/reino-bahia/canto-ballena/`). Al pasar a la app, citar el origen de todos en `LICENCIAS.md`. Desde aquí no se llega a Freesound ni a OpenGameArt.
  Tablet: 53 imágenes por segundo, 0,2 % de tirones, nitidez 1,10.
- **Sonidos grabados en todo (26 dic., aprobado por la familia; esperando que los oiga)**: ya no queda ningún tono hecho por ordenador ni en el Reino ni en los cuentos.
  **Reino**: `tools/reino/sones.py` (recetas) → `tools/reino/sones/` (124 archivos, 1 MB) → `sones.js` (`suena(nombre, volumen, tono, espera)`, `notaArpa(hz)`, `hazSon(suelo)`), que `sones.mjs` mete en cada prueba solo con los que usa (80-370 KB) y falla si se pide uno que no existe. `nombre-1`, `nombre-2`… son tomas que se turnan. Las melodías y la nana son un arpa de verdad.
  **Cuentos**: `tools/cuentos/sones.py` → `cuentos/sones/sones-2.json` (551 KB, uno para los tres), que carga `ui/cuentos/motor.js`; si se cambia uno ya publicado, sube el número del archivo y el de `SONES`. Hay pruebas de que cada sonido pedido existe.
  Regla: un sonido nuevo sale de una receta; nada de osciladores. Al parar una nota, `stop` va siempre después de `start` (si no, da error y no suena). Pendiente de decidir: los efectos de los juegos de asignaturas (`core/sonidos.js`) y la música siguen hechos con Web Audio.
- **Casco de buzo con la pintura de Gemini (AJ-57, 26 dic., esperando la prueba de la familia en la tablet)**: `tools/reino/piel.py` proyecta las cuatro vistas pintadas sobre la malla (calcaba con un 0,7 % de error) y rellena lo que ninguna vista enseña con el color de antes (`casco.py`) pasado a los tonos nuevos. `casco.webp` pasa a 2048. En `casco.js`, reflejos más suaves: con los de antes se perdía el dibujo.
  Sirve para cualquier objeto con el formato de `casco.bin`. Detrás del codo queda un trocito más claro (lo tapaba en la vista de detrás). La AJ-57 trae una argolla pintada en la nuca que no está en la forma: queda dibujada, sin relieve.
  **AJ-55 recibida: vale** (traje, traje con casco de espaldas, bota y baúl). Al recortar: el hueco del gancho de la percha, las asas del baúl y entre las piernas. **AJ-54 y AJ-56 recibidas (26 dic.): valen las dos, y con ellas están todos los dibujos de la Bahía.** Solo faltan las voces. Al recortar la AJ-54: quitar el halo pintado de los faroles y los huecos entre remos, pelo y brazos. La AJ-56 es ella: privada, nunca al repositorio.
- **Plan aprobado (26 dic.), en este orden**: (1) sonidos grabados en toda la app, (2) volumen y 3D en Jardín, Palacio y Bosque, (3) acabar la Bahía Pirata, (4) mejorar con Blender los tres cuentos. **Regla para todo lo nuevo**: sonidos grabados, y Blender o 3D para lo que más gane con ello (lo decide la sesión).
- **Sonidos de la app, grabados (26 dic., esperando que la familia los oiga)**: `core/sonidos.js` y `core/musica.js` ya no usan osciladores. `tools/sones-app.py` (recetas) → `sonidos/efectos.json` (18, 191 KB, se instala) y `sonidos/musica.json` (21 notas de siete instrumentos, 329 KB, diferido); licencias en `sonidos/LICENCIA.md`. Los carga `core/banco.js` (`cargarBanco`, `notaCercana`).
  `prepararSonidos()` va tras `sinInstalar()`, y la música espera con `vigilarMusica(raiz, { antes })`. Un efecto que tarda más de 400 ms en llegar ya no suena. Un efecto o instrumento nuevo sale de una receta (hay prueba de que cada uno existe).
- **Jardín, Palacio y Bosque con volumen (26 dic., esperando la prueba de la familia en la tablet)**: los mismos dibujos, sin descargar nada más. `tools/reino/volumen.js` infla cada dibujo al cargarlo (`infla`) y lo ilumina según hacia dónde mira cada parte; a más de 32 m (`CERCA_VOL`; 30 en el Bosque) se pinta plano.
  Cada zona dice cuáles y cuánto en `GRUESOS` (dibujo → [grueso, filas]; `'marco'` = cuadro); un dibujo nuevo que no esté ahí sale plano. En las láminas lo hace `trozoVol`, que `trozo` llama solo. `luzN(d, n)` = las luces de la zona contando la normal.
  Modelos de verdad: castillo del Jardín (`castillo.py` → `dibujos/jardin/volumen.json`), joyas talladas (`gema.js`), paredes, columnas y vigas del Palacio con relieve (`palacio-obra.js`) y **la Araña Gigante** (`bosque-arana.js`: ocho patas articuladas, palpos, colmillos y pelos, con la pintura de su lámina).
  Todos los archivos de una zona comparten nombres: no repitas uno global. Un dibujo SVG pequeño que haga falta en todos los actos va en `<zona>-dibujos.js`. Medido por fotograma: Jardín, 101.000 triángulos y 110 MB en la gráfica; Palacio, 50.000 y 73 MB; Bosque, 61.000 y 68 MB.
- **Bahía Pirata (zona 4) entera montada (26 dic., esperando la prueba de la familia en la tablet)**: 19 partes de principio a fin, con la voz de la app hasta que se graben las suyas. Se monta con `node tools/reino/monta-bahia.mjs <copia privada> <salida.html>`; la copia (`fotos-privadas/reino-bahia/copia-bahia/`: `ella/`, `voz/`, `canon-ella/`, `canon-voz/`, `cantos/`) nunca va al repositorio.
  Código: `bahia.js` (motor), `bahia-dibujos|piratas|marcos|pruebas|tramos|cuarto|estrellas|final.js` y `remos.js`; recortes con `bahia.py`. `ACTOS` está en `bahia-final.js` y sus números son los de los botones de `bahia.html`.
  **Lo que ya estaba aprobado en 3D se abre tal cual en un marco** (`marco(v, id, …)`: remos, cocina, cañón, pulpo, ballena), que suelta toda su memoria al cerrarse; lo que pesa va una sola vez en `M3D`. En los que juega ella, el ⏭ solo sale si se queda atascada (`pasa` en segundos).
  **Piratas**: `pirata()` y `PINTA.pirata` (`bahia-piratas.js`), con la luna por rayos o de lleno. Cada personaje es una pieza que se puede cambiar por otra (p. ej. 3D completo) sin tocar los actos. **El ancla de Marrajo es pequeña** (26 % de su altura, tres eslabones): grande queda falsa (nota de la familia).
  **Persecución** (primera versión, a la espera de lo que diga la familia): cubierta que se inclina con barriles y bolas que ruedan → jarcia mientras él lanza el ancla → verga, vela como tobogán y tres cuerdas, soltándose a tiempo. Si la pilla: peces, risa y sigue; a la tercera, él va más despacio.
  **Decisión aparcada por la familia**: cambiar de motor (Godot) o personajes en 3D completo (Tripo, Blender) se habla cuando vean el episodio acabado.
- **Bahía, primeras 14 notas de la familia (26 dic.)**: corregidas las que no necesitan dibujos nuevos (`bahia_arreglos.py`, que se pasa después de `bahia.py`). Tablet: 58 imágenes por segundo, 0,3 % de tirones, nitidez 1,27; los remos, 9 %.
  Cambios: barril con pasos de verdad y un tramo en el que rueda; entra al barco por el ojo de buey y conoce a Pulgas en su camarote; puerta de verdad en el escondite; joya detrás de las costillas (nunca con luces en los ojos); Penumbra en el palo del barco; persecución con el mando derecho y bordas seguidas; pulpo apoyado en el fondo o detrás de la popa.
  **Regla: el personaje que se sienta, abraza, se cuelga o se viste no se pega recortado encima de una lámina.** Gemini lo dibuja dentro de nuestra lámina, en dos versiones que calcan (vivo y esqueleto, puerta cerrada y abierta), y la app funde una en otra; de las que la llevan a ella, solo la diferencia, como capa privada.
  Orden **AJ-66…89** entregada (`fotos-privadas/ORDEN-AJ-66-ARREGLOS-BAHIA.md`, 24 imágenes en 7 tandas; primero, la 1). Hasta que lleguen siguen flojos: cena, disfraz (se harán imágenes de ella con cada combinación) y correr de lado. Próximo número libre: AJ-90.
  **Sonido en los marcos**: un marco en el que nadie ha tocado tiene el `AudioContext` suspendido y no suena (pasaba con el pulpo y la ballena): usan el de la página (`SONIDO` en `monta-bahia.mjs`).
  Voces: 158 frases; la N61 es nueva y la N20 y la N35 cambian de texto (aún sin grabar).
- **Bahía, tandas 1 y 2 de los arreglos (26 dic., esperando la prueba de la familia en la tablet)**: recibidas AJ-66, 67, 68, 70, 71, 72 y 73; valen las siete y calcan. **La AJ-69 ya no hace falta**: la hoja de ella con corona calca con la AJ-71, y de ahí sale sin sombrero ni pañuelo. Todo lo prepara `tools/reino/bahia_calcos.py` (lo de ella, solo a la copia privada).
  **Cena**: `laCena()` (`bahia-piratas.js`) pinta en cada punto la lámina viva o la de esqueletos según el rayo de luna, y estira un poco la lámina para que las cabezas se muevan; ella es una capa (`ella-cena`, y `ella-cena2` sin bigote). A la AJ-67 se le quitaron las luces de los ojos y se le puso la joya azul detrás de las costillas. Marrajo ya no se levanta.
  **Disfraz**: `VISTE` dice dónde va cada prenda (`ella-p-*`) sobre `ella-viste`: valen todas las combinaciones. Pulgas está dentro de las láminas `cuarto-1` y `cuarto-2`.
  **Escalada (nota con dos fotos)**: la red salía del aire y las manos de las ventanas flotaban. `bahia_red.py`: red que se repite (`red-t`), nace dentro del bote y acaba bajo un listón; agua al pie del casco, sombras, y en las ventanas se asoman Bigotes (cubo) y Tres Dientes (mantel). **Regla: nunca una mano suelta; se ve a quién es, o no sale.**
- **Bahía, tandas 3 y 4 de los arreglos (26 dic., esperando la prueba de la familia en la tablet)**: recibidas AJ-74…79; valen las seis y calcan. Las prepara `tools/reino/bahia_calcos2.py` (`ella-cuela`, solo a la copia privada).
  **Entrada**: el ojo de buey se abre por fuera al llegar (`ojo-1…3`) y ella sube por detrás del aro (`cuela-aro`), se agarra y salta dentro; Pulgas se asusta en su hamaca. **Puerta secreta**: `sec-pared` (la pared con el hueco) y `sec-hoja`, que gira de verdad.
  **Escondite** (`bahia-cuarto.js`): la lámina `esc` trae todo apoyado y los trozos `esc-*` del calco abierto se funden al tocarlos. Eran ocho tarros y se quitó uno: los piratas son siete. **Playa**: acaba en el acantilado de la AJ-79 (`PINTA.acantilado`).
  Arreglado un fallo de antes: tocar la puerta secreta dejaba el juego parado (`s.marco` era `null`). `monta-bahia.mjs` no ve los nombres de dibujo que se componen en el código: van en su lista `usado`.
  **La carrera por el palo va hacia la izquierda** (`vergas`): así Marrajo se ve por su lado de verdad y la argolla no cambia de brazo. Regla: a Marrajo nunca se le da la vuelta en espejo; por eso la AJ-84 y la AJ-85 se piden corriendo hacia la izquierda.
  `yaPuesto(f)` (`bahia.js`): si llega a una escena con el dedo ya puesto, cuenta; antes la jarcia se quedaba parada hasta levantarlo.
- **Bahía, tandas 5 y 6 de los arreglos (26 dic., esperando la prueba de la familia en la tablet)**: recibidas AJ-80…86; valen las siete y las láminas calcan. Las prepara `tools/reino/bahia_calcos3.py` (lo de ella, solo a la copia privada).
  **Penumbra** va dentro de la lámina, abrazada al palo pintado: `pen-n` (de noche, trozo con el borde fundido) y `pen-d` (al amanecer, recortada, porque por detrás sube el pulpo). `pen-palo` ya no se usa.
  **La joya**: lámina `atado` (AJ-83, sin luces en los ojos) y encima `atado-j` (el pecho de la AJ-82), que se funde al sacarla; al soltarse saltan las cuerdas y ya es el Marrajo de siempre.
  **Carrera de lado**: `ella-lado1…6` y `corre-m1…6`; `ARGOLLA` (`bahia-final.js`) dice dónde está la argolla en cada momento, y de ella cuelga el ancla. De pie, mientras corre, la cámara la deja delante para que a él se le vea detrás.
  **Posturas nuevas de ella**: `mira`, `duda`, `banco`, `brinca`, `ruega`, `ofrece`, `rie`, `abraza`. Las láminas no cargan `ella-lado` (`ella-(?!lado)`): solo la carrera.
- **Bahía, tanda 7 de los arreglos (26 dic., esperando la prueba de la familia en la tablet)**: recibidas AJ-87, 88 y 89; valen las tres. **Con ellas está entera la orden AJ-66…89**; de la Bahía solo faltan las voces y lo que diga la prueba. Las prepara `tools/reino/bahia_calcos4.py`.
  **Casa del pulpo** (`actoCasa`): la lámina es `hogar` (AJ-88, arreglada y con él dentro); encima, `hogar-r` (casa rota), `hogar-f` (las paredes que tapan el ancla: está caída dentro del hueco del tejado), `hogar-p` (el pulpo recortado, con su sombra) y `hogar-o` (el párpado con el que guiña). Él señala; al subir el ancla va a su casa, la arregla entre burbujas a martillazos y se queda dentro.
  **Playa** (`costa` en `bahia-tramos.js`): doce cosas más (`pal-*`, `arbol`, `helecho`, `picacho`, `charca`, `anclote`, `barca-v`, `totem`, `hoguera`). Lo que se ve una o dos veces tiene su sitio en `HITOS`; lo demás se reparte sin repetir. 119 MB en la gráfica (tope 120): no añadir más dibujos ahí.
  Lo de los lados aparece poco a poco a lo lejos (`deco` en `bahia.js`); el acantilado acaba en copas de árbol y sigue por la derecha con su reflejo.
- **Bahía, bajada al fondo del mar y huesos (26 dic., dos notas de la familia; esperando su prueba en la tablet)**: `bahia-tentaculo.js` (entre `-estrellas` y `-final`), sin dibujos nuevos. `bajaTentaculo` (un brazo del pulpo hace de tobogán) y `nada` (a brazadas hasta el fondo), en 3D con cámara libre (`enfoca`, `pon3`) y `s.pintaTodo`. Ella es la de buzo de la AJ-56 partida en cuerpo, brazo y pierna (`buzo_piezas.py`, solo a la copia privada; `buzo()` la mueve).
  Para probarlo suelto: `paseo.empieza(32)` (las dos cosas) y `paseo.empieza(33)` (solo nadar). El Mar Profundo puede partir de aquí: agua por profundidad (`colorAgua`), rayos de sol, suelo de arena.
  **Huesos de Tres Dientes, más fácil**: tres sueltos a la vez, apoyados en el suelo; su sitio brilla y se dice para qué sirve antes de buscarlo; vale con tocar el hueso. Frases nuevas N62 y N63 (las voces de la Bahía son ahora 160).
- **Las tres casas de Los tres cerditos, en 3D y en la app (27 dic.)**: escenas en `ui/cuentos/cerditos3d.js`, motores en `casas3d.js` (`crearPaja`, `crearCasa`), archivos `cuentos/cerditos/c3-*` y cinco láminas (`M-claro-fondo`, `L-*`). Una escena de `cerditos.js` con `en3d` trae la otra versión;
  el motor la usa si llega todo y, si no (tablet sin internet con el cuento descargado de antes), cuenta la de siempre: **las dos dicen las mismas frases en el mismo orden** (hay prueba) y si se cambia una hay que cambiar la otra. `data-tres` en la lámina dice cuál se ve. `fin()` suelta su memoria.
  Cómo se hacen: `tools/cuentos/casa-paja/` y `tools/cuentos/casas/` (`camara*.json` = la cámara de la lámina; `piezas.py`, `madera.py`, `ladrillos.py` parten la casa en piezas macizas con su propio dibujo; `vuela.py`, la caída en Blender) → `junta.py`. Quietas se ven igual que la lámina porque el grueso va en la dirección de la mirada (`maciza(…, rayo=True)`).
  Aprendido con Blender: la caja de choque se centra en el origen del objeto; las piezas vecinas no pueden chocar entre sí al soltarse (salen disparadas) salvo que se encojan un poco. **Blender en los cuentos, solo para lo rígido que se rompe o se mueve**; siguientes candidatas: carroza y castillo del gato, puerta de la abuela.
- **Bahía, segunda tanda de notas de la familia (27 dic., esperando su prueba en la tablet)**: partes nuevas, todas con la voz de la app hasta que se graben (189 frases en `VOCES-BAHIA.md`):
  **persecución en la cubierta de verdad** (`persigue.js`, detrás de `barco.js` en su marco; `VUELTA` = el recorrido; la reja cede), **el barril de la bodega** (`barrilazo` en `bahia-final.js`; `tumbada` dibuja el barril que rueda, también en la playa), **repartir en la cena** (`reparte`, `REPARTO`) y **las mechas de Mecha** (`actoMecha`, `enreda`), las tres últimas en `bahia-tramos.js`. Para verlas sueltas: `paseo.empieza(36…38)`.
  También: la playa con dos cuestas en las que rueda el barril y acaba flotando hasta la cueva por el mar; bote con números y sumas; pinturas de la cara como capas pegadas a la cara; vestida de pirata ante la puerta; Marrajo empieza de pie en el palo; se ve caer el ancla y romper la casa; el pulpo se ve desde el aire; y las frases dicen por qué se va a cada sitio (joya, cueva, barco).
  `s.sol()` = la solución de la prueba de ahora, para la prueba automática. Regla: **lo que hay en el camino tiene que caber en el sitio de verdad** (nada de cubiertas más largas que el barco).
- **Bahía, tercera tanda de notas de la familia (27 dic., esperando su prueba en la tablet)**: sin dibujos nuevos de Gemini (el próximo libre sigue siendo AJ-90). El hilo de Penumbra, los siete tarros, la persecución en tres sitios y la bodega en tres cuartos están contados en `docs/disenos/reino-bahia.md` («El hilo de Penumbra y los siete tarros»).
  `persigue.js` es nuevo entero: `bajoDedo` (corre hacia el dedo), `cabe` (resbala por lo que hay en la cubierta), `elige`/`tira` (tarros), `c.nv` (cuenta las frases que pide). `barco-laminas.js` = láminas dentro del barco en 3D, común a `persigue` y `remos`. `tarrosQue([…])` = los siete tarros de arriba (`null` los quita).
  Un pirata con `miedo` lleva la lucecita en el pecho; `PINTA.viga`, `mamparo`, `estante`, `porton` y `tendal` (`bahia-tramos.js`) sirven para cualquier sitio de dentro del barco. El estante vacío sale de `bahia_estante.py`.
  **Remos**: lo que iba en imágenes de la página encima del 3D (estrellas, delfines, gaviotas) va ahora dentro del 3D, y eso quitaba fluidez; `NITIDEZ` (`monta-bahia.mjs`) pone el tope de cada marco. Regla: en un marco 3D, nada de imágenes de la página que se muevan a cada fotograma, ni `filter`.
  Los números del uno al quince (`n81…n96`) no estaban en la copia privada de la Bahía y no sonaban: ya están, copiados de la del Bosque. 212 frases en `VOCES-BAHIA.md`; **la familia espera a dar por buena la zona para grabarlas**.
- **Bahía, la regla de la luna revisada (27 dic., nota de la familia)**: **dentro del barco los piratas son personas**; solo son hueso en las rayas de luna o debajo de una reja abierta. En la cubierta, con luna llena, son hueso por todos los lados. En `barrilazo` ya no llevan `llena: 1`: Tres Dientes está bajo una reja (`PINTA.pozoluna`) porque se desmonta. Nueva `marrajo-e-h` (su espalda de esqueleto, AH-4), que faltaba en la persecución.
  La familia descarta de momento los personajes en 3D y prefiere más dibujos por pirata. Orden **AJ-90…109** entregada (`fotos-privadas/ORDEN-AJ-90-PIRATAS-EN-MOVIMIENTO.md`, 20 imágenes en 5 tandas, casi todas en parejas persona y esqueleto que calcan; primero, la 1): Marrajo corriendo de frente y de espaldas, los otros seis andando de perfil en seis momentos, tres cuartos para girarse, y las caras de reírse y salir volando. Próximo número libre: AJ-110.
  **Tanda 1 recibida y montada (27 dic., esperando que la familia vea el movimiento)**: AJ-90 y 91 valen y calcan. `tools/reino/bahia_pasos.py` recorta los momentos de un paso en un marco igual (sombrero en el mismo eje, pies abajo): cada tanda nueva es otra línea `tira(…)`. En el juego, `PASOS` (`bahia-piratas.js`) dice qué pirata tiene momentos y dónde queda la argolla en cada uno; `momento()` elige el que toca al andar. En `persigue.js` va aparte. Ya corre así en la bodega del barril y en la cubierta (`corre-f1…4`).
  **Tandas 2 y 3 recibidas y montadas (27 dic., esperando que la familia vea el movimiento)**: AJ-92…99; valen las ocho y calcan. Marrajo de espaldas (`corre-e1…4`, bodega del barril y cubierta) y la Zurda, Tres Dientes y Mecha de perfil (`zurda-p`, `tres-p`, `mecha-p`, 1…6: la ronda de la bodega, que ahora empieza por ellos).
  `largo` en `PASOS` = metros que avanza en dos pasos: de ahí sale el ritmo, y los pies no resbalan. Arreglos de `bahia_pasos.py`: el momento 4 de la Zurda no se usa (el garfio cambia de brazo); Gemini repite las piernas en los dos pasos, así que en el segundo el pie de delante va apagado (`lejos`), y un trocito de mano que asomaba por el puño de hierro se pinta de gris (`hierro`).
  **Tanda 4 recibida y montada (27 dic., esperando que la familia vea el movimiento)**: AJ-100…105 (doña Marea, Bigotes y Largo); valen las seis y calcan. `marea-p`, `bigotes-p`, `largo-p` (1…6): **ya andan así los seis piratas de la ronda**; parados, estos tres miran de frente. 
  **Tanda 5 recibida y montada (27 dic., esperando la prueba de la familia en la tablet)**: AJ-106…109; valen las cuatro y **la orden AJ-90…109 está completa**. Tres cuartos (`-t`) para darse la vuelta en la ronda (`daLaVuelta`), mirar a la princesa en la persecución y al capitán en la cubierta; sorpresa y risa (`-s-h`, `-r-h`; `CARAS` en `persigue.js`) al romperse el tarro; y en el barril, Mecha y doña Marea salen volando y caen (`-v`, `-m`, `-r`).
  Todo dibujo que pase por `volumen()` tiene que estar en `GRUESOS` (`bahia.js`) o la escena se para. Bodega en difícil: 107 MB.
  En `bahia_pasos.py`: `ejes` = centro puesto a mano (la cola del gorro de Largo engaña), `('d', corte)` apaga el pie de detrás, y `guarda` con quinto número protege los ojos sin cerrar el contorno.
  **Memoria**: los pasos (`PASO_P`) ya no se cargan con el acto, sino pirata a pirata al acercarse ella (`cargaPasos`, `sueltaPasos`, `CERCA_P` = 12,9 m: nunca más de dos): 107 MB en difícil. Un acto nuevo que quiera estos pasos tiene que llamar a `cargaPasos`.
- **Estrellas del Reino que se pierden y se ganan (27 dic., pedido por la familia; esperando su prueba en la tablet)**: en `tools/reino/cielo.js`, común a las cuatro zonas: `pierde(n)` (2 si la pillan, 1 si tropieza en una persecución; tope 10 por parte, nunca bajo cero) y `caen(n)`, que sale sola con cualquier `suma` de 3 o más. Reglas en `reino-viaje.md`. **Sustituye a «las estrellas nunca se pierden»**, solo en el Reino y solo en persecuciones: fallar una respuesta sigue sin quitar nada, y en las asignaturas de la app no cambia nada.
  Las perdidas (`bolsa.perdidas`) se ven pequeñas en el cielo del final, pero no encienden la constelación. En los marcos 3D el contador va en el marco (`c.veces`, `c.trop` de `persigue.js`) y la página de fuera las quita. Una persecución nueva: `pierde` al pillarla o al tropezar, y `suma(10)` al acabarla.
  El Jardín no tiene persecuciones: solo se han puesto premios en sus pruebas (antes no daban ninguna estrella). Voces `pe1`…`pe3` con la voz de la app en las cuatro zonas (65 frases en `VOCES-MEJORAS.md`).
- **Mar Profundo y final del viaje, líneas elegidas por la familia (27 dic.; siguen siendo borradores que se van puliendo)**: `docs/disenos/reino-mar.md` (empieza en la casa del pulpo; el diente del tiburón será el mordedor del bebé dragón del Volcán) y `docs/disenos/reino-final.md` (castillo-escuela, sombrero, **cada ataque de Penumbra se para con un solo poder**, la Sombra que crece con la luz, un único final). Cada uno acaba con su lista «Por pulir». No pedir dibujos ni montar nada hasta que se cierren; el Volcán está sin guion.
  **Mar Profundo**: elegidas todas las opciones recomendadas (27 dic.; las demás, en `reino-mar-opciones.md`) y puestas en el guion, que empieza con un resumen por tramos y acaba con la previsión de trabajo. Falta que la familia lo lea y se pula.
  Decidido también: la mantarraya se llama **Luna** y es un modelo 3D completo en Blender, lo más real posible (se prueba suelta lo primero); los trozos del mosaico se recogen por el camino y abren la puerta de la ciudad; el sombrero se llama **Remiendos**; la Sombra gigante, dibujada por Gemini y **muy temible**; Penumbra de niña sale en ilustraciones en **todas** las habitaciones secretas (también hay que añadirlas a las tres ya montadas).
- **Volar con Luna, la mantarraya (27 dic., prueba suelta esperando la prueba de la familia en la tablet)**: `tools/reino/blender/manta.py <salida>` (Blender, 20 s: Luna, ella con el traje, rocas, arco, corales y las texturas, todo provisional y sin dibujos de Gemini) → `dibujos/manta/` → `mantarraya.js|html`, montado con `monta-mantarraya.mjs <salida.html> [cara de ella] [voces]` (la cara y las voces, privadas).
  El ala se dobla en la gráfica (`DOBLA`): suma el ángulo por tramos para que no se estire, la onda llega tarde a la punta, aletea fuerte al subir y planea al bajar; el centro (|x| < 0,40 m) va rígido porque ahí va ella. El mar se repite cada 160 m y se vuela sin límite; el fondo es la misma función en GLSL y en JS (`suelo`). Unos 115.000 triángulos.
  Ella va entera en 3D porque el traje la tapa: solo su cara es dibujo, detrás del cristal. Lo que falta es pintura: la orden AK empieza por Luna, sobre una plantilla de vistas planas.
  Aprendido: al subir una textura hay que activar antes su unidad (si no, pisa la anterior), y una malla abierta desaparece con el remallado por vóxeles de Blender: cerrarla y rehacer sus normales antes.
- **Penumbra, de mala a buena (27 dic., aprobado por la familia)**: `docs/disenos/reino-penumbra.md`. Roba la luz porque le da miedo la oscuridad; cambia poco a poco desde el Palacio; ayudarla lo decide la princesa, y después Penumbra pide perdón y lo arregla ella. No se dice quién le cantaba la nana.
  **Montado (esperando la prueba de la familia en la tablet)**: Palacio, las llamas vuelan a su lamparita y se ve su silueta (`vuelan`, `guarda` en `palacio.js`), la pluma de Tizón en la puertecita y `se7`; Bosque, el segundo aullido y `q-susto`; Bahía, N38 cambiada. Voces provisionales: 67 frases en `VOCES-MEJORAS.md`.
  **Repaso de la historia, aprobado y montado (27 dic., esperando su prueba)**: `pen-esconde` en el Palacio, N3 nueva en el Bosque y **la lucecita del castillo** en los cielos (`luzLejana` en `cielo.js`, `CIELO.luz` por zona: cada una más alta y más grande; toda zona nueva pone la suya y nadie la nombra). 69 frases en `VOCES-MEJORAS.md`.
  La N3 vieja sigue en la copia privada (`bosque-voz/n3.ogg`) y manda sobre el mp3: al montar el Bosque, quitarla de la carpeta de voces que se usa.
- **Del Volcán a las Nubes (27 dic.)**: `docs/disenos/reino-subida.md`. **Decidido, a falta de pulir**: el castillo flota por el aire caliente de miles de faroles y, al apagarlos, baja y encaja en su montaña. **Elegido por la familia: se sube con «El farol»** (el bebé dragón es la llama; un rayo lo rompe, Mamá Dragón los coge al vuelo y el final es a pie); el barco volador, para el final. Paso a paso en ese documento.
- **Más ángulos en los demás episodios (27 dic.)**: `docs/disenos/reino-angulos.md`. Penumbra y Tizón: orden **AJ-110…116** recibida entera (valen las siete) y montada en Jardín, Palacio y Bosque (27 dic., esperando su prueba en la tablet); recortes con `penumbra.py <hojas> <salida>`, y las posturas guardadas para otras zonas, en `dibujos/penumbra/`. Miran a la derecha. En la AJ-112 una joya venía azul clarito: se pasa a amarilla.
  Aprendido: animar un valor que la cosa no traía (`rot`) daba un número imposible y el dibujo desaparecía: `lleva3` parte ahora de 0 (o de 1 en `al`, `alto`, `anchoK` y `esp`). (AJ-118 = los regalos.)
  La princesa ya corre de perfil (`ella-lado1…6`) en las habitaciones secretas del Palacio (`paseo.empieza(16)` va directo) y del Bosque; copia privada en uso: `copia-reino-5.zip` (la carpeta sigue siendo `copia-reino-4/copia-reino`).
- **Mamá Dragón al rescate (27 dic., prueba suelta esperando la prueba de la familia en la tablet)**: `tools/reino/blender/dragona.py` y `rescate.py` (Blender, 15 y 10 s; lo común, en `util.py`), `pieles_dragona.py` (escamas y nubes hechas con números) → `dibujos/dragona/` y `dibujos/rescate/` → `rescate.js|html`, montado con `monta-rescate.mjs <salida.html> [cara de ella] [voces]` (las dos carpetas, privadas).
  Es el primer modelo con huesos: 51, calculados en JS (`pose`, `esqueleto`) y aplicados en la gráfica (`hueso`), cuatro por vértice. Toda la película sale de `s.t`: `rescate.en(segundo)` pinta cualquier momento. Unos 118.000 triángulos y 12 MB. El mar de nubes (`P_MAR`) y la noche (`NOCHE`) sirven para la zona de las Nubes.
  Aprendido: dos bultos color crema en el pecho parecen otra cosa: el pecho va de una pieza; la cara tierna son la ceja alta por delante y la pupila ancha.
- **Luna, más fácil de llevar (27 dic., nota de la familia: el movimiento y el mar, «espectacular», pero costaba dirigirla y atravesaba la roca; esperando su prueba en la tablet)**: el dedo ya no es una palanca de giro. `CAMINO` (`mantarraya.js`) = una corriente que pasa por los arcos; Luna nada sola y **va a donde está el dedo en la pantalla**. Botón aparte «Por libre».
  **Regla para todo lo que se lleva con el dedo**: el dedo dice *dónde*, nunca *cuánto gira*; sin dedo, sigue despacio. Las estrellas vienen a ella si pasa cerca. Nada se atraviesa: `campo` calcula la distancia a cada roca con su forma de verdad, `fuera` aparta a Luna y a la cámara, y `hasta` hace pasar la cámara por el hueco del arco.
  **Su cara en el casco**: `casco-ella/dentro.webp` (privada, sacada de la AJ-56, donde ya está pintada dentro), hundida, abombada y con la luz del agua (`P_CARA`): nunca una imagen de ella con corona o manos.
  Orden **AK-1…6** entregada (`fotos-privadas/ORDEN-AK-LUNA.md` y `adjuntas-AK.zip`; primero, solo la AK-1): plantillas de espalda, tripa y cara para pintar encima, láminas de ángulos y posiciones, y cuatro caras de ella (privada). Las capturas las saca `tools/reino/gemini-luna.mjs`. Después, la piel de Mamá Dragón (AK-7 en adelante). A ella no se la podía llevar porque la prueba es una película: el paso 7 de «El farol» (`reino-subida.md`) la lleva con el dedo, igual que a Luna.
  **Orden AK recibida entera y montada (27 dic., esperando su prueba en la tablet)**: valen las seis y calcan con 1 px. `tools/reino/luna_piel.py` (siempre después de `blender/manta.py`) saca `piel.webp` (espalda y tripa), `rostro.webp` (la cara, proyectada de frente donde no la tapa una aleta) y, solo a la carpeta privada, `caras.webp` (sus cuatro caras sin fondo).
  `gesto(n, segundos)` cambia su expresión (0 sonríe, 1 parpadea, 2 se asombra, 3 se ríe): parpadea sola, se asombra al llegar a un arco y se ríe al coger una estrella o si la tocan de cerca. AK-1 y AK-5 son solo muestras de ángulos. Siguiente: la piel de Mamá Dragón (AK-7 en adelante), con plantillas planas igual que Luna.
- **Bahía, tercera tanda de notas de la familia (27 dic., esperando su prueba en la tablet)**: lo que cambia en la historia está en `docs/disenos/reino-bahia.md` («Tercera tanda de notas»); sin dibujos nuevos de Gemini. 219 frases en `VOCES-BAHIA.md` (N133…N139 y P7 nuevas, N121 cambiada, la N102 ya no existe).
  Nuevo: `costados` (`bahia.js`: los lados de una lámina que no llena la pantalla siguen con ella misma, reflejada y cada vez más borrosa: nunca franjas negras ni copias nítidas), `pasadizo` (`bahia-cuarto.js`), `cinta` (cuerda seguida, `bahia-tramos.js`), `enSuelo` (el punto del suelo que hay bajo el dedo), `palanca` (`bahia-final.js`), `marco(…, { deja: true })` + `funde()` (pasar de un marco 3D a la escena siguiente sin corte) y `bahia_mantel.py`.
  Aprendido: el techo se quita cuando la cámara sube por encima de él; y al vestirla, se acerca la cámara: nunca se la agranda a ella al lado de otro personaje.
- **meshoptimizer (27 dic., instalado con permiso de la familia; MIT, en `LICENCIAS.md`)**: es lo primero de otros que va dentro del juego (`tools/reino/terceros/meshopt_decoder.js`, 29 KB). `tools/reino/aprieta.mjs` pasa cada `<n>.bin` a `<n>.mo`: los siete modelos, de 5,7 a 1,8 MB, con los mismos puntos y triángulos (comprobado); se abren en 8-77 ms con `abreMalla` (`malla.js`).
  Después de rehacer un modelo en Blender hay que volver a pasarlo (al montar, `apretado()` falla si se olvida). La Bahía ya los usa; Luna y Mamá Dragón, cuando se vuelvan a montar. De los demás repositorios que preguntó la familia no hace falta ninguno, ni aquí ni en su ordenador; Material Maker (pintar materiales que se repiten) solo si un día falta una textura.
- **Tres comprobaciones en los cuatro episodios del Reino (27 dic., esperando la prueba de la familia en la tablet)**: valen para toda zona nueva.
  - **Calentar** (`tools/reino/calor.js`): con la pantalla tapada, `calienta()` usa una vez cada dibujo y cada programa para que no den un tirón al salir. Ya lo hacen `prepara` y `marco`; una zona nueva la llama al acabar de cargar. Un programa que se cree sobre la marcha se crea antes (`programaVol`).
  - **Fluidez** (`mide` en `comun.js`): solo cuenta lo que se ve. La línea del final añade el primer minuto contra el último (si ha jugado tres o más) y lo que pasa al aparecer cada parte; `empiezaMedida()` al empezar. Un último minuto más lento puede ser calor o una escena más pesada: para saberlo, repetir la primera parte al acabar.
  - **Volumen** (`sonoro.py` mide; `sones.js` lo aplica): voces a unos -20 LUFS (`altoDe`, al montar; una grabación vacía no deja montar), un efecto nunca pasa de -12 y mientras se habla baja a -24 (`VOZ_SUENA`). Tras cambiar `sones/`, volver a medir (hay prueba).
  Todos los archivos de una zona comparten nombres: antes de poner uno nuevo en `comun.js`, búscalo en las demás zonas (`parte`, `ALTO` y `hazCine` ya estaban cogidos).
- **Guía «5 herramientas gratis para animar en 3D» (28 dic., mirada)**: solo se usará **Poly Haven** (CC0), y solo para relieve y luz: prueba aprobada para cuando empiece el Mar Profundo (`docs/disenos/reino-mar.md`).
  Descartadas: Hunyuan 3D (su licencia excluye la Unión Europea, también lo que genera), UniRig (pide tarjeta NVIDIA de 8 GB), Map Anything (sitios reales a partir de fotos), Blender MCP (Blender ya se maneja aquí sin él) y Mixamo (no deja repartir sus archivos sueltos, y el repositorio es público).
- **Mar Profundo, guion (28 dic.)**: aprobados los cuatro arreglos (por qué se le apagó la luz al pez farol, el pulpo busca a Tinta, «patito» en vez de «paleta», la lucecita del castillo) y los dientes alrededor de la pantalla, tal cual. Queda por decidir si el farolillo azul es la vela del bebé dragón, y que prueben a Luna en la tablet.
- **Repositorio privado `estrellitas-privado` (28 dic., aprobado por la familia)**: hojas originales de Gemini, plantillas, guiones, iconos recortados y herramientas y los dibujos de ella (`ella/`: sus piezas para montar el Reino). Si una sesión no tiene `fotos-privadas/`, se añade ese repositorio y se saca de ahí; su `README.md` dice qué hay y qué carpeta era cada una.
  **Fuera: todos los audios (lo pide la familia) y los retratos de la familia.** Las voces siguen solo en los zips que guarda la familia. Al llegar hojas nuevas, se vuelve a pasar su `guardar.py`. Que los dibujos de ella estén ahí no cambia nada en el repositorio público de la app: en él siguen sin poder ir. El repositorio de la app sigue siendo público (GitHub Pages gratis lo exige).
- **Los cuatro episodios probados enteros en la tablet, en difícil (28 dic.)**: Jardín 60 imágenes por segundo y nitidez 1,50; Palacio 55 y 1,08; Bosque 59 y 1,08; Bahía 56 y 1,08 (persecución, 12 % de tirones; pulpo, 4 %; pasadizo, 3 %). El último minuto va igual que el primero: la tablet no se calienta. Las peores esperas: 633 ms en el Palacio y 566 en la playa.
  Dos notas, arregladas: **el ogro con dos caras** (la despierta era un parche plano sobre un cuerpo que desde el 26 dic. tiene relieve; ahora `ogro-cara` va en el mismo marco y sobre el mismo relieve, `VOL['ogro-cara'] = VOL.ogro`) y **la puertecita del cuarto secreto** (la tapaba la columna con relieve, y la cortina caída quedaba aplastada delante; ahora mide 1,95 m, está en su hueco y la cortina se descuelga y queda tendida en el suelo, `tira`/`PINTA.cae`).
  Regla: **al dar relieve a algo, volver a mirar lo que va pegado encima o a su lado**. Un parche sobre un dibujo con relieve usa su mismo marco y su mismo relieve.
  **Pendiente de aprobar**: `comun.js` baja la nitidez cuando va justo y nunca la vuelve a subir, así que un mal momento deja borroso el resto del episodio.
- **Siete notas de Palacio y Bosque (28 dic., esperando su prueba en la tablet)**: sin dibujos nuevos de Gemini. Los números de los actos del Bosque desde «Animales» suben uno (el río es el 5).
  - **Pasos de lado** (`mideLado`, `haciaLado` en `comun.js`, todas las zonas): si va sobre todo de lado, se gira y corre de perfil (`ella-lado1…6`, ahora también en `jardin-ella`); si avanza, abre las piernas. Nunca va de lado más deprisa que sus pies.
  - **Túnel** (`palacio-tramos.js`, `arco.py`): cada arco cruza las lanzas en aspa al acercarse ella, avisa con los ojos y las sube; nunca bajan con ella debajo. Si choca, un paso atrás y no pierde estrellas. La mesa, la cortina y la puertecita se ven ya desde el túnel (`fondoFalta`).
  - **Galope** (`bosque-galope.js`): cada animal se parte en cuerpo y cuatro patas de dos trozos (`GALOPE`) y corre con el ritmo de un galope de verdad; los lobos de los lados van girados hacia donde corren (`dir`). Regla: **un dibujo de perfil que corre hacia el fondo patina si no se gira**.
  - **Obstáculos que se mueven** (`peligros` en `bosque-rio.js`: `cuelga` = tronco columpiándose en un arco, `rueda` = tramo con troncos que ruedan hacia ella y se saltan). **El río** (`actoRio`): baja en un tronco hueco entre piedras, ranas que se suben, saltos, un remolino y la cascada. Troncos y barca son mallas hechas en JS con la corteza de `tronco`.
  - Aprendido: `s` es de todos los archivos de la zona, también sus campos: antes de estrenar uno en `comun.js`, buscarlo en las demás (`ladoA` ya lo usaba el conejito).
- **El vuelo en pompa del Jardín (28 dic., aprobado por la familia; esperando su prueba en la tablet)**: `paseo-vuelo.js`, entre el escondite y las flores que cambian de sitio. La fuente hace una pompa gigante, ella se mete, la lleva con el dedo (arriba, abajo y a los lados) y al final hace ¡plop! sobre un montón de pétalos. Con esto las cuatro zonas tienen su escena divertida (tobogán, río, barril, pompa).
  No es prueba, no se puede perder y los abejorros no quitan estrellas. Lo suyo está en `s.vuelo`; mientras vuela, `s.y` es la altura. En la portada, botón «🫧 Vuelo»; el paso del Jardín es el 3 y «flores que cambian» pasa a ser el 4. 115 MB en la gráfica (tope 120): no añadir más dibujos al Jardín.
  Aprendido: por donde ella vuela, las ramas grandes se apartan del camino, y lo que ya ha pasado se desvanece antes de llegar a la cámara (`atras`), o la tapan.
  Orden **AJ-117** recibida y puesta (`abejorro.py`: `abejorro-1…3` en un mismo marco, con las alas arriba, abajo y el susto; `monton`, `petalo-1…3`). Voces `vu0`…`vu5`, de la 79 a la 84.
- **El baile de los fantasmas y las luciérnagas (28 dic., aprobados por la familia; esperando su prueba en la tablet)**: `palacio-baile.js` (acto 8; bola 9, tobogán 10) y `bosque-luces.js` (acto 7; huellas 8, araña 9, lobos 10, amanecer 11). Sin dibujos de Gemini. Ninguna es prueba ni se puede perder, y las dos se acaban solas si no toca.
  **Cambian los números para ir directo**: en el Palacio, el cuarto secreto es `paseo.empieza(20)` (el 16 sigue valiendo); en el Bosque, los de la portada que eran 11-15 son 21-25. Voces: de la 85 a la 96 de `VOCES-MEJORAS.md`.
  `enPiso(x, y)` (`palacio-baile.js`) = el punto del suelo bajo el dedo. Un trazo dibujado con el dedo que cobra vida: `hazFigura`, `pintaSuyo` (`bosque-luces.js`).
- **Ideas aprobadas para las zonas que faltan (28 dic.)**: salón de belleza de Luna (`reino-mar.md`), modelar nubes y arreglarse para el baile (`reino-final.md`). Sin montar.
- **Los regalos y sus poderes (28 dic., aprobados por la familia y montados en los cuatro episodios; esperando su prueba en la tablet)**: `docs/disenos/reino-objetos.md`, y `tools/reino/poderes.js` (común, detrás de `cielo.js`). Son seis: Varita, Zapatitos, Cinta de arcoíris, Polvera de nácar (era el Espejo), Capa y Cristal de la nana (estos dos, cuando lleguen sus zonas).
  **Un poder se activa repasando una forma con el dedo** (`gesto(id, v, { voz, tope, corta, fuera })`): nunca falla, y si no la hace se acaba sola. `leccion(id, v, hace)` = el momento de ganarlo, contado por la narradora en tres pasos; `cinto([...])` = el cinturón; `lento` (`comun.js`) frena el tiempo mientras dibuja.
  Los zapatos dorados salen de `zapatitos.py` a carpetas `<ella>-oro` (privadas), que `monta.mjs` y `monta-bahia.mjs` cogen solas. Orden **AJ-118 recibida entera y montada (28 dic., esperando su prueba en la tablet)**: los recorta `regalos.py` a `dibujos/poderes/`. El botón de la varita es un capullo que abre un pétalo cada cinco estrellas (`varita-c` y `varita`, con el palo en el mismo sitio); `cintaL` lleva el rojo por fuera y se estrecha en la muñeca (`fina`), y `enMuneca` es la pulsera puesta. `capa`, `capa-a` y `cristal` esperan a su zona: la capa «abierta» salió con vuelo, no hinchada como un paracaídas; en el Mar se hincha aquí. Próximo número libre: AJ-119. Voces: de la 97 en adelante de `VOCES-MEJORAS.md`.
  Aprendido: el tiempo del primer fotograma puede salir negativo (`requestAnimationFrame` da una hora anterior a `performance.now()`): `lim(…, 0, …)`.
- **Volcán, primer guion (28 dic.; a la familia le gusta la idea, se profundiza al acabar el Mar Profundo)**: `docs/disenos/reino-volcan.md`. El volcán por dentro es una geoda con cinco sitios de colores; Retumbo, el volcán, no puede dormir y hay que acostarlo; la sombra que los persigue por las vías es Mamá Dragón. Lo primero, cuando toque, una prueba suelta del lago de cristal y el cascarón.
- **Mar Profundo (zona 5), entrega A montada (28 dic., esperando la prueba de la familia en la tablet)**: arena con botas de buzo, Luna y la red, volar, túnel de 2.600 peces y mosaico de la puerta. Las decisiones están al principio de `docs/disenos/reino-mar.md`; siguen la B (ciudad, sílabas, salón, faro) y la C (tiburón, abismo, pez farol, chimenea).
  Código: `mar.js` (motor, sale de `mantarraya.js`), `mar-gente.js` (ella de buzo con huesos, animales, red, peces), `mar-tramos.js`, `mar-mosaico.js` y `mar-final.js` (`ACTOS`, bucle). Se monta con `node tools/reino/monta-mar.mjs <carpeta con caras.webp, privada> <voces> <salida.html>`; falla si falta una frase. Todo en 3D: 83 MB en la gráfica, 200.000 triángulos como mucho, 3,5 MB.
  Modelos: `blender/mar.py` (17, en `dibujos/mar/`) y después `node aprieta.mjs mar` (necesita `npm i --no-save meshoptimizer`). El mosaico son dos dibujos SVG que la app pasa a piedrecitas (`DIBUJO_M`). `monton` = arena que se levanta (`r` positivo) o que se allana (`r` negativo) en un sitio.
  **Sin «Menos miedo» en ninguna zona** (decidido por la familia): solo se elige la dificultad. Aprendido: en un modelo con huesos, el brazo solo manda en lo que está más cerca de su eje que del cuerpo, o la cadera se va detrás de la mano.
  Orden **AK-7…10** (`fotos-privadas/ORDEN-AK-7-MAR.md`): dibujos del mosaico y vistas planas del tiburón y del pez farol. Próximo número libre: AK-11. Voces: 32 frases con la voz de la app; se graban cuando la zona esté dada por buena.
- **AK-7…10 recibidas y montadas (28 dic., esperando la prueba de la familia en la tablet)**: valen las cuatro. AK-7 y AK-8 son ya el mosaico de la puerta (`mosaicos.py`; en `hazMosaico`, el dibujo debajo y cada piedrecita con su color encima, con la junta oscura del propio dibujo: con junta gris salía pálido).
  **Tiburón y pez farol en 3D** (`fieras.py`, sin Blender → `dibujos/fieras/`; después, `node aprieta.mjs fieras`): cuerpo por tiras, mandíbula aparte que se abre, dientes, aletas con sus rotos y caña que se balancea. `mar-fieras.js`: `pintaFiera(n, { boca, fase, fuerza, luz, cana })`; botón «🦈 Los dos bichos» (`paseo.empieza(5)`), solo para verlos. Sus dibujos (21 MB en la gráfica) se cargan al entrar ahí: 92 MB sin ellos y 113 con ellos. 22.900 y 22.400 triángulos.
  **Poly Haven, probado (CC0)**: solo relieve, nunca color. `relieves.py` → `dibujos/relieve/{sillar,tosca}.webp` (160 KB, 2,7 MB en la gráfica) y su `LICENCIA.md`; en `mar.js`, `RELIEVE` y `PIEDRA` (qué modelo lleva cuál y cuánto). Un modelo de piedra nuevo: su línea en `PIEDRA`.
  Regla: el relieve de Poly Haven solo va donde no hay piedras ya dibujadas (se vería doble). Orden **AK-11…16** (`fotos-privadas/ORDEN-AK-11-CIUDAD.md`), recibida. Próximo número libre: AK-17.
- **La ciudad sumergida del Mar Profundo (28 dic., esperando la prueba de la familia en la tablet)**: valen las seis hojas AK-11…16. `materiales.py <hojas> <dibujos/ciudad>` las hace repetibles y recorta puertas, ventanas y farol; `blender/ciudad.py <salida>` hace las casas (después, `node aprieta.mjs ciudad`): casona, alta, tienda, torreón, ruina, puente, fuente y el faro caído.
  `mar-ciudad.js`: `PLANO` = qué casa va dónde, `calle()` (en `mar.js`) = lo que queda libre, `CAJAS` = lo que no se atraviesa, `actoCiudad`. El relieve de muros, tejas y losas sale del propio dibujo; el de Poly Haven, solo en la cal y la roca. 104 MB en la gráfica: `texturasDe('ciudad'|'mar')` suelta lo de un sitio al ir al otro.
  **Luna va a donde está el dedo** (`haciaDedo`): el rayo para en la primera pared, tejado o suelo, y al levantar el dedo ella llega sola. Botón «🏘️ La ciudad» = `paseo.empieza(6)`. No es prueba; se sale por el arco del fondo o con ⏭. Falta de la entrega B: burbujas con sílabas, salón de belleza y faro por dentro.
- **Poly Haven, aprobado por la familia (28 dic.) donde la sesión lo vea conveniente**: además del Mar, la veta de madera (`veta.webp`, 80 KB, 1,3 MB en la gráfica) está en el costado y la popa del barco de la Bahía, solo de cerca, y en la corteza de los troncos y la barca del río del Bosque.
  Probado y quitado en la cubierta (la veta salía cruzada en palos y escaleras y oscurecía). La cueva de la Bahía es una lámina pintada: no se toca. Jardín y Palacio, no.
  Esta sesión usa el entorno «Estrellitas» (permite las páginas de Poly Haven).
- **Mar Profundo, primeras ocho notas de la familia (28 dic., esperando su prueba en la tablet)**: sin dibujos nuevos de Gemini.
  - **Pulpo y casa** (`casa_mar.py` → `dibujos/mar/{casa3,pulpo3}.webp` y `bultos.json`; `mar-bultos.js`, `pintaBulto`): ya no son carteles planos; tienen su fondo, los brazos salen de debajo de la cabeza con la misma piel y la casa nace entre piedras y corales. La ballena es la 3D de la Bahía (`pintaGrande`).
  - **Traje** (`blender/lona.py`, común a ella de pie en `mar.py` y montada en `manta.py`): lona con pliegues, costuras cruzadas, remiendos, hebillas y botas de plomo, como la AJ-55. Blender reparte la textura distinto cada vez: si se rehace el traje de montar, cambiar a la vez `traje.webp` y su trozo (`ella`) de `manta.bin`, sin tocar lo demás (la cara de Luna la escribe `luna_piel.py`).
  - **Red de Luna** (`actoRed`): tres nudos, de uno en uno; brilla el que toca, un aro dice dónde soltarlo y `pintaMano` (una mano que se mueve, en `mar-gente.js`) enseña el gesto. A los 13 s se ayuda sola.
  - **Fortaleza**: `muralla`, `baluarte` y `porton` (`blender/ciudad.py`), alrededor de la ciudad y de la puerta del mosaico (`hazForte`). Nada delante del mosaico que lo tape.
  - **La ciudad se conduce como el mar abierto**: es otra corriente (`PASEO_C`, `ponRuta`, `RU` en `mar.js`); `haciaDedo` ya no existe. Y tiene qué hacer: diez faroles que se encienden al tocarlos o al rozarlos, contados en voz alta, y ventanas a las que se llama y se asoma un vecino.
  - **Bocas** (`fieras.py`): encías, paladar, lengua, garganta, mejillas que se estiran y cada diente con su raíz (dos filas en el tiburón).
  - **La nitidez vuelve a subir sola** (`subeNitidez` en `mar-final.js`, solo en esta zona): la tablet daba 60 imágenes por segundo a 0,78.
  Aprendido: la meta de un arrastre se mide desde el sitio al que se le dice que vaya, no con una distancia fija: con el aro cerca del borde, llegar a él no bastaba.
- **Mar Profundo (zona 5) entero montado (29 dic., esperando la prueba de la familia en la tablet)**: dieciséis partes, contadas en `docs/disenos/reino-mar.md` («La zona entera, montada»), con las frases tal como suenan. Sin dibujos nuevos de Gemini. Voces: la próxima libre es la N139.
  Código nuevo: `mar-hondo.js` (lo común a lo hondo: `sitio` prepara cada escenario, `cristales`, `pompa`, `haz`, `bocanada`), `mar-silabas|faro|salon|tiburon|abismo|jefe|chimenea.js`. Modelos: `blender/hondo.py` (después, `node aprieta.mjs hondo`) y el bebé dragón, en `dibujos/nene/`.
  Para ir directo: `paseo.empieza(20…30)` = de las sílabas a la cueva (los botones de su portada). `LZ.sol` = cuánta luz de fuera llega: por debajo de 0,05 es de noche, también en la superficie.
  Medido: 5,9 MB de dibujos y modelos, y de 97 a 121 MB en la gráfica (la puerta del mosaico es la que más; tope 120: no añadir nada ahí). **La fluidez en la tablet, sin medir.**
  Aprendido: lo que pasa junto a la cámara se deja de pintar a unos 4 m, o llena la pantalla con una mancha; lo que se pone alrededor de la pantalla se coloca con la cámara (`cam.R`, `cam.U`, `cam.F`), no con coordenadas del mundo; `cadena(voces, sigo)` espera una **función**, y `distintas(id, lista, n)` empieza por el nombre.
- **Dos notas de la familia sobre la app (29 dic.)**: sin cambiar nada guardado.
  - **«Empate» con una corona**: en Jugamos en familia, si ganaba una ficha sin nombre (una foto o un personaje subidos sin ponérselo) se decía la frase del empate. La frase la elige ahora `fraseFinal` (`core/mesa.js`, con prueba): con una sola corona nunca es empate.
  - **Personajes ganados que no estaban en el álbum ni en «Colorear mis personajes»**: el final de cada juego enseñaba un personaje al azar, pero solo se guardaba cuando la sesión daba pegatinas (y nunca con el álbum lleno). Ahora cada sesión terminada da uno (`premioPersonaje` en `core/coleccion.js`) y, cuando ya los tiene todos, sale uno de los suyos.
    Regla: **lo que se enseña como premio tiene que estar ya guardado**. Lo visto antes no se puede saber cuál fue: se recupera a uno por juego.
- **Cuentos más largos (29 dic., aprobado por la familia: le encantan, pero los acaba enseguida; casi 5 años, sin miedo, le gusta la tensión)**: primero Caperucita (**montada entera el 29 dic., esperando la prueba de la familia en la tablet**; guion en `docs/disenos/caperucita-larga.md`), luego Los tres cerditos y El gato con botas, después Hansel y Gretel y El sastrecillo valiente.
  **Caperucita larga**: 15 escenas, frases 61-91 nuevas (con la voz de la app hasta que se graben). `ui/cuentos/caperucita-larga.js` = `atajo` (bellotas, erizo, rama, rana), `puente` (con `puente.js`, cuerdas con peso y tablas que se parten), `escondite` (que no te vea el lobo; pluma y estornudo) y `barriga` (luciérnaga, objetos y repetir el ritmo). El zarpazo se partió en `zarpazo` y `nam`.
  Láminas anchas: `ancho: 2370` en la escena. `anda()` y `postura()` (`figuras.js`) pintan las secuencias: en el archivo de cajas, `<dibujo>.tira` = [eje, suelo, ancho, alto]. Recortes con `tools/cuentos/caperucita_larga.py` (orden AL, 24 hojas, todas válidas); miniaturas con `tools/cuentos/paginas.mjs`, que ya no necesita `monta.mjs`.
  **Alargar un cuento publicado**: frases nuevas al final; en `CUENTOS`, `cajas` y `pagina` con otro nombre (la caché de la tablet no mira la versión) y `antes: { escenas, ahora }`, que lleva lo guardado a los números nuevos (`total` dice que ya se ha hecho; hay prueba).
  Aprendido: medir cada escena suelta sin tocar nada (`motor.prisa(14)` acaba en 2-15 s); si una no acaba, algo espera para siempre (la pluma se paraba 0,6 px antes de la nariz). En vertical se ven unos 850 px: lo que ella tiene que vigilar tiene que caber ahí.
  Próximo número libre: AL-25. **Toda secuencia de pasos se pide con un muñeco guía** (`tools/cuentos/guias-pasos.py`: pierna cercana amarilla, lejana azul, y medias o cintas de esos colores, que al recortar vuelven al suyo): sin él, Gemini repite las piernas. **Todo personaje se adjunta con una ficha solo suya**, nunca la lámina con todos: en ella la cara queda pequeña y se la inventa.
  **Un personaje sigue el camino pintado, no va siempre de lado** (nota de la familia): se cambia de vista según hacia dónde vaya (perfil, alejándose, de espaldas). **Para ahorrar: respuestas cortas y todas las hojas de un cuento en una sola orden**, con sus adjuntos.
  Reglas para todos los cuentos: secuencias de seis dibujos por movimiento, más el doblez del motor; Blender solo para lo rígido que se rompe o cuelga; cada escena, un gesto distinto (sacudir, soltar una rama, quedarse quieta, alumbrar, repetir un ritmo), no solo tocar o arrastrar.
  En Hansel y Gretel los padres no los abandonan (se pierden buscando leña) y la bruja no se quema (cae al horno, sale humo morado y los niños de galleta vuelven a ser niños).
- **Hansel y Gretel, entero (30 dic., cuarto cuento de la librería; esperando la prueba de la familia en la tablet y su voz)**: 15 escenas, 95 frases (86-95, los números). Guion en `docs/disenos/hansel-y-gretel.md`; para grabar, `fotos-privadas/GUION-PARA-GRABAR-HANSEL-Y-GRETEL.md` (7 audios, por personaje).
  **La familia no fusiona el PR hasta tener sus audios subidos**: no quiere que la niña vea cuentos a medias.
  Código: `ui/cuentos/hansel.js` (1-5), `laberinto.js` (4: `TRAMOS`, `red()`, `lejania()`), `hansel-casa.js` (6-10; `jaula`) y `hansel-fuga.js` (11-15). Recortes: `tools/cuentos/hansel.py`, después `hansel2.py` y `hansel-luces.mjs`; lo común a todos los cuentos, en `hojas.py`. Orden **AM-1…57** completa. Próximo número libre: AM-58; próxima letra: AN.
  Lo que se mueve en las escenas nuevas: `FORMAS` (el dibujo de azúcar de cada galleta, medido sobre la AM-22, para repasarlo con el dedo), `TRABAS` (lo que se salta en el pasillo), `o-trozos` (la casa partida en 48: cada trozo cae por su cuenta, sin Blender) y `CASAS` (dónde baja cada niño).
  **`q-*` son trozos de una lámina que calca con otra** (el horno cerrado, el ojo abierto, la chimenea): se funden encima, y nada se mueve de sitio.
  **Al recortar, mira los ojos y los dientes**: su blanco se va con el papel y por ahí se ve el fondo (pasó en siete dibujos; `hansel2.py` los vuelve a pintar). Se ve poniendo detrás un color fuerte.
  `node tools/cuentos/mira.mjs <cuento> <escena> <ancho>x<alto> <prisa> <carpeta> [segundos…]` = ver cualquier escena sin abrir la app, y saber si acaba sola. `e.velo.tras` = ojos o faroles que se ven por encima de la oscuridad del farol (`foco` lo tapa todo). `EN_OBRAS` (`core/cuentos.js`) = para montar un cuento por partes sin que se publique; ahora está vacío.
  `nino(e, id, x, y, alto)` pinta a cada uno por lo que mide de pie (un gesto agachado guarda su proporción) y `camina` elige la vista según hacia dónde va. En vertical, un personaje alto a un lado deja una mano suelta en el borde: se aparta del todo (`B` en la escena 9).
  **La ayuda automática no puede depender de que deje de tocar** (la prueba lo cazó): tocar no pone el reloj a cero; solo si de verdad ha avanzado o ha arrastrado (`e.lejos(x, y)`, en el motor). Para comprobarlo en cualquier escena: `TOCA=1` (toquecitos sin parar) y `TOCA=2` (hace lo que enseña la mano) delante de `mira.mjs`. En el laberinto, un toque corto los lleva hasta donde ha señalado.
  **Hansel, primeras notas de la familia (30 dic., esperando su prueba en la tablet)**: la leña se recoge en el bosque; los pájaros se llevan las migas en el pico y enseguida; los dulces son trozos de la propia pared, que dejan su hueco (`tools/cuentos/hansel3.py`, `y-*` y `y-*H`: va después de `hansel2.py`);
  el líquido del caldero va en su caja de verdad (`cajas['o-liq1']`) y el pájaro de azúcar perdió la ramita que traía dibujada. Frases 96-99 nuevas (explican qué hay que hacer y por qué): son 99 (108 con las de después).
  **Ayudar menos (pedido por la familia, para todo cuento)**: la mano sale a los 4-6 s y la ayuda automática a los 12-24 s, según lo que cueste. **Regla: toda escena dice en voz alta qué hay que hacer antes de pedirlo.**
  **El estornudo, el fuelle y la casa que revienta (30 dic., pedidos por la familia; esperando su prueba en la tablet)**: escenas 9, 12 y 13, sin dibujos nuevos de Gemini. Frases 100-108 nuevas y la 50 cambiada: son 108. Tarros sueltos, baldas vacías (`q-vacioA|B`), fuelle y cuerda salen de `tools/cuentos/hansel4.py` (va después de `hansel3.py`).
  La casa, con Blender (`tools/cuentos/casa-dulce/`: `piezas.py` → `vuela.py` → `junta.py`): 199 piezas en `c3-casa.*`, con el motor de Los tres cerditos. `casa3D` y `derrumbe` comparten guion; si no llegan sus archivos, se cuenta con la casa pintada (`o-trozos`).
  **Una ayuda automática no puede depender de una ventana de tiempo** (`q > 0.25 && q < 0.6`): en una tablet lenta se la salta y la escena no acaba. Se apunta (`pend`) y se hace en cuanto pase el tiempo. `mira.mjs` admite también marcas: `achis+0.3`.
  **Aligerar un cuento antes de publicarlo**: `python3 tools/cuentos/aligera.py cuentos/<id>`, una sola vez y al final (Hansel, de 18 a 14 MB, sin que se note). Con la caché de cuentos, uno ya publicado no se puede aligerar sin cambiar nombres. Las frases que ha grabado la familia ya no se descargan con la voz de la app.
  **Hansel, segundas notas (30 dic., esperando su prueba)**: frases 109-114 nuevas (son 114). Escena 6: primero la casa entera (`f-casa`, AM-34) con las cinco galletas en la valla; los dulces que quedan brillan y la pared se apaga. La bruja dice su plan (110) y Gretel se acuerda de las galletas (111): **están siempre en la valla**, nunca en la cocina.
  **La receta, de una en una** (nota de la familia: no va a memorizar el orden de cuatro cosas): la bruja pide una, se ilumina, se echa, y pide la siguiente (`RECETA`, cinco). Regla para todo cuento: nada de memorizar listas.
  Sin gafas desde el estornudo (`b-andaS`, `b-mandaS`, `b-rieS`), y agarrada a los dientes del horno mirando a los niños (`agarrada`: `b-cuelga`, las manos aparte y `q-labio` por delante). Lo prepara `tools/cuentos/hansel5.py` (va después de `hansel4.py`).
  `pisa(e, 'p', …)` guarda su cuenta en `e.est.p`: no uses en la escena un campo con esa misma letra (el horno la usaba y daba saltos).
  **Prueba de tocar sin parar, en los cuatro cuentos (30 dic.)**: todas las escenas acaban con `TOCA=1` y `TOCA=2`. Salió un fallo en el escondite de Caperucita: el lobo se pasaba de su sitio a un lado y a otro cuando la tablet iba a tirones, y no acababa nunca. Regla: lo que va hacia un punto se mueve `Math.min(loQueFalta, velocidad * dt)`.
- **Los tres cerditos, más largo (30 dic., montado entero; esperando la prueba de la familia en la tablet y su voz)**: 15 escenas, 97 frases (59-97, nuevas). Guion en `docs/disenos/tres-cerditos-largo.md`; para grabar, `fotos-privadas/GUION-PARA-GRABAR-TRES-CERDITOS-NUEVO.md` (5 audios). Orden AN-1…28 completa; próximo número libre: AN-29.
  Código: `ui/cuentos/cerditos-largo.js` (`catalejo`, `rio`, `manzano`, `entra`; `pon` = un dibujo suelto con los pies en su sitio) y `cerditos-barril.js` (la cuesta: suelo con perspectiva y barril de revolución, en WebGL, sin Blender; los dibujos de los lados se ponen a su distancia con `mide`). Recortes: `tools/cuentos/cerditos_largo.py`.
  **Soplar de verdad**: `ui/cuentos/micro.js` y `soplaTu` (`cerditos.js`), en las casas de paja y de madera. Ajuste `soplarDeVerdad`, apagado por defecto: se enciende en Familia → Sonido y voz, que es donde se pide el permiso. El micrófono solo está abierto mientras sopla, no se graba nada, y sin él se sopla con el dedo puesto. Falta comprobar en la tablet si `fuerzaDeSoplo` pide mucho o poco.
  El lobo es el de Caperucita (`w-galopa`, `w-anda`): no hace falta pedir sus pasos otra vez. `cuentos/cerditos/cajas-2.json` y `pagina-<n>` son los nombres nuevos.
  Aprendido: un personaje que echa a andar puede dejar sus pies pintados en la lámina (`1-suelo` los tapa); una silueta detrás de una ventana necesita volver a pintar la pared (`tapaVentana`); un `uniform` que usan los dos shaders tiene que llevar la misma precisión en ambos.
  **Notas de la familia en Los tres cerditos y Caperucita (30 dic., esperando su prueba)**: el «teclado» que se oía era el crepitar del fuego, y se ha quitado de todos los cuentos (nada de chasquidos sueltos que se repiten). `cerditos_notas.py` y `caperucita_notas.py` (después de los demás; los originales salen de git: no se pasan dos veces): lobo de lado con más cuerpo, sombrero puesto de verdad (`w-gorro`), diana de las manzanas (`o-diana`) y lobo asomado entero tras la ventana.
  **Escondite**: el dedo puesto anda hacia el escondite siguiente y al soltarlo se para; «?» = mira y no la ve; «!» = la ha visto moverse, y ella vuelve corriendo al de antes (como mucho dos veces). `TOCA=3` en `mira.mjs` = el dedo puesto todo el rato.
  **Más notas (31 dic., esperando su prueba)**: ya son 97 frases. El lobo pide que salgan antes de soplar la casa de ladrillos (93, 94) y sufre más en la sopa (95-97; sin dibujos nuevos). Caperucita, más oscura en «qué orejas tan grandes». En Hansel, las galletas se llaman solo «galletas» hasta que se descubre que son niños (30 y 109 cambiadas).
- **El gato con botas, más largo (31 dic., montado entero; esperando la prueba de la familia en la tablet y su voz)**: 15 escenas, 103 frases (63-103, nuevas). Guion en `docs/disenos/gato-con-botas-largo.md`; para grabar, `fotos-privadas/GUION-PARA-GRABAR-GATO-CON-BOTAS-NUEVO.md` (5 audios). Orden AO-1…27 completa; próximo número libre: AO-28; próxima letra: AP.
  Código: `ui/cuentos/gato.js` (las de siempre, con las botas locas, el sombrero robado, la cuerda del río y las lámparas), `gato-figuras.js` (personajes medidos), `gato-largo.js` (`tejados`, `revuelto`, `raton`, y `pon`, `soga`), `gato-camino.js` (la carroza: suelo con perspectiva), `gato-torre.js` (la torre: cilindro y escalones en WebGL, sin Blender; los de atrás se parten y caen) y `gato-horno.js` (llave, molino, masa, letra y horno).
  Recortes: `tools/cuentos/gato_largo.py` y `gato_ogro.py`. El ogro revuelto (`m-<bicho>-c|b|p`) se pinta patas, barriga y cabeza, y casan las 216 mezclas.
  **Su pan** (forma y letra) vive en `mio` (`gato-horno.js`) mientras dura el cuento, y sale en la mesa de la fiesta: no se guarda. `e.lienzo(n, lona)` (motor) sube a la gráfica algo dibujado aquí. `gira()` = dar vueltas con el dedo alrededor de un punto.
  Aprendido: lo que salta se calcula a pasitos de 0,03 s (con tirones, un salto de un solo paso no llegaba a pasar la chimenea y la escena no acababa nunca); y el reloj de la ayuda solo vuelve a cero si **avanza**, no si salta.
  **Carroza, nota de la familia (31 dic., esperando su prueba)**: los caballos parecían flotar porque el dibujo está visto desde lo alto y el suelo se pintaba desde abajo. **Regla: la altura de la cámara la manda el dibujo que no se puede cambiar.** Camino de 10 m con cuatro carriles y 13 filas que sortear (`FILAS`: oveja, charco, bala, valla).
  `aligera.py cuentos/<id> <dibujos…>` = aligerar solo los nuevos de un cuento ya publicado.
- **Orden AP-1…7 (Penumbra de niña, 31 dic.)**: entregada (`fotos-privadas/ORDEN-AP-PENUMBRA-DE-NINA.md`), con la hoja R3 de escaleras (orden R). Próxima letra: AQ. La familia quiere aprovechar los ratos sin nada que mandar a Gemini: tener siempre una orden lista.
  **AP-1…7 recibidas (31 dic.)**: valen (`fotos-privadas/penumbra-nina/`, y en el repositorio privado). Al montarlas: en la AP-4, **quitar las cuerdas colgantes con lazo, que parecen horcas**; en la AP-6, ojos violetas como en las demás.
- **Volcán (zona 6), aprobado (31 dic.)**: guion en `docs/disenos/reino-volcan.md`; las tres decisiones, las recomendadas (la sombra es Mamá Dragón sin saberse, animal de estrellas fénix, la zona acaba en el cráter y «El farol» abre las Nubes). Orden **AQ-1…36** entregada (`fotos-privadas/ORDEN-AQ-VOLCAN.md`, `adjuntas-AQ.zip`; primero solo la AQ-1). Próxima letra: AR.
  **Recibidas (31 dic.) AQ-1 y la tanda 3 (AQ-7…12)**: valen todas (`fotos-privadas/reino-volcan/`, y en el repositorio privado). Al montarlas: en la AQ-11, quitar la cuerda colgante con nudo (que no parezca una horca).
  **Tanda 4 recibida (31 dic.; AQ-13…21)**: valen las nueve. Al montarlas: en las texturas (AQ-13…17) fundir una franja en la unión (se nota un poco); quitar el halo de las setas y del farol, y los huecos blancos (farol de piedra, cubo, rueda).
  **Tanda 5 (AQ-22, 23, 24 y 26)**: valen. Al montarlas: en la AQ-24, el farol que falta es el gancho vacío de la tercera fila (tapar los ganchos vacíos de abajo); en la AQ-26, ojos violetas como en AP-1. Falta la AQ-25.
  **Tandas 6 y 7 (AQ-27…36)**: valen. Las cinco caras de Retumbo calcan y las flores cerradas y abiertas están en su sitio (se funden unas en otras). Al montarlas: en la AQ-35 quitar la roca de la posada; **no vino el vuelo con las alas abajo** (la AQ-35 bis, recibida, vale: alas abajo, más grande que en la AQ-35, igualar el tamaño por la cabeza); al cordón de la AQ-36, cerrarle el lazo.
