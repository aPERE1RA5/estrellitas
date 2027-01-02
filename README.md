# ⭐ Estrellitas

Juegos educativos para 2º de Educación Infantil (4 años), hechos para usarse en
una tablet. Es una PWA: se instala como una app y funciona sin conexión.

- HTML, CSS y JavaScript con módulos ES. Sin frameworks, sin dependencias y sin paso de compilación.
- Todo en español y sin texto que haya que leer: iconos grandes y frases en voz alta.
- Sin servidores, cuentas, analíticas, anuncios ni enlaces externos. El progreso
  se guarda **solo en la tablet** (IndexedDB) y no se sube a ningún sitio.

## Cómo funciona (para la niña)

1. Toca la estrella grande para empezar (así el navegador deja sonar la voz). **La primera vez crea su personaje**:
   elige piel, peinado, color de pelo y ropa entre opciones gratuitas (hay peinados cortos, largos, con coletas…
   y ropa de camiseta o vestido, sin etiquetas de «chico» o «chica»). Después lo puede cambiar en la tienda.
2. El inicio es un **mapa de aventura**: cada asignatura es un lugar unido por un camino, con cinco estrellitas que se
   encienden según los temas que domina. Los sitios aún sin visitar tienen una nube encima que **se aparta al tocarlos y se
   abren al momento**: nada está bloqueado ni hay orden obligatorio. Su personaje espera junto al lugar que se *sugiere*
   (el siguiente sin explorar o el que menos domina), pero puede tocar cualquiera. Al principio del camino está ✨ el
   **repaso inteligente**; al final, 🖍️ el **taller** (pintar, colorear y construir libremente) y 🎲 **Jugamos en familia**
   (juegos de mesa para jugar con ella). Arriba, 📖 su **álbum**.
   Si la asignatura tiene varios juegos, elige uno con iconos grandes (👆 elegir, 🎈 globos, 🧺 contar, 🃏 memoria,
   📦 clasificar, ✏️ trazar, 🌀 laberinto, 🔢 unir puntos, 🔤 palabras, 🖍️ colorear, 🧱 construir,
   🔁 serie, 🌓 sombras, 🧭 ruta, 🧐 intruso, 📏 ordenar, ➕ calcular, 👏 sílabas, 📦 lugar).
   En el repaso, el juego se elige al azar entre los que sirven, para que haya variedad.
3. Juegos (cada sesión dura unas 5 preguntas o parejas):
   - **👆 Elegir.** Se oye la pregunta (🔊 para repetirla) y se toca la respuesta.
   - **🧺 Contar** (números). «Pon cuatro fresas en la cesta»: arrastra (con el dedo o el S Pen) objetos a la cesta;
     cada uno se cuenta en voz alta y un número grande muestra cuántos hay. Cuando cree que ya están, pulsa ✓:
     así practica saber cuándo parar. Si no coincide, se cuentan en voz alta y se dice si faltan o sobran; a la segunda
     aparece el número que se pedía. También vale tocar un objeto para meterlo (y tocarlo dentro para sacarlo).
     Si hay dibujos favoritos subidos, a veces se cuenta con ellos.
   - **🃏 Memoria** (vocales, letras, números, colores). Parejas de letra y dibujo, número y cantidad, color y objeto.
     Al girar una carta se dice su nombre; si no son pareja, se vuelven a tapar sin ningún aviso de error; tras varios
     fallos seguidos, se asoma una pareja como ayuda.
   - **🎈 Globos** (vocales, letras, números, colores y formas). «¡Revienta los globos de la eme!»: los globos flotan
     sin prisa (no se escapan, no hay cronómetro) y toca los tres que llevan lo pedido; hacen «pop», sueltan confeti y
     se dice su nombre. Un globo equivocado solo se menea. Tras dos fallos, los correctos laten en dorado.
   - **📦 Clasificar** (vocales, letras, colores). Arrastra cada dibujo a la caja de su letra o de su color (2 o 3 cajas
     por ronda). Si va a otra caja, vuelve a la mesa sin castigo; tras dos intentos, su caja late en dorado.
     Lo que confunde se apunta para el repaso.
   - **🖍️ Colorear** (colores). «Pinta la puerta de color rojo»: elige el color (se dice su nombre) y toca la parte del
     dibujo, que late para que sepa cuál es. El resto del dibujo se puede pintar libremente. Con otro color, la parte no
     se pinta y se explica («Ese es el azul. ¡Busca el rojo!»); a la segunda, el color bueno late. 8 láminas propias
     (castillo, gato, magdalena, pez, mariposa, flor, casa, corona).
   - **🧱 Construir** con bloques. En números: «Construye una torre de cinco bloques»; cada bloque se cuenta en voz alta y
     pulsa ✅ cuando cree que está (si sobran, toca el de arriba para quitarlo; a la segunda aparecen los huecos de la
     torre). En colores: copiar una torre modelo de abajo arriba; un bloque de otro color no se queda.
   - **🧩 Lógica** (asignatura nueva, 3 juegos):
     - **🔁 Serie**: «¿Qué viene después?». Una fila de dibujos que se repite (🍓🍌🍓🍌…) con un hueco; arrastra o toca el que sigue.
       Patrones AB, AAB, ABB, ABC, AABB, ABAC, ABCC con dibujos al azar (frutas, animales, reino, cocina, colores, belleza).
       La dificultad adaptativa decide qué patrones salen, cuántas opciones hay (2 a 4) y, al final, 2 huecos.
     - **🌓 Sombras**: arrastra cada dibujo (gato, elefante, castillo…) a su silueta negra (3 a 5 por ronda). Con una foto
       transparente subida desde Familia, la sombra sale con su silueta.
     - **📏 Ordenar**: poner 3, 4 o 5 dibujos por tamaño (del pequeño al grande o al revés).
     - **🧐 Intruso**: «¿cuál sobra?». Todos son de una familia (animales, frutas, vehículos, princesas, ropa, cocina) menos uno.
     - **Cuando falla dos veces, se le explica con una animación y la voz** (en todos los de Lógica y en los de abajo): la serie
       ilumina cada vuelta del patrón, el dibujo vuela a su sombra, la princesa recorre la solución flecha a flecha, los
       tamaños se colocan solos diciendo «pequeño, mediano, grande», se rodea lo que va junto y se aparta el intruso.
       Después lo repite ella. Nunca hay castigo.
     - **🧭 Ruta** (primeros pasos para programar): pon flechas ⬆️⬇️⬅️➡️ y pulsa ▶️; la princesa las sigue hasta su castillo,
       esquivando árboles. Si no llega, vuelve al inicio y la fila de flechas se queda como estaba (↩️ quita la última);
       tras dos intentos aparece el camino punteado. 8 mapas de 2 a 6 pasos.
   - **➕ Sumas y restas** (asignatura nueva, con material): «Hay dos y uno más, ¿cuántos hay en total?», «se comen uno, ¿cuántos
     quedan?» y «¿dónde hay más?». Con pasteles, fresas, galletas… Si falla dos veces, los dibujos se juntan, se quitan o se
     cuentan en voz alta, uno a uno. Empieza con totales de 3 y sube hasta 10 según cómo vaya.
   - **👏 Sílabas** (en Primeras palabras): se ve el dibujo, se dice la palabra y se palmea una vez por sílaba (👏) y ✅.
   - **🧩 Fábrica de sílabas** (asignatura «Sílabas»): se dice una sílaba («pa») y se arrastra la consonante (o se toca la vocal) hasta la vocal que la completa. Al acertar, las letras se juntan, se dice la sílaba y «pa de pato». Una vocal equivocada no castiga: se dice la sílaba que sale («pe») y brilla la buena; al segundo fallo se juntan solas. Hay 6 consonantes (M P L S T N) con sus 5 vocales; la asignatura también tiene globos y elegir (¿con qué sílaba empieza el dibujo?).
     Si falla dos veces, la palabra se parte en bloques que se iluminan y se dicen uno a uno.
   - **📦 Lugar** (Nociones espaciales, ya activa): «Pon el gato encima de la caja»: arrastra el animal a encima, debajo, dentro,
     a la izquierda o a la derecha. Al segundo fallo, el animal va solo y se dice dónde está.
   - **🖼️ Escenas** (Nociones espaciales): «Busca la imagen en la que el gato está encima de la caja»: se toca la escenita que cuadra
     (encima, debajo, dentro, izquierda, derecha, cerca, lejos, delante, detrás). A más nivel, más escenas entre las que elegir.
     El 📦 Lugar también sube de dificultad: en los niveles 3 y 4 se piden dos o tres cosas a la vez («pon el gato encima y el perro debajo»).
   - **✏️ Trazar** (Trazos y laberintos). Lleva a la princesa, el conejito o el hada por un camino punteado hasta su
     meta (castillo, zanahoria…), con el dedo o el **S Pen**: rectas, curvas, zigzag, olas, bucles, círculo, espiral,
     escalera, almenas, corona, corazón, estrella y cruces. Es prelectoescritura: cuando lleguen las fotos de su clase,
     el mismo juego servirá para las letras, con su orden de trazo. Si se sale del camino, el personaje espera donde iba;
     el lápiz admite un camino más estrecho que el dedo y se ignora la palma apoyada.
   - **🌀 Laberinto** (Trazos y laberintos). Laberintos de verdad, **distintos cada vez** y con muchas vueltas (de 4×3 a
     9×7, y la dificultad adaptativa los hace una casilla más grandes o pequeños). La ficha sigue al lápiz solo por los
     pasillos: no atraviesa paredes. Si lleva mucho rato atascada, el camino se ilumina un poco.
   - **🔢 Unir puntos** (Trazos y laberintos). Une los puntos en orden (1, 2, 3… hasta 20, o A, B, C…): arrastrando de uno
     a otro o tocándolos. Cada punto se dice en voz alta y al final se rellena el dibujo sorpresa («¡Es una corona!»).
     Si toca un punto que no es, el siguiente late en dorado y se dice cuál es.
   - **🔤 Palabras** (Primeras palabras). Bajo un dibujo hay huecos vacíos, uno por letra, y abajo letras sueltas:
     arrastrarlas (o tocarlas) a su hueco. Cada letra se dice en voz alta y al final, la palabra entera. Hay 39 palabras
     de 3 a 6 letras, y la dificultad adaptativa elige las más cortas o largas.
   Con cualquier juego:
   - Si acierta a la primera, gana una ⭐.
   - Si falla, nunca hay castigo: «Casi, prueba otra vez». La opción se aparta y vuelve a oír la pregunta.
   - **Ayudas progresivas**: si vuelve a fallar, la respuesta brilla en dorado y se le explica
     («Oso empieza por la O»). En los números, se cuentan en voz alta señalando cada objeto.
   - **Dificultad adaptativa**: si acierta casi todo, la próxima vez hay una opción más (hasta 4);
     si le cuesta, una menos (mínimo 2). Nunca se adelantan contenidos de otros cursos.
   - **Confusiones**: si suele confundir dos cosas (el 6 y el 9, la M y la N), se ponen juntas
     como opciones para que aprenda a distinguirlas.
4. Tocando su avatar entra en **su cuarto**: el armario con sus vestidos, sus mascotas (se les da de comer, se bañan, se peinan, juegan y duermen), la ventana con todas las estrellas que ha ganado y un estudio para hacerse fotos. Desde ahí entra en la tienda, donde gasta las estrellas en **looks** (disfraces completos suyos: princesa, hada, astronauta, pirata, cocinera, pintora, bailarina, sirena, conejita, unicornio, invierno, superheroína), **mascotas** (pájaro, hámster, perro, gato, conejo, tortuga) y **compañeros que flotan** a su lado (mariposa, hadita, globo, nube, dragón, pájaro de la estrella). Todo cuesta entre 80 y 140 estrellas. Ella es el avatar: su ilustración (la sube la familia, ver «Mi personaje»); el avatar de dibujos antiguo ya no existe.
   **Al terminar cada sesión** se ve el premio al que se acerca, puesto en su personaje y con una fila de estrellas
   (llenas = las que tiene). Cuando ya le alcanza, aparece un 🎁 que la lleva a la tienda con el premio ya puesto,
   listo para desbloquear.
5. Si habéis subido sus dibujos favoritos, salen en los juegos y uno aparece como premio al terminar.
6. **Animaciones que reaccionan a lo que hace** (ligeras, sin parpadeos bruscos):
   - Al acertar, **confeti** de estrellas, lazos, corazones, coronas y unicornios sale de la respuesta; en «contar»
     los objetos de la cesta hacen una ola de saltitos, y en «memoria» las parejas encontradas estallan en confeti.
   - Su **personaje aparece en la barra** durante la sesión: salta cuando acierta y ladea la cabeza para animarla
     cuando falla (nunca se enfada). Además respira y parpadea.
   - Un **destello ✨** donde toca la pantalla, las baldosas del inicio **flotan** suavemente y las pantallas aparecen con fundido.
   - Al terminar la sesión, su personaje **baila** bajo una lluvia de estrellas; al canjear un premio, confeti.
   - En Familia → Ajustes se pueden **apagar** («Animaciones y efectos»). También se apagan solas si el sistema
     de la tablet pide «reducir movimiento».
7. Cuando se acaba el **tiempo de hoy**, la sesión termina con normalidad y las estrellitas
   «se van a dormir» hasta mañana: una despedida tranquila, no un castigo.

La pantalla **Familia** (👪, arriba a la derecha) está protegida con una multiplicación. Incluye:
**Mis imágenes** (ver abajo); **tiempo de juego** (límite diario, minutos de hoy y «dar 10 minutos más»);
progreso por asignatura y su dificultad actual; lo que más le cuesta (y con qué lo confunde); ajustes
(curso, sonidos, **voz en español**: la mejor se elige sola, pero puedes escoger otra); la lista de frases;
y la copia de seguridad (exportar, importar y borrar), con **aviso** si hace más de un mes que no la haces.

## Música de ambiente

Melodías suaves **compuestas para la app** y tocadas con instrumentos grabados (`core/musica.js`, `sonidos/musica.json`: caja de música, marimba, flauta, arpa…), sin derechos de autor
y sin conexión. Suenan solo en la **pantalla de inicio** (y al crear el personaje), el **mapa**, el **taller** y **«Jugamos en familia»**;
**nunca mientras aprende** (preguntas, juegos de las asignaturas, álbum, Familia). Bajan solas al 30 % cuando habla la voz, se callan si la app
pasa a segundo plano, **descansan** tras unos minutos sonando seguidas (5 por defecto; vuelven al cambiar de sitio) y se apagan despacio al
acabarse el tiempo del día.

En **Familia → 🔊 Sonido y voz**: apagarla, su volumen (aparte del de la voz y los efectos), cuándo descansa (2, 5 o 10 minutos, o nunca),
qué suena en cada sitio y botones para escuchar cada melodía. Cada sitio puede llevar:
- **🗓️ Según el tema de temporada** (lo que lleva el mapa por defecto): ❄️ copos en Navidad e invierno, 🎃 calabazas en Halloween,
  🍂 hojas en otoño, 🏖️ playa en verano, 🎉 fiesta en Carnaval, 🎁 caja de música en primavera y 🗺️ paseo en la vuelta al cole o sin tema
  (`MUSICA_TEMPORADA`; hay prueba de que cada tema tiene la suya).
- Una de las 9 melodías: 🎁 Caja de música (inicio), 🗺️ Paseo por el mapa, 🎨 Acuarela (taller), 🎉 Fiesta en familia (juegos en familia),
  🌙 Noche de estrellas, ❄️ Copos de nieve, 🎃 Calabazas traviesas, 🏖️ Día de playa y 🍂 Hojas que caen.
- **🎵 Vuestras canciones**: «➕ Añadir canciones» sube archivos de música de la tablet (mp3, m4a…). Se guardan **solo en la tablet**, como las
  imágenes (almacén `imagenes`, claves `cancion/…`, en la base real aunque estéis en modo prueba, y dentro de la copia de seguridad), con el
  nombre del archivo. Si se borra una canción elegida, ese sitio vuelve a su melodía por defecto. Nunca van al repositorio.
- 🔇 Sin música.

Para añadir una melodía: una entrada en `MELODIAS` con `voz` y `bajo` en notas «NOTA/duración en tiempos» (`E5/1 G5/.5 -/1`, `-` es silencio).
La prueba comprueba que la voz y el bajo duran lo mismo, que una vuelta dura de 15 a 60 s y que las notas están en un registro suave.
La pantalla decide la zona (`ZONAS`, por las clases de `.pantalla`): una pantalla nueva del taller o de la mesa necesita su clase en `ZONAS`.
Al abrir la app, Chrome solo deja sonar la música antes del primer toque si la app está **instalada** en la tablet; si no, empieza al tocar.

## Aprende: minilecciones con Estrellita

Antes de practicar, cada asignatura puede tener **«Aprende»**: una franja a lo ancho, encima de los juegos, con Estrellita y el icono de cada
lección (✨ nueva, ⭐ vista). Mientras haya alguna lección sin ver, la franja **late** y Estrellita la sugiere con la voz (sin obligar: se puede ir directa a jugar). Cada lección es una
explicación corta, animada y con voz, **con los propios dibujos** (principio 5: material antes que símbolos):

- **👀 Mira**: la app lo hace y lo cuenta en voz alta (cada dibujo se ilumina al decir su número).
- **✋ Ahora tú**: ella lo hace tocando. No se puede fallar: cuenta tocando cada dibujo (toque el que toque, se cuenta en orden), junta con el
  ➕, da de comer al conejito… Si en «¿dónde hay más?» toca la fila con menos, Estrellita los pone en parejas y se ve.
- Ella decide cuándo seguir (➡️): sin prisas ni cronómetro. Al final, **▶️ Practicar** lleva al juego de esa asignatura que lo practica.

Lecciones de ahora: **Números** 1-5 (uno más cada vez), 6-10 (desde una mano: «cinco y dos: siete») y 11-20 (desde un marco de diez lleno:
«diez y tres: trece»), con marcos de diez como en clase; **Sumas y restas**: sumar es juntar («dos más uno son tres», con `2 + 1 = 3` al final),
restar es quitar (el conejito se come unos) y ¿dónde hay más? (dos filas que parecen igual de largas; en parejas se ve cuál tiene más);
**Vocales** (una por vocal) y **Letras** (M, P, L, S, T, N): «Esta es la a» y tres dibujos con su palabra y la primera letra destacada
(«abeja, árbol, avión: todas empiezan por la a»); después ella toca los dibujos que empiezan por esa letra (si toca uno de otra letra, Estrellita
le dice «elefante empieza por la e» y se aparta, sin rojo); **Sílabas** (M, P, L, S, T, N): la consonante se queda y cada vocal viene a su lado
(«ma», «me»… con un dibujo que empieza así; la consonante no se nombra, solo la sílaba): dos las junta la app y luego ella toca cada vocal;
**Primeras palabras**: la palabra en trozos («ga… to… juntos: ¡gato!»), de dos y de tres trozos; ella toca cada trozo;
**Formas y colores**: cuatro colores (rojo, amarillo, azul, verde: «la fresa es de color rojo», y ella toca las cosas de ese color; las de otro
color se apartan diciendo de cuál son) y tres formas (círculo, cuadrado, triángulo: «esto es el círculo», el mismo en varios colores, y ella
toca esa forma entre otras); **Lógica**: series («¿qué viene después?»: las luces recorren la fila y el dibujo que sigue aparece en el hueco; ella
toca el que sigue y, si toca el otro, se repite la fila) y «¿cuál sobra?» (tres de una familia y uno que no; ella toca el que sobra).

En **Familia → Progreso**, debajo de cada asignatura con lecciones: cuántas ha visto y cuántas veces cada una (✨ = aún no).

No hay estrellas ni progreso que perder: solo se apunta que la ha visto (`estado/lecciones`, va en la copia de seguridad; el modo prueba tiene
las suyas). No suena música (no es zona de música) y cuenta en el tiempo diario. Lógica pura en `core/lecciones.js` (con pruebas); pantalla en
`ui/aprende.js` y `styles/aprende.css`, que **se descargan al abrir una lección** (no pesan en el arranque). Formato en «Formato del JSON».

## Trofeos al ganar una asignatura entera

Al terminar una sesión de una asignatura, si ya ha ganado **el nivel 3 en todos sus juegos** (basta una vez; el reto extra no hace falta) gana la
**🏅 medalla** de esa asignatura, y si **domina todos sus temas** (100 %), la **🏆 copa**. Se celebran **una sola vez**, por encima del final
de siempre: el trofeo grande con el icono de la asignatura, rayos de luz, confeti, Estrellita contenta y la voz («¡Has ganado todos los
niveles de Letras! ¡Una medalla para ti!»). Con ✅ sigue al final de siempre; con 📖 va a su álbum. Nada se pierde: si luego olvida algo, el
trofeo se queda. En el **álbum** aparece la página **🏆 Mis trofeos** (con el primero): una balda por asignatura, con lo que falta en silueta.
En Familia → Progreso salen junto a cada asignatura. Lógica pura en `core/trofeos.js` (con pruebas); se guardan en `estado/trofeos`
(`{ "<asignatura>/<medalla|copa>": fecha }`), así que el modo prueba tiene los suyos. Para verla sin ganarla: modo prueba → «Ver la
celebración de un trofeo».

## Estilos divididos (rendimiento)

`styles/app.css` (57 KB) es lo único que se carga al abrir la app. Los estilos de los juegos de las asignaturas y del taller
(`styles/juegos.css`, 36 KB), del álbum (`styles/album.css`), de Familia y Mis imágenes (`styles/adultos.css`) y de Jugamos en familia (`styles/mesa.css`) se cargan con
`cargarEstilos('<nombre>')` de `ui/estilos.js` al abrir su pantalla (una vez; la pantalla espera a que estén). Si un estilo nuevo es solo de
un juego, va en `juegos.css`; si es de una pantalla de adultos, en `adultos.css`; lo del mapa, la sesión y lo común, en `app.css`.

## Familia en pestañas

📊 Progreso (progreso y lo que más cuesta) · ⏰ Tiempo · 🔊 Sonido y voz (música, voz, efectos y frases para grabar) · 🖼️ Imágenes y temas ·
💾 Copias · ⚙️ Ajustes (curso, candados, animaciones, preguntas, dificultad, modo prueba, créditos). Siempre a la vista, fuera de las pestañas:
🎲 «Jugar en familia» (en la cabecera), el aviso de copia pendiente y el modo prueba cuando está activo. Se recuerda la última pestaña mientras
la app sigue abierta. En la prueba en navegador: `entrarFamilia('sonido')` o `pestana('copias')` antes de tocar algo de una pestaña.

## Temas de temporada
La app cambia sola de apariencia según la época (`core/temporadas.js` decide cuál toca; `ui/temas.js` y `ui/sprites.js` lo dibujan):
vuelta al cole (septiembre), otoño (octubre y noviembre), **Halloween** (24 oct. – 1 nov.), **Navidad** (1 dic. – 6 ene.), invierno
(7 ene. – feb.), **Carnaval** (la semana anterior al martes de carnaval; se calcula cada año con la Pascua), primavera (marzo a mayo)
y verano (junio a agosto). Cada tema cambia: los colores del mapa, sus 6 **decorados cartoon** (árbol de Navidad, calabaza, helado…),
una capa de dibujos sobre los fondos de cada asignatura, un **accesorio de Estrellita** (gorro de Papá Noel, sombrero de bruja, antifaz,
gafas de sol…), los destellos y el confeti, y un **ambiente** que cae despacio (copos, hojas, pétalos, confeti; se apaga con
«Animaciones»). Solo es apariencia: el progreso y las recompensas no cambian y nada «desaparece» al acabar el mes.
Todos los dibujos son SVG propios. En **Familia → Temas de temporada** se elige: automático (por defecto), ninguno o ver siempre uno
(sirve para probarlos), y se pueden apagar Navidad, Halloween y Carnaval.
**Tus imágenes en los temas** (Familia → Temas de temporada → «Tus imágenes para los temas»): para cada tema se pueden poner imágenes
propias (mejor PNG con fondo transparente) en los 6 decorados del mapa, en lo que cae de ambiente y en un **personaje de visita** junto
a Estrellita. Se guardan solo en la tablet (clave `tema/<tema>/<hueco>`), entran en la copia de seguridad y, si un hueco queda vacío, se
ve el dibujo cartoon de la app. Hay un botón para rellenar de una vez los huecos vacíos con varias imágenes (en orden).
Para un tema nuevo: su entrada en `TEMAS` (`core/temporadas.js`) y en `APARIENCIA` (`ui/temas.js`), y si hace falta, dibujos en `ui/sprites.js`.

## Cambios tras las notas del modo prueba (3 dic.)
- **Cantidades con ilustraciones** (el 9 solo mostraba una manzana: las ilustraciones se estiraban al tamaño de la carta).
- **Avatar** (versión antigua, ya retirada: ahora es su ilustración con looks, mascotas y compañeros; ver «Mi personaje»).
- **Mis personajes**: se gana uno al terminar cada sesión (el que sale junto a ella en el final) y se ven en el álbum; los que faltan, en silueta.
- **Rótulos** con el nombre de cada asignatura en el mapa y de cada juego (con una frase de para qué sirve) al elegir juego.
- **Final de sesión**: nivel de la asignatura (1 a 4, con aviso al subir), estrellitas de lo dominado y botón ➡️ para pasar al siguiente juego.
- **Sumas y restas**: la explicación con los dibujos sale ya tras el primer fallo, hay un 💡 de ayuda a demanda y se pueden contar los dibujos tocándolos.
- **Colorear libre**: lápiz (dedo o S Pen) que pinta dentro de cada zona, goma, grosores, deshacer y el bote de pintura.
- **Memoria de parejas**: 4 parejas en el nivel 1, 6, 10 y 15 en el 4 (los números altos, solo en los niveles altos; en casa juega con 15). En «Jugamos en familia», de 8 a 15 parejas (15 por defecto).
- **Laberintos** de hasta 14×10 (solución de más de 70 casillas); desde el nivel 3 solo salen los grandes.
- **Formar palabras**: en el nivel bajo cada hueco enseña su letra tenue (como calcar), en el medio la primera; el 💡 da pista cuando se quiera y tras el primer fallo se guía.

## Niveles con candado, memoria con imágenes y personajes ganados
- **Niveles (1 a 4) por asignatura**, visibles al elegir juego. Se empieza en el 1; con **2 victorias** (una sesión con 2 de cada 3 preguntas sabidas) en el nivel
  más alto abierto se **abre el siguiente** y la próxima vez se juega con él, más difícil. Los cerrados llevan 🔒 y avisan «gana el nivel anterior». Se puede
  volver a un nivel más fácil. En Familia → Ajustes, **«Dificultad máxima (según la edad)»** limita el nivel más alto (3 está previsto para 4-5 años; el **4 es un reto extra** por si le va muy bien: más opciones, palabras y laberintos más largos, caminos más estrechos…).
  Un nivel N da a los juegos una dificultad N + 1, de 2 a 5 (`core/dificultad.js`; cada juego decide qué cambia); lo que ya tuviera guardado pasa al nivel equivalente.
- **Memoria**: en números, letras y colores se elige primero entre su modo de siempre y **🖼️ Imágenes** (parejas de imágenes iguales, con dibujos de la app y las
  **fotos de la familia** de Favoritos).
- **Colorear mis personajes** solo deja colorear los personajes **ganados jugando** (los de «Mis personajes» del álbum); los demás se ven en silueta.
- El personaje de visita de la bienvenida es ahora mucho más grande.

## Colorear mis personajes (taller)
En el taller, 🦸 **Colorear mis personajes**: elige uno de **⭐ Favoritos** (los que subes en Familia, también los de Disney y parecidos) y la app lo
convierte en un **dibujo de líneas** en grande, con el original al lado como modelo. Se colorea con ✏️ lápiz (dedo o S Pen; solo pinta dentro del personaje),
🪣 bote (rellena la zona entre líneas), 🧽 goma, tres grosores y ↩️ deshacer; ➖/➕ cambian cuántas líneas se ven; 💾 lo guarda en «Mis cuadros».
Funciona con imágenes de fondo transparente o blanco. Todo ocurre en la tablet (`core/relleno.js`: bordes, relleno e inundación, con pruebas).

## Fondos temáticos
Cada asignatura tiene su fondo (`ui/fondos.js`): un degradado suave con símbolos del tema muy tenues (letras en Letras, números en
Números, formas en Formas y colores, puzles y flechas en Lógica…). Están dibujados con SVG dentro de la app: no hay imágenes
descargadas ni derechos de nadie y pesan unos pocos KB. Para un tema nuevo, añade su entrada en `TEMAS`
(`tools/pruebas.mjs` comprueba que cada asignatura activa tiene el suyo).

## Álbum de pegatinas y taller

- **📖 Álbum** (colección): pegatinas de 4 temas (el reino, los animales, la cocina, el salón de belleza). Se consiguen
  **aprendiendo**: una por cada tema que llega a dominar y una por cada 3 sesiones terminadas (como mucho 2 por sesión;
  las demás esperan a la siguiente). Salen al final de la sesión. Lo que falta se ve como una silueta, nunca como algo
  perdido. Las estrellas siguen siendo para el personaje.
- **🖍️ Taller**: 🖌️ pintar libre (dedo o S Pen con presión, 14 colores, 3 grosores, goma, deshacer, y **sellos** con
  las pegatinas que ya tiene), 🖍️ colorear láminas, 🧱 construir libre (5 columnas, 5 formas de bloque) y 🖼️ **Mis
  cuadros**: lo que guarda con 💾 va a su álbum (solo en la tablet, dentro de la copia de seguridad).

## Jugamos en familia (juegos de mesa)

Cada juego tiene su zona **📖 Reglas del juego** en la pantalla de «¿quién juega?» (campo `reglas` del módulo, con botón 🔊 para escucharlas).

Al final del camino del mapa (🎲) y en Familia → «Jugar en familia». Son **juego libre**, como el taller: sin estrellas
ni progreso, **sin límite de tiempo** salvo que la familia lo ponga (Familia → Tiempo: «Jugamos en familia» y «Taller», cada uno con o sin
el límite del día; sin límite no gastan minutos y siguen abiertos desde «a dormir»; `ZONAS_TIEMPO` en `core/tiempo.js`) y **nadie pierde nada**: al final todos aplauden y quien gana lleva
corona 👑 (en los juegos de equipo, todos).

Antes de cada juego se eligen **los jugadores** (de 1-2 a 4, según el juego): cada uno con su **ficha** (su personaje,
una foto de la familia con su nombre —«le toca a papá»—, uno de sus personajes o una ficha de la app) y si juega una
**persona 👤 o la tablet 🤖**. La tablet juega **🐣 fácil** (se despista a menudo y deja ganar) o **🦉 lista**.
La app recuerda la última elección.

| Juego | Jugadores | Qué trabaja |
|---|---|---|
| 🪜 Escaleras y toboganes | 2-4 | Dado con puntos y contar casillas en voz alta; tablero de damero con marco (48 casillas), escaleras de colores y toboganes con curvas que no se cruzan (la ficha resbala por ellas), toboganes, regalos 🎁 (tiras otra vez), cohetes 🚀, lluvia 🌧️ (retrocedes 2) y siestas 💤 (un turno sin tirar) |
| 🪿 La oca | 2-4 | La oca de siempre, suave: 63 casillas en espiral, cada una con su dibujo, y el jardín en el centro; 13 ocas («de oca a oca y tiro porque me toca»), puentes, dados, posada, pozo, cárcel (2 turnos), laberinto y dragón; gana quien llega al jardín |
| 🃏 Memoria por turnos | 2-4 | Memoria; con vuestras fotos y sus personajes (6, 8 o 10 parejas) |
| ⭕ Tres en raya | 2 | Lógica espacial: la tablet lista gana si puede y tapa |
| 🔴 Cuatro en línea | 2 | Planificar: la ficha cae; filas, columnas y diagonales |
| Dominó | 2-4 | Emparejar: de dibujos, de puntos (0 a 5) o con vuestras fotos; las que encajan brillan |
| 🎱 Bingo | 1-4 | Reconocer números del 1 al 20 o dibujos; la casilla brilla si no la ve |
| 🕵️ Adivina quién | 1-4 | Razonar por descarte: cada respuesta tumba a los que no encajan (y se explica). 12 personajes con 4 preguntas y 24 con 6 u 8 (`personajesAdivina`); pregunta «¿es una niña?» |
| 🌀 Carrera de laberintos | 1-4 | Dado + buscar el camino al tesoro del centro; las casillas a las que llega brillan |
| 🧩 Puzle en equipo | 1-4 | 4, 9 o 16 piezas de vuestras fotos, sus personajes, sus cuadros o dibujos |
| ⛵ Hundir la flota | 2 | Buscar por casillas y recordar dónde se ha mirado; duelo o juntos contra la tablet |
| El topo | 2 | Atención y reflejos, con la pantalla partida (la mitad de enfrente, girada). Duelo con reloj (45 o 60 s) o «juntos» sin reloj; ventaja opcional para la pequeña; la nube dormida para su jardín un segundo |
| 🍓 Atrapa la fruta | 2 | Contar hasta 20 o 30 en una rejilla, con la pantalla partida; tres velocidades a elegir, y las frutas van cada vez más rápido. El arcoíris vale 2; la bota y el calcetín paran 3 segundos a quien los toca, sin quitar frutas |
| Parchís | 2-4 | Contar casillas y elegir ficha: el tablero de siempre (68 casillas, 12 estrellas seguras, pasillo de 7 y casa por color), con 1, 2 o 4 fichas. Se sale con cualquier número, el seis tira otra vez y para entrar en la meta hace falta el número exacto (si se pasa, rebota). La ficha comida rebota solo hasta la última estrella por la que pasó |
| 🔍 Las diferencias | 1-4 | Observar: 3, 4 o 5 cambios entre dos láminas (jardín, mar, juguetes, espacio), en equipo, tres láminas por partida; pista con 💡 |

**Tableros dibujados** (`ui/mesa/tableros.js`, SVG; medidas en `core/tableros.js`, con pruebas): escaleras, oca y parchís. Se dibujan una vez (la oca, distinta en vertical) y las fichas
se mueven encima en HTML. Imágenes opcionales de la familia: `oca-…`, `escaleras-…` y `parchis-…` (`IDS_TABLEROS`); sin ellas, los dibujos de la app.

**Pantalla partida** (`ui/mesa/dividida.js`): se toca con `alTocar` (pointerdown), porque Chrome solo manda `click` del primer dedo y aquí hay varias manos a la vez.
Lógica aparte, con pruebas: `core/reflejos.js`, `core/parchis.js` y `core/diferencias.js` (escenas en `ui/mesa/diferencias-escenas.js`).
**Imágenes de la familia**: `topo-normal|fiesta|nube`, `fruta-bota|calcetin` y el fondo de cada escena, `escena-jardin|mar|juguetes|espacio` (400 × 340, se guarda entero; con él no hay cambios de color del fondo).

La lógica de los juegos (tableros, turnos y cómo juega la tablet) está en `core/mesa.js`, con pruebas; las pantallas en `ui/mesa/`.

## Tus imágenes: cada una en su apartado

En Familia → **Mis imágenes** cada apartado dice **para qué se usa** lo que subes (todo se queda solo en la tablet):

- **⭐ Estrellita (la mascota)**: `estrella-idle`, `estrella-saluda`, `estrella-feliz`, `estrella-pensando`, `estrella-duerme`, `estrella-celebra` y `estrella-<tema>` (colegio, otono, halloween, navidad, invierno, carnaval, primavera, verano). Sustituyen al dibujo de la app.
- **🗓️ Ella de temporada**: `tema-colegio.png`, `tema-otono`, `tema-halloween`, `tema-navidad`, `tema-invierno`, `tema-carnaval`, `tema-primavera`, `tema-verano` (ella andando con la mochila vestida de la época): portada y mapa durante esa temporada. Se suben con «🧒 Añadir varias imágenes».
- **👪 Álbum «Mi familia»**: las fotos de 👪 Fotos de la familia se ven en grande (con su nombre dicho en voz) en una página del álbum. «📷 Añadir varias imágenes» manda a ese apartado los archivos llamados `familia-1.png`, `familia-2.png`…
- **🧒 Mi personaje (ella)**: su ilustración (hecha por la familia, p. ej. con Gemini), una imagen por hueco fijo (`yo/<nombre>`). Se sube **todo de golpe** con
  «Añadir varias imágenes»: el nombre del archivo dice cuál es (PNG con fondo transparente; mayúsculas, tildes y extensión no importan):
  - **Su look de siempre**: `pie` (mapa, barra de juegos, Mi avatar), `celebra` (o `look-base-celebra`; final de sesión, trofeos, compras), `saluda` (portada y primer saludo), `duerme` (pantalla de «a dormir»; con el conejito), y reservadas `tobogan`, `mochila`, `canta`, `lado`, `espalda`.
  - **Looks** (12): `look-<id>-pie` y `look-<id>-celebra` (princesa, hada, astronauta, pirata, cocinera, pintora, bailarina, sirena, conejita, unicornio, invierno, superheroina).
    Con un look puesto, todos los sitios usan su `pie` (la cabeza en los círculos pequeños) y su `celebra` al terminar y al comprar; si falta `celebra`, usa `pie`.
  - **Mascotas** (6): `mascota-<id>` (pajaro, hamster, perro, gato, conejo, tortuga): salen abajo a la derecha de Mi avatar, el final de sesión y la compra.
  - **Compañeros que flotan** (6): `comp-<id>` (mariposa, hada, globo, nube, dragon, pajaro): arriba a la izquierda, con un balanceo suave.
  Sin la imagen de un look se ve un dibujo de reserva (una estrella con cara); la tienda sigue funcionando. **Nunca va al repositorio** (es ella): se queda en la tablet y en la copia de seguridad.
  **Para añadir un look nuevo**: una línea en `LOOKS` de `core/avatar.js` y sus dos imágenes; el resto (tienda, pruebas, nombres de archivo) sale solo.
- **🦸 Personajes** (tipo Disney y parecidos): premio al terminar una sesión (se ganan jugando y quedan en su álbum),
  Taller → **Colorear mis personajes** (solo los ganados), fichas, memoria, dominó y puzle de **Jugamos en familia**,
  memoria con imágenes, contar y sellos al pintar. Se les puede poner nombre (✏️).
- **👪 Fotos de la familia**: fichas de cada jugador en Jugamos en familia, **con su nombre** («le toca a papá»),
  memoria por turnos y con imágenes, puzle en equipo y dominó con vuestras fotos.
- **🔤 Letras y números (otro estilo)**: una imagen por letra (`A.png` … `Z.png`) y número (`0.png` … `9.png`) para cuando se
  **muestran** en los juegos (preguntas, opciones, bingo…); no cambia cómo se escribe ni se traza. Solo mayúsculas y números de una o
  dos cifras; si falta alguna, se ve la letra normal. Se suben todas a la vez con «Añadir varias letras y números».
- **📷 Fotos para los dibujos de la app**: cambia cualquier dibujo por una **foto vuestra** (un juguete, una fruta, un animal…) y
  sale en **todos** los juegos donde aparece. Para poner muchas de golpe, nombra cada foto como el dibujo
  (`gato.jpg`, `fresa.jpg`, `La corona.png`; da igual el artículo, las tildes o las mayúsculas) y elígelas todas con
  «Añadir varias imágenes»: si se llama como un dibujo de la app, lo sustituye en todos los juegos; si no, pasa a 🦸 Personajes.
  Las imágenes con fondo transparente se ajustan enteras a un cuadrado; las fotos normales se recortan por el centro.
  En «Ver todos los dibujos» está la lista completa con sus nombres (y para cambiar o quitar una).
- **🎄 Temas de temporada**: decorados del mapa, lo que cae despacio y el personaje de visita (junto a Estrellita y en la bienvenida).
- **🖼️ Sus cuadros**: lo que pinta en el taller (su álbum y el puzle en equipo); desde aquí se pueden borrar.
- **📍 Solo en un sitio concreto** (por asignatura): el dibujo de una pregunta concreta. Por ejemplo, su dibujo de un sol
  en «¿Con qué letra empieza sol?». Con ↩️ vuelves al de la app.

Los nombres de las fotos se guardan en el almacén `estado` (`nombresImagenes`) y viajan en la copia de seguridad.

Al elegir una foto (de la galería o haciéndola con la cámara) se abre el **recortador**:

- Un dedo mueve el dibujo; dos dedos (o ➖ ➕) lo amplían; ⟳ lo gira.
- ✨ deja **blanco el papel** de un dibujo fotografiado y quita sombras y luz amarilla.
  Se activa solo cuando la foto parece un papel; púlsalo para quitarlo o ponerlo.
- ✓ guarda un cuadrado de 512×512 px comprimido en WebP (o JPEG en Safari): ocupa unos 10–60 KB.

Las imágenes **se guardan solo en la tablet** (IndexedDB), nunca se suben a GitHub ni a internet,
y viajan dentro de la copia de seguridad. «Borrar progreso» no las borra.
**Fotos en el repositorio** (para que estén en cualquier tablet sin subirlas a mano): si me pasas fotos **hechas por
vosotros de cosas corrientes** (sin personas, sin datos de casa, sin personajes con derechos), se añaden con
`node tools/anadir-fotos.mjs <carpeta>` (necesita ImageMagick): el nombre del archivo dice qué dibujo sustituye
y se guardan recortadas a 512 px en `imagenes/fotos/`. Una foto de la tablet tiene prioridad sobre una del repositorio,
y esta sobre la ilustración. El repositorio es público: lo personal, siempre solo en la tablet.

Aun así, ten en cuenta que usar imágenes de personajes con derechos de autor solo está cubierto,
como mucho, para un uso estrictamente privado en casa: no las compartas ni las publiques.

## Modo prueba (para revisar la app tú)

Familia → **Entrar en modo prueba**. La app se reinicia con una franja amarilla «🧪 Prueba» abajo a la izquierda.

- Usa **datos aparte**: puedes jugar, comprar en la tienda, subir imágenes o cambiar ajustes
  sin tocar nada de tu hija. Al salir, todo vuelve a estar como lo dejó ella.
- Botón **📝** en cualquier pantalla: escribe lo que has visto (un fallo, algo confuso, una idea).
  Se guarda con la pantalla y la pregunta en la que estabas. **Los errores técnicos se apuntan solos.**
- En Familia (con el modo activo): **marcar la respuesta correcta** para ir rápido, **darte 50 ⭐**,
  ver la **pantalla de «a dormir»**, **adelantar un día** (para probar el repaso espaciado),
  **copiar las notas** para pegárselas a Claude, empezar de cero o salir.
- En modo prueba no hay límite de tiempo, salvo que lo pongas para probarlo.

Qué conviene revisar en la tablet:
1. ¿Se oye bien la voz? Prueba varias en Ajustes → «Voz en español».
2. ¿Los botones se tocan bien con el dedo y no hay nada demasiado pequeño, en horizontal y en vertical?
3. ¿Se entienden las preguntas solo de oído, sin leer?
4. ¿Las palabras y los dibujos de ejemplo son los que usaríais vosotros?
5. Falla a propósito: ¿la ayuda es clara y amable?
6. Sube una foto de un dibujo en «Mis imágenes»: ¿queda bien recortada y con el papel blanco?
7. Pon un límite de 10 minutos y comprueba que el final es tranquilo.

## Ejecutar en local

Hace falta un servidor web estático, porque los módulos ES no funcionan abriendo el archivo con doble clic:

```sh
python3 -m http.server 8000
# o: npx http-server -p 8000
```

y abrir <http://localhost:8000>.

- En `localhost` el service worker está desactivado para que veas los cambios al momento.
  Para probar el modo sin conexión abre <http://localhost:8000/?sw>.
- Para probar en la tablet con la misma wifi, abre `http://<IP-del-ordenador>:8000`.
  Instalar la app y usarla sin conexión requiere HTTPS, así que eso solo se puede probar ya publicada.

Herramientas (necesitan [Node.js](https://nodejs.org/) 20 o superior; no instalan nada):

```sh
node tools/comprobar.mjs        # valida los JSON de contenido y los imports del código
node tools/pruebas.mjs          # pruebas del repaso adaptativo y de las frases
node tools/listar-frases.mjs    # frases para grabar y su nombre de archivo
node tools/preparar-publicacion.mjs _site   # genera la carpeta que se publica
node tools/prueba-navegador.mjs _site       # prueba la app en un navegador real (necesita Playwright)
npm run todo                    # todo lo anterior seguido
```

**Red de seguridad:** cada subida a GitHub pasa estas comprobaciones automáticamente
(workflow `comprobar.yml` en cualquier rama y `publicar.yml` en `main`). La prueba en navegador
recorre la app como lo haría la niña (todas las asignaturas, una sesión completa, repaso, avatar)
y como un adulto (Familia, Mis imágenes, copia de seguridad, uso sin conexión). **Si algo falla,
no se publica** y la tablet sigue con la última versión buena.

Las normas del proyecto y las recetas para ampliarlo están en **[CLAUDE.md](CLAUDE.md)**.

## Estructura

```
index.html, app.js        Entrada y navegación entre pantallas
manifest.webmanifest      Datos de la PWA (nombre, iconos, orientación)
sw.js                     Service worker (uso sin conexión)
content/                  CONTENIDO (separado del código)
  indice.json             Cursos y sus asignaturas, en orden
  infantil-4/             Un JSON por asignatura del curso (vocales.json, numeros.json…)
  comun.json              Frases comunes
games/                    Un módulo por tipo de juego, todos con la misma interfaz
  indice.js               Registro de juegos y descripción de la interfaz
  elegir.js               ✅ Elegir la opción correcta
  contar.js               ✅ Arrastrar objetos a la cesta contando
  memoria.js              ✅ Memoria de parejas
  globos.js               ✅ Tocar los globos pedidos
  clasificar.js           ✅ Arrastrar dibujos a su caja
  trazar.js               ✅ Seguir caminos con el dedo o el S Pen
  laberinto.js            ✅ Laberintos generados al momento
  unir.js                 ✅ Unir cada letra o número con su pareja (vocales, letras, números, palabras)
  busca.js                ✅ Tocar el animal que está encima/debajo/dentro/cerca… de la caja (nociones espaciales)
  unir-puntos.js          ✅ Unir puntos y descubrir el dibujo
  palabras.js             ✅ Formar palabras con letras
  colorear.js             ✅ Pintar partes de un dibujo del color pedido
  construir.js            ✅ Torres de N bloques y copiar torres de colores
core/                     Lógica sin interfaz
  db.js                   IndexedDB (con respaldo en memoria)
  progreso.js             Aciertos y fallos por ítem
  repaso.js               Repetición espaciada (cajas de Leitner)
  planificador.js         Qué se pregunta en cada sesión
  barras.js               Las barras de la mascota (bajan con las horas, nunca del todo)
  cuidar.js               Cuidar a la mascota: qué come cada una, adornos, corazones y frases
  avatar.js               Catálogo del avatar: looks, mascotas y compañeros (datos y precios; el dibujo está en ui/yo.js)
  tienda.js               Estrellas y desbloqueos
  imagenes.js             Dibujos y fotos propios guardados en la tablet (y su uso en los juegos)
  coleccion.js            Pegatinas del álbum: cuándo se ganan (puro, con pruebas)
  trofeos.js              Medalla y copa por asignatura: cuándo se ganan (puro, con pruebas)
  mesa.js                 Juegos en familia: tableros, turnos y la tablet como jugadora (puro, con pruebas)
  emoji.js                Reconocer emojis y su código (para las ilustraciones)
  geometria.js            Seguir trazos, remuestrear caminos (para trazar y unir puntos)
  audio.js                Grabaciones /audio/<id>.mp3 o voz del navegador
  sonidos.js, banco.js    Efectos grabados (sonidos/efectos.json) y cómo se cargan los bancos de sonidos
  musica.js               Música de ambiente compuesta (con instrumentos grabados): melodías, zonas y volumen bajo la voz
  (ui/efectos.js          Confeti, lluvia de estrellas, destellos: solo transform/opacity y se limpian solos)
  ajustes.js, copia.js, frases.js, contenido.js
ui/                       Pantallas: inicio (mapa), sesión, álbum, taller, avatar/tienda, familia, mis imágenes
  mesa/                   Jugamos en familia: index (menú), comun (jugadores, fichas, turnos, dado, final) y un archivo por juego
  pintar.js, colorear.js, laminas.js, bloques.js   Pintar libre, láminas para colorear y bloques de construir
  ilustraciones.js, mascota.js                     Dibujos en lugar de emojis (y fotos) y Estrellita
  recortar.js             Recortador táctil y «aclarar papel»
  lapiz.js, arrastrar.js  Dedo o S Pen (se ignora la palma) y arrastre común de los juegos
styles/app.css            Estilos del arranque (juegos.css, album.css, adultos.css y mesa.css se cargan con su pantalla: ui/estilos.js)
icons/                    Iconos de la app (icono.svg es el original)
audio/                    Grabaciones con tu voz (ver docs/GRABAR-AUDIO.md)
tools/                    Herramientas para el ordenador (no se publican)
.github/workflows/        Comprobación de cada cambio y publicación automática en GitHub Pages
CLAUDE.md                 Normas del proyecto y recetas para ampliarlo
```

## Cursos

El contenido se organiza por cursos en `content/indice.json`. Ya están creados
**Infantil 4 años** (con contenido), **Infantil 5 años** y **1º de Primaria** (vacíos, listos para llenarse).

- El curso actual se elige en Familia → Ajustes. El inicio muestra las asignaturas de ese curso.
- El repaso inteligente (✨) sigue mezclando todo lo ya aprendido, también de cursos anteriores.
- El progreso no se pierde al cambiar de curso ni al mover una asignatura de curso:
  se guarda por id de asignatura, que es único en todos los cursos.

## Progreso y repaso adaptativo

Por cada ítem (por ejemplo, `vocales/a`) se guarda: aciertos a la primera, fallos,
resultado y fecha del último intento, caja de repaso, fecha del próximo repaso y
con qué otros ítems se confunde.

El repaso usa **cajas de Leitner**. Cada ítem está en una caja del 0 al 6, que
fija cuántos días esperar hasta volver a preguntarlo: 0, 1, 2, 4, 7, 15 y 30 días.

- Si acierta a la primera cuando toca repasarlo, sube una caja. Si acierta el mismo ítem varias veces el mismo día, no sube más.
- Si falla, vuelve a la caja 0 y se pregunta pronto.
- Al preparar la sesión, primero entra lo que toca repasar y más falla, después lo nuevo y
  de vez en cuando algo ya dominado para que se sienta capaz.
- «Dominado» quiere decir caja 3 o más: lo ha acertado en repasos de al menos 3 días distintos.

El **repaso inteligente** (✨) mezcla ítems de todas las asignaturas con ese mismo criterio.

## Añadir una asignatura nueva

1. Crea `content/<curso>/<id>.json`. El `id` tiene que coincidir con el nombre del archivo,
   ir en minúsculas con guiones y no repetirse en ningún otro curso.
2. Añade el `id` a la lista `asignaturas` de su curso en `content/indice.json`, en el orden en que quieras que salga.
3. Ejecuta `node tools/comprobar.mjs` y pruébala en local.
4. Mientras esté a medias, deja `"estado": "preparada"`: así no se ve en la app.

### Formato del JSON

```jsonc
{
  "id": "vocales",                       // = nombre del archivo
  "titulo": "Vocales",                   // solo lo ven los adultos (pantalla Familia)
  "estado": "activa",                    // "activa" se ve; "preparada" queda oculta
  "icono": { "tipo": "texto", "valor": "AEI" },   // un "visual" (ver abajo)
  "color": "#ff8a65",                    // color de la baldosa
  "idioma": "es-ES",                     // idioma de la voz ("en-GB" en inglés)
  "juegos": ["elegir", "trazar"],        // juegos que la usan (solo salen los disponibles)
  "presentacion": "¡Vamos a jugar con las vocales!",   // se dice al empezar
  "emojisContar": ["🍎", "⭐"],          // (opcional) emojis para el visual "cantidad"

  "elegir": {                            // configuración del juego «elegir»
    "opciones": 3,                       // cuántas opciones se ven
    "modos": [                           // tipos de pregunta; se elige uno al azar
      { "id": "donde", "decir": "¿Dónde está la {decir}?", "opcion": "texto" },
      { "id": "empieza", "decir": "¿Con qué letra empieza {ejemplo.palabra}?",
        "estimulo": "ejemplo.emoji", "opcion": "texto" }
    ]
  },

  "items": [                             // lo que se aprende y se mide
    {
      "id": "a",                         // único en la asignatura; no lo cambies o se pierde su progreso
      "texto": "A",                      // lo que se ve
      "decir": "a",                      // cómo se dice
      "ejemplos": [ { "emoji": "🐝", "palabra": "abeja" } ]
      // otros campos opcionales: "emoji", "color", "forma", "cantidad"…
      // o los que inventes ("animal", "sonido") para usarlos en las frases
    }
  ]
}
```

**Modos del juego «elegir»**

- `decir`: la frase que se dice. `{campo}` se sustituye por ese campo del ítem y
  `{ejemplo.campo}` por el de uno de sus `ejemplos` elegido al azar.
- `estimulo` (opcional): lo que se enseña en grande encima de la pregunta.
- `opcion`: lo que aparece en cada botón. Los distractores salen de otros ítems de la misma asignatura.
- `explicar` (opcional): la frase de la ayuda cuando le cuesta, con los mismos `{campos}`
  (por ejemplo, `"{ejemplo.palabra} empieza por la {decir}."`). Si no hay, se usa una pista común.
- El número de opciones lo decide la dificultad adaptativa (de 2 a 4); `opciones` solo es el valor de partida.
- Cada modo solo se usa con los ítems que tienen todos los campos que nombra. Así
  se pueden mezclar colores y formas en la misma asignatura (ver `formas-colores.json`).

**Juego «contar»** (para asignaturas con ítems que tengan `cantidad` de 1 a 20):

```jsonc
"contar": { "objetos": [ { "emoji": "🍓", "uno": "una fresa", "varios": "fresas" } ] }
```

Se dice «Pon {número} {varios} en la cesta» (o «Pon {uno} en la cesta» si es 1). Hacen falta `uno` y `varios`
porque el español cambia el género y el plural. Si no hay un objeto de la lista, se usan los favoritos de «Mis imágenes».

**Juego «memoria»**: qué se ve en cada carta de la pareja, con los mismos nombres que los visuales:

```jsonc
"memoria": { "a": "texto", "b": "ejemplo.emoji" }   // letra y dibujo (usa el primer ejemplo del ítem)
"memoria": { "a": "texto", "b": "cantidad" }        // número y cantidad
"memoria": { "a": "color", "b": "ejemplo.emoji" }   // color y objeto de ese color
```

En Letras y Vocales la pareja es **la misma letra** (A y A), sin dibujos; en Primeras palabras es **la inicial y su dibujo** (modo «Letras», cada inicial una sola vez). Parejas por nivel: 4, 6, 10 y 15 (los números altos, solo en los niveles 3 y 4).
Cada asignatura lista sus juegos en `"juegos"`; `node tools/comprobar.mjs` avisa si un juego listado no puede jugarse.

**Juegos de «Lógica»** (`content/infantil-4/logica.json`; los tres comparten asignatura y filtran sus ítems):
- «serie»: ítems `{ "serie": { "patron": "AAB", "nivel": 2 } }` y `"serie": { "conjuntos": [[6+ emojis], …] }`.
- «sombras»: ítems `{ "sombra": true, "emoji": "🐱", "decir": "el gato" }`.
- «ruta»: ítems `{ "ruta": { "cols": 4, "filas": 4, "salida": [0,3], "meta": [3,0], "obstaculos": [[1,2]] } }` (columna, fila desde 0).
  `tools/pruebas.mjs` comprueba que todos los mapas tienen solución de 2 a 8 pasos.

**Juegos «calcular», «sílabas», «lugar», «ordenar» e «intruso»**:
- calcular: ítems `{ "calculo": { "op": "+", "a": 2, "b": 1 } }` (`+` sumar, `-` restar, `=` ¿dónde hay más?) y `"calcular": { "objetos": [...] }`.
- sílabas: cada ítem de `palabras.json` lleva `"silabas": ["ga","to"]` (`tools/pruebas.mjs` comprueba que juntas forman la palabra).
- fábrica: cada ítem de `silabas-lectura.json` es una sílaba `{ "id": "pa", "texto": "PA", "decir": "pa", "consonante": "P", "vocal": "A", "ejemplos": [{ "emoji": "🦆", "palabra": "pato" }] }` (los ejemplos deben empezar por la sílaba; `tools/pruebas.mjs` lo comprueba). Para otra consonante, añade sus 5 vocales. Opcional: `"fabrica": { "decir": "Junta las letras para decir {decir}." }`.
- lugar: ítems `{ "lugar": { "zona": "arriba", "frase": "encima de" } }` y `"lugar": { "ancla": "📦", "animales": [...] }`.
- ordenar: ítems `{ "ordenar": { "n": 3, "sentido": "menor" } }` y `"ordenar": { "objetos": [...] }`.
- intruso: ítems `{ "intruso": true }` y `"intruso": { "grupos": [ { "id", "todos", "este", "elementos": [...] } ] }`.

**Juego «colorear»**: usa los ítems con `color` (y `decir`). Opcional: `"colorear": { "decir": "Pinta {parte} de color {decir}." }`.
Las láminas están en `ui/laminas.js` (partes con nombre para la voz).

**Juego «construir»**: `"construir": { "modo": "torre" }` (ítems con `cantidad` de 1 a 10: «Construye una torre de N bloques»)
o `"construir": { "modo": "copiar" }` (ítems con `color`: copiar una torre modelo).

**Juego «globos»**: modos como los de «elegir» (`decir` con `{campos}` y `globo`, lo que lleva cada globo):

```jsonc
"globos": { "modos": [
  { "id": "letra", "decir": "¡Revienta los globos de la {decir}!", "globo": "texto" },
  { "id": "color", "decir": "¡Revienta los globos de color {decir}!", "globo": "color" }   // con "color", el globo es de ese color
] }
```

**Juego «clasificar»**: cada ítem es una caja y sus `ejemplos` (con `emoji`) son los dibujos que se arrastran:

```jsonc
"clasificar": { "caja": "texto", "objeto": "ejemplo.emoji", "decir": "Mete cada dibujo en la caja de su letra." }
```

**Juegos con lápiz** (asignatura `trazos`). Los ítems de cada juego tienen su propio campo:

```jsonc
"trazar":    { "parejas": [ { "personaje": "👸", "meta": "🏰", "frase": "Lleva a la princesa hasta el castillo." } ] },
"laberinto": { "parejas": [ { "personaje": "🐰", "meta": "🥕", "frase": "Busca el camino del conejito hasta la zanahoria." } ] },
"items": [
  // Trazar: "trazos" = lista ordenada de trazos; cada trazo, lista de puntos [x, y] en una caja de 0 a 100.
  { "id": "zigzag", "decir": "el zigzag", "trazos": [ [[10, 72], [26, 28], [42, 72], [58, 28]] ] },
  // Laberinto: solo el tamaño; el laberinto se genera al jugar.
  { "id": "laberinto-3", "decir": "un laberinto mediano", "laberinto": { "cols": 6, "filas": 5 } },
  // Unir puntos: puntos en orden (mínimo 9 de separación, entre 3 y 97), con el dibujo que sale al final.
  { "id": "puntos-corona", "decir": "una corona", "emoji": "👑", "color": "#ffca28", "puntos": [[14, 80], [14, 38], [32, 58]] },
  // Con "etiquetas": "letras" los puntos son A, B, C… en vez de 1, 2, 3…; "emojiPos"/"emojiTam" colocan el dibujo final.
]
```

**Juego «palabras»** (asignatura `palabras`): cada ítem es una palabra, con su dibujo; `distractores` son las letras de más que sobran.

```jsonc
"palabras": { "distractores": 2 },
"items": [ { "id": "sol", "texto": "SOL", "decir": "sol", "emoji": "☀️" } ]   // texto en MAYÚSCULAS, sin tildes
```

`node tools/comprobar.mjs` valida todo esto (puntos demasiado juntos, trazos fuera de la caja, palabras con tildes…).
Para añadir trazos con un dibujo nuevo o laberintos más grandes basta con ampliar la lista de ítems.

**Visuales** (`estimulo`, `opcion`, `icono`): el valor es el nombre de un campo
del ítem, o `ejemplo.<campo>`. El tipo de visual depende del nombre del campo:

| Campo                  | Se ve como                                                  |
| ---------------------- | ----------------------------------------------------------- |
| `texto` / `palabra`    | letras o números grandes                                    |
| `emoji`                | un emoji                                                    |
| `color`                | un círculo de ese color (`"#e53935"`)                       |
| `forma`                | `circulo`, `cuadrado`, `triangulo`, `rectangulo`, `estrella`, `corazon`, `rombo`, `ovalo` |
| `cantidad`             | ese número de emojis (de `emojisContar`) o de dibujos favoritos |

Cualquier `emoji` del contenido (de un ítem o de un ejemplo) es un hueco donde la familia
puede poner su propio dibujo desde la tablet. La clave del hueco sale de la palabra del ejemplo
(`vocales/a/abeja`): si cambias la palabra en el JSON, ese dibujo deja de usarse.

**Aprende (minilecciones)**: en la asignatura, `aprende.lecciones` (y `aprende.objetos`, los dibujos con los que se cuenta; si no hay, los de
`calcular` o `contar`). El primer ejemplo (o el «hasta» de contar) lo hace la app («👀 mira») y los demás ella («✋ ahora tú»).

```jsonc
"aprende": {
  "objetos": ["🍓", "🧁"],
  "lecciones": [
    // contar: pone dibujos de uno en uno hasta "hasta"; con "base" (5 o 10) empieza con ese grupo («diez y tres: trece»).
    // "practica": números que ella cuenta tocando. "juego": con qué se practica después (▶️).
    { "id": "del-11-al-20", "icono": { "tipo": "cantidad", "valor": 20, "emoji": "💎" }, "decir": "Cuando tenemos diez…",
      "tipo": "contar", "base": 10, "hasta": 20, "practica": [12, 15], "juego": "contar" },
    // sumar / restar / comparar: "ejemplos" = parejas [a, b] (sumas hasta 10, restas con resultado, comparar dos cantidades distintas).
    { "id": "sumar-es-juntar", "icono": { "tipo": "texto", "valor": "1+1" }, "decir": "Sumar es juntar. ¡Mira!",
      "tipo": "sumar", "ejemplos": [[2, 1], [1, 2], [2, 2]], "juego": "calcular" },
    // letra (vocales, letras): "letra" es el id del ítem; usa sus 3 primeros ejemplos. "con": letras cuyos dibujos se mezclan en «ahora tú».
    { "id": "la-a", "icono": { "tipo": "texto", "valor": "A" }, "decir": "Vamos a conocer la a.", "tipo": "letra", "letra": "a", "con": ["e", "o"], "juego": "clasificar" },
    // silabas: los ítems con esa "consonante" (y su "vocal"); el primer ejemplo de cada sílaba es su dibujo.
    { "id": "con-m", "icono": { "tipo": "texto", "valor": "MA" }, "decir": "Cuando las letras se juntan…", "tipo": "silabas", "consonante": "M", "juego": "fabrica" },
    // palabra: ids de ítems con "silabas" (al menos 2 palabras: la primera la hace la app).
    { "id": "trozos", "icono": { "tipo": "emoji", "valor": "🐱" }, "decir": "Las palabras tienen trozos…", "tipo": "palabra", "palabras": ["gato", "luna", "mano"], "juego": "silabas" },
    // color / forma (formas-colores): ids de ítems con "color" o "forma"; "con" = los otros que se mezclan en «ahora tú».
    { "id": "color-rojo", "icono": { "tipo": "color", "valor": "#e53935" }, "decir": "Vamos a conocer el color rojo.", "tipo": "color", "color": "rojo", "con": ["amarillo", "azul"], "juego": "clasificar" },
    { "id": "forma-circulo", "icono": { "tipo": "forma", "valor": "circulo", "color": "#ba68c8" }, "decir": "Vamos a conocer el círculo.", "tipo": "forma", "forma": "circulo", "con": ["cuadrado", "triangulo"], "juego": "elegir" },
    // serie / intruso (lógica): patrones de letras A B C (dibujos de "serie.conjuntos") y ids de "intruso.grupos". El primero lo hace la app.
    { "id": "series-1", "icono": { "tipo": "texto", "valor": "AB" }, "decir": "Algunas cosas se repiten siempre igual.", "tipo": "serie", "series": ["AB", "AAB", "ABB"], "juego": "serie" },
    { "id": "que-sobra-1", "icono": { "tipo": "emoji", "valor": "🐶" }, "decir": "A veces uno no es como los demás.", "tipo": "intruso", "grupos": ["animales", "frutas", "vehiculos"], "juego": "intruso" }
  ]
}
```
Las frases de las lecciones son las `aprende…` de `content/comun.json` (salen en la lista de grabaciones). `node tools/comprobar.mjs` las valida.
El `id` de una lección no se debe cambiar (se perdería que ya la vio).

**Frases comunes** (felicitaciones, ánimos…) en `content/comun.json`. Si una
clave tiene una lista, se elige una frase al azar.

### Añadir un juego nuevo

Crea `games/<juego>.js` siguiendo la interfaz que se describe en `games/indice.js`:
`admite(asignatura)` y `jugar(ctx)`, que devuelve `[{ item, acierto, intentos, confusiones }]`.
Después añade su `import()` a `CARGADORES` en `games/indice.js` (con la misma clave que su `id`) y su id a `"juegos"` en los JSON que lo usen.
Los juegos **se descargan al abrir su asignatura** (`cargarJuegosDe`), no al arrancar: el mapa arranca con 227 KB de JS en vez de 416 KB.
Fuera de una sesión, `juegosDe()` y `juegoPorId()` solo ven los juegos ya cargados (antes, `await cargarJuegos()` o `cargarJuegosDe([asignatura])`).
De guardar el progreso, dar las estrellas y mostrar la barra de puntos se encarga la sesión (`ui/sesion.js`).

## Audio

**Voz natural con Piper (recomendado):** `docs/VOCES-PIPER.md` explica paso a paso cómo generar los 1.400 audios en español
con la voz libre `es_ES-davefx-medium` (CC0) usando `node tools/generar-voces.mjs`.

- Las frases se reproducen desde `audio/<id>.mp3` si existe. Si no, se usa la voz del
  navegador (en Android con los datos de voz de Google en español descargados y en iPad funciona sin conexión).
- Los efectos de los juegos y los instrumentos de la música son grabaciones (`sonidos/`, hechas con `tools/sones-app.py`: 190 y 330 KB); los de los cuentos también son grabaciones (`cuentos/sones/`).
- Cómo grabar y nombrar las frases con tu voz: **[docs/GRABAR-AUDIO.md](docs/GRABAR-AUDIO.md)**.

## Publicar en GitHub Pages

1. En GitHub: **Settings → Pages → Build and deployment → Source: «GitHub Actions»**.
2. Sube los cambios a la rama `main`. El workflow `.github/workflows/publicar.yml`
   valida el contenido, pasa las pruebas, prueba la app en un navegador y, solo si todo va bien, la publica.
   También se puede lanzar a mano desde **Actions → Publicar en GitHub Pages → Run workflow**.
3. La app queda en `https://<tu-usuario>.github.io/estrellitas/`.
4. En la tablet, abre esa dirección y:
   - **Android (Chrome)**: menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».
   - **iPad (Safari)**: botón Compartir → «Añadir a pantalla de inicio».
5. Ábrela una vez con internet. A partir de ahí funciona sin conexión.
   Cuando publiques cambios, la tablet los descarga sola la próxima vez que abra
   la app con conexión, y se ven al abrirla la vez siguiente.

> En las cuentas gratuitas de GitHub, Pages exige que el repositorio sea público.
> En el repositorio solo está el código, el contenido y, si las subes, tus grabaciones.
> El progreso de la niña nunca sale de la tablet.

## Privacidad y copias de seguridad

- Los datos y las imágenes propias están en el almacenamiento del navegador de la tablet. La app pide al
  navegador que no los borre, pero **si se borran los datos del navegador o se
  desinstala la app, se pierden**.
- Haz copias de vez en cuando: Familia → «Exportar copia» descarga un `.json` (incluye las imágenes).
  Para restaurarla (o pasarla a otra tablet): «Importar copia».
- Las copias exportadas no se deben subir al repositorio (`.gitignore` ya las excluye).

## Ilustraciones y mascota

Los emojis del contenido **no se muestran con la fuente del sistema**: `ui/ilustraciones.js` los sustituye
automáticamente por dibujos vectoriales guardados en `imagenes/emoji/<código>.svg` (estilo Fluent Emoji «con relieve»,
licencia MIT; ver `LICENCIAS.md`, que también se muestra en Familia). Si falta un dibujo, se ve el emoji normal.
- Al añadir un emoji nuevo al contenido: `npm install --no-save @iconify-json/fluent-emoji @iconify-json/twemoji @iconify-json/noto svgo`
  y `node tools/generar-ilustraciones.mjs` (`npm run comprobar` avisa si falta alguno).
- Cambiar de estilo: `node tools/generar-ilustraciones.mjs --estilo twemoji` (o `noto`, `openmoji`, `fluent-emoji-flat`).
- Los juegos con SVG usan `svgEmoji()` de `ui/ilustraciones.js`. Las imágenes propias de la familia siguen teniendo prioridad.
- **Estrellita** (`ui/mascota.js`) es la mascota animada (estados: idle, saluda, feliz, pensando). Sale en la bienvenida,
  el inicio y el final de cada sesión; se apaga con «Animaciones» o «reducir movimiento».

## Arreglos de la auditoría (22 de diciembre)

- **Repaso ✨**: siempre llega al final. Solo elige preguntas que algún juego sepa hacer (`sePuedePreguntar`), y si un juego falla, la sesión sigue.
- **Todos los niveles se pueden ganar** (ordenar 1, muñeco 1-2 y laberinto 4 tenían menos de 3 preguntas y nunca contaban como victoria).
- **Aciertos más fiables** (`core/acierto.js`): un fallo solo se perdona si había 4 cosas o más donde elegir. Ella no nota nada distinto.
- **Memoria**: una pareja que costó encontrar no baja en el repaso ni impide ganar (`neutro`); parejas de relleno para que los niveles sean distintos.
- **Copia de seguridad**: se revisa entera, pregunta antes (fecha, ítems, estrellas) y sustituye todo de una vez o nada; desactivada en modo prueba.
- **Guardado**: si la tablet no puede guardar, un aviso pequeño para los mayores; las estrellas y lo comprado se guardan juntos.
- **Sílabas, Palabras y Sumas** se abren al ganar el nivel 2 (antes el 3) en todos los juegos de las asignaturas que piden.
- **Jugamos en familia**: ▶️ arriba, siempre a la vista; reglas plegadas; la flota marca solo el barco hundido.
- **Pintar**: solo se dibuja el tramo nuevo (con 150 trazos y CPU ×6, de ~1.100 ms a menos de 1 ms por movimiento) y el dibujo a medias se guarda solo
  (`estado/borradorPintar`). Sin tiempo, puede terminar el dibujo, pero no empezar otro.
- **«Fuera»** ya se pregunta (solo comparado con «dentro»); Q y W tienen un dibujo más; voz natural en todas las frases en español que no llevan nombres de la familia.

## Misiones en casa con foto (22 de diciembre)

- Familia → Progreso: cada idea para practicar sin pantalla tiene **📷 Hecha, con foto** (cámara o galería) y **✅ Hecha**. Al guardarla se ve en grande, con voz, para enseñársela.
- «Otra cosa que ha hecho»: una foto de algo que no estaba en las ideas.
- Ella las ve en su álbum, página 📷 «Mis misiones» (aparece con la primera). Sin foto, sale el dibujo de la idea.
- En Familia se puede ver la lista, añadir o cambiar la foto y borrar (se borra también la foto). Una idea hecha no se vuelve a proponer en 30 días si quedan otras.
- Las fotos se guardan enteras a 960 px, sin los datos ocultos de la cámara (lugar y hora), solo en la tablet y en la copia de seguridad. Se guardan siempre
  en la partida de verdad, también en modo prueba, y no se pierden al empezar de cero.

## Los últimos 7 días e ideas para casa (22 de diciembre)

- Familia → Progreso → 🗓️ Los últimos 7 días: minutos de cada día, qué ha practicado, qué ha visto por primera vez, qué domina ya y qué conviene repasar.
- Debajo, tres ideas para practicar sin pantalla (primero, para lo que conviene repasar); cambian cada semana y con «Otras ideas». Están en `core/ideas.js`.
- Se apunta en la tablet (`estado/diario`, los últimos 35 días; va en la copia de seguridad). Empieza a contar al instalar esta versión.

## Entrar antes en las asignaturas, Progreso plegado y versión de la app (22 de diciembre)

- Los datos de una asignatura se leen todos a la vez mientras dura el saltito del mapa (antes, uno detrás de otro y al acabar).
- Familia → Progreso: cada asignatura plegada en su barra y, arriba, el trofeo que tiene más cerca.
- Familia → Ajustes → 📦 Versión de la app: qué PR hay en la tablet, cuál es el último publicado y un botón para actualizar.
- Arreglado: una versión nueva podía quedarse esperando para siempre (y la app, colgada al recargar) si la vieja recibía trabajo justo al entrar la nueva.

## Mapa y álbum más rápidos y cuánto falta para cada trofeo (22 de diciembre)

- **Lo que viene se prepara en los ratos libres** (`prepararDibujos` en `ui/ilustraciones.js`, de uno en uno): en la portada, los dibujos del mapa; en el mapa, el álbum
  (código, estilos, pegatinas de la familia y primera página); en el álbum, las demás páginas. En el mapa salen primero los lugares y, un fotograma después, los adornos.
  El salto de Estrellita en la portada dura 0,45 s (antes 0,7). Medido con CPU ×6 y las imágenes de la familia, hasta verse entero: portada → mapa de ~1.260 a ~730 ms;
  mapa → álbum de ~300 a ~215 ms (con los dibujos de la app, de ~750 a ~220); cambiar de página del álbum, de ~150 a ~40 ms (de ~580 a ~125).
- **Familia → Progreso**: en cada asignatura, qué falta para la 🏅 (juegos sin ganar en el último nivel de su edad y por cuál van) y para la 🏆 (temas por dominar).

## Cuentos animados
En «Jugamos en familia» → 🏰 Aventuras → **Cuentos**: una estantería con todos los cuentos, que se eligen por su portada (marcapáginas = empezado, ⭐ = ya leído). El primero, **Caperucita Roja**: 10 escenas que se mueven, con cosas que tocar (llenar la cesta, llamar a la puerta, contar las piedras…).
Se puede **escuchar** 👂 o **leer** 📖 (▶ pasa la frase; cada palabra se toca para oírla), parar, repetir la página y seguir otro día. Al acabarlo salen dos juegos: ordenar las escenas y «¿quién lo dijo?».
La primera vez necesita internet (7 MB); después funciona sin conexión. En Familia → Sonido y voz se pueden subir **vuestras grabaciones**, una por frase y con su número en el nombre del archivo: se quedan en la tablet.
El segundo, **Los tres cerditos**: 15 escenas (dar las bolsas, poner la paja, clavar la madera, contar 8 ladrillos, buscar con el catalejo, soplar con el lobo, cruzar el río saltando de tortuga en tortuga, cerrar las ventanas, huir por el camino, lanzar manzanas, bajar la cuesta dentro de un barril en 3D, averiguar por dónde quiere entrar el lobo, echar la sopa y encender los farolillos), con el mismo lobo, los mismos juegos del final y sus propias grabaciones de la familia. Sus tres casas están **en 3D**: la de ladrillos se levanta pieza a pieza (los ocho ladrillos de la niña van a su hueco), la de paja sale volando en haces y la de madera se cae tabla a tabla (`ui/cuentos/cerditos3d.js`, `casas3d.js`; si sus archivos no llegan, se cuenta la escena de siempre).

El tercero, **El gato con botas**: 15 escenas (desde el 31 de diciembre: partir el pan, vestir al gato y enseñarle a andar con las botas, atraer a los conejos y encontrar al que le quita el sombrero, saltar por los tejados, contar conejos, tirar de la cuerda para sacar a Juan del río, vestirlo, llevar la carroza entre las ovejas, llamar al castillo, saltar de lámpara en lámpara, cambiarle las piezas al ogro, girar la torre con el dragón detrás, el ratón, hacer un pan con su forma y su letra, y dibujar con cohetes). Habla de compartir, decir la verdad y perdonar.

Los tres tienen **sorpresas**: animales, flores y objetos que hacen una gracia al tocarlos y no cambian el cuento.

En cada escena hay además **sorpresas**: animales, luces, hojas o agua que hacen una gracia al tocarlas, sin cambiar el cuento.
Desde la portada se puede **ir a cualquier página** (🖼️), escuchando o leyendo; el cuento cuenta como acabado cuando se han visto todas. Cada cuento regala hasta **tres pegatinas** (al acabarlo una, dos y tres veces), en la página «Mis cuentos» del álbum.

Archivos: `core/cuentos.js`, `ui/cuentos/`, `styles/cuentos.css`, `cuentos/<id>/` y, para prepararlos, `tools/cuentos/`. Los sonidos, grabados, están en `cuentos/sones/` (receta: `tools/cuentos/sones.py`; créditos en `LICENCIAS.md`).

## El Reino de las Estrellas Perdidas

Aventura **cooperativa**, dentro de «Jugamos en familia» (pestaña 🏰 Aventuras; allí están también los cuentos): 6 paradas y el castillo para devolver las 5 joyas mágicas (repetir la melodía de las flores, cada cosa con su
sombra, el picnic del unicornio, el espejo diferente, la llave rota en trozos y las cosquillas al dragón). **Se guarda al ganar cada parada**; al terminar se gana una corona y
empieza otra aventura limpia, con retos nuevos y un poco más difíciles (4 niveles). Nadie pierde: al segundo fallo, pista. Tiene el límite de «Jugamos en familia» y no da estrellas.
Diseño en `docs/disenos/reino-estrellas-perdidas.md`; código en `core/reino.js`, `ui/reino/` y `styles/reino.css` (se cargan al abrirla). Imágenes de la familia: `reino-*` y
`fondo-reino-*` (Mis imágenes → «El Reino…»; ORDEN P de Gemini); sin ellas, dibujos de la app.

## Pendiente

- [x] **Su cuarto (2 ene.)**: lo que compra se usa. Contador de estrellas ganadas que nunca baja, ella y su mascota andan por el mapa, cuidar a la mascota, estudio de fotos con álbum.
- [x] **Barras de la mascota (2 ene.)**: comida, baño, pelo, juego y sueño bajan con las horas, como en los tamagotchis; nunca del todo, y los corazones no se pierden.
- [ ] **Un juego para cada vestido** (aprobado, para más adelante): cada look abre un juego pequeño suyo (cocinera, astronauta, sirena…).
- [ ] Dibujos de las mascotas en cada postura y del cuarto (orden AT-2…10 de Gemini): al llegar, conectar `cuarto-armario`, `cuarto-marco` y `cuarto-banera`.

- [x] **Caperucita, más larga** (29 dic.): 15 escenas y 91 frases; cuatro escenas nuevas, movimiento por secuencias de dibujos y puente de cuerdas. Falta la voz de la familia de las frases 61-91 y su prueba en la tablet.
- [x] **Los tres cerditos, más largo** (30 dic.): 15 escenas y 97 frases; se puede soplar de verdad con el micrófono (se enciende en Familia → Sonido y voz; no se graba nada). Falta la voz de la familia de las frases 59-97 y su prueba en la tablet.
- [x] **El gato con botas, más largo**: montado entero. Falta que lo pruebe la familia en la tablet y grabar sus 41 frases nuevas (63-103).
- [x] **Hansel y Gretel** (30 dic.): cuarto cuento de la librería, 15 escenas y 114 frases; la casa que revienta está calculada con Blender. Falta la voz de la familia y su prueba en la tablet.
- [ ] **El sastrecillo valiente** (aprobado el 29 dic.). Falta su guion.
- [ ] **Mejores maneras de ayudar en los cuentos** (pedido el 27 dic.): menos «toca aquí» y más gestos que se parezcan a lo que se hace de verdad (soplar, abrochar, remover, tirar de una cuerda). Por aprobar cuáles.
- [x] Las tres casas de Los tres cerditos, en 3D.
- [x] Cuentos: librería por páginas de 6, borrar los cuentos descargados (Familia → Copias), paseo en carroza más corto y pegatina de la abuelita limpia.
- [ ] **El Reino completo en profundidad**, zona a zona (diseño aprobado: `docs/disenos/reino-viaje.md`): el Jardín y el Palacio de las Sombras se juegan enteros en pruebas sueltas (`tools/reino/`); pasarán a la app con las demás zonas.
- [x] **El Reino más exigente y largo** (pedido tras probarlo): 4 pruebas por parada, 12 maneras de jugar, se guarda en cada prueba.
- [ ] **El Reino**: que la familia diga si la dificultad nueva es la justa (se elige en Familia → Ajustes: suave, normal o difícil; `dificultadReino`, `core/reino.js`).
- [x] **Pegatinas de aventura**: página «Mis aventuras» del álbum, 12, una por aventura terminada (`PAGINA_AVENTURAS`, `core/coleccion.js`; imágenes `peg-aventura-1…12`).
- [x] **Menú de Jugamos en familia por grupos** (`GRUPOS_MESA`, `ui/mesa/index.js`): tablero, cartas y fichas, pensar y rápidos.
- [x] **Mis imágenes → Ver todos los dibujos**: primero los que faltan; el pie y la mochila se suben como `dibujo-pie` y `dibujo-mochila`.
- [x] **Fondos de la familia en más pantallas**: `fondo-mesa`, `fondo-taller`, `fondo-album`, `fondo-avatar`, `fondo-dormir`, y `carta-dorso` (dorso de las cartas de la memoria). Orden T de Gemini.

- **Hundir la flota (20 dic.)**: 11.º juego de «Jugamos en familia» (`ui/mesa/flota.js`, lógica en `core/mesa.js`: `FLOTAS`, `flotaAlAzar`, `disparo`, `tiroDeLaTablet`). Mar de 4×4, 5×5 o 6×6 con barcos de 1-3 casillas; se esconden tocando un barco y un sitio (o 🎲 al azar), se busca tocando el mar («¡Agua!» / «¡Un barco!», y quien encuentra uno tira otra vez); gana quien encuentra antes todos. **Duelo** (2 jugadores, cada uno esconde los suyos; con dos personas hay pantalla de «pasa la tablet») y **Juntos contra la tablet** (el equipo esconde una flota y busca la de la tablet mientras ella busca la suya; siempre hay ganador). Barcos dibujados en SVG vistos desde arriba (giran bien); la familia puede cambiarlos (`flota-barco-1…3`, `flota-agua`, `flota-tocado`, `mesa-flota`, `mesa-op-equipo`: ORDEN K de `fotos-privadas/PROMPTS-GEMINI-DIBUJOS.md`). 12 frases nuevas `flota*` en `comun.json`: **faltan sus grabaciones** (se oyen con la voz del navegador hasta generarlas).
- **Dibujos extra (20 dic.)**: `DIBUJOS_EXTRA` (`core/imagenes.js`): 53 emojis que la app dibuja sin ser ejemplo de ningún ítem (cupcake, vestido, círculos de colores, botones…) ya se reconocen por el nombre del archivo al subir imágenes (ORDEN J). **Esperando a la familia**: las imágenes de Gemini de las órdenes J y K.

- **Notas del 20 dic.**: memoria de Formas y colores y de Números sin parejas de imágenes sueltas (`sinImagenes`, siempre relacionada con los colores); el texto de las cartas de memoria se encoge para caber (`--n` en `v-texto`, `cqw` en `.cara`); los dos montones de «calcular» (comparar) ya no se salen por la derecha. **Esperando a la familia**: fotos de los fallos de letras que no caben y lista de los iconos que dibuja la app (no Gemini).

- [x] **Notas del modo prueba (versión c80674dd, 18 dic.)**: la oca exige el número justo y rebota (`OCA.exacta`); laberintos de la carrera más largos y **justos**
      (`laberintoJusto`: todos salen a la misma distancia); memoria de la mesa con fotos, personajes o dibujos; bingo de hasta 6 con cartones de 6, 9 o 12 y bolas hasta 20/30/50 (cartones ordenados de menor a mayor, premio 🏅 a la primera línea —fila completa— y se sigue hasta el bingo; la casilla ya no se sale del cartón)
      o dibujos; dominó en serpiente; opciones de la mesa con texto; **un nivel por juego** (cada juego de una asignatura sube o repite por su cuenta; insignia en cada baldosa y
      nivel con barra de progreso arriba en cada sesión); memoria de **Palabras** de 4 maneras (letras, palabras, sílabas, abc) sin personajes; juego **unir** (letra/número con su dibujo);
      juego **busca** (nociones espaciales). **Decidido**: una asignatura está «completada» (medalla, candados, Familia) cuando TODOS sus juegos han ganado todos sus niveles; con más de 5 juegos las baldosas van en dos filas; minilecciones «lugar» en Nociones espaciales (encima/debajo, izquierda/derecha, dentro/cerca/lejos).
      Sin voz natural aún: `ocaRebote`, `unirIntro`, `unirCasi`.

- [x] **Cuerpo, laberinto en pareja y iconos de la mesa** (pedido por la familia, 19 dic.): el cuerpo por dentro es `"suave": true` (todo un nivel más fácil: el 1 y el 2 piden lo mismo; el muñeco empieza con 2 piezas);
      **Carrera de laberintos**: cada jugador sale de una esquina (con 2, esquinas opuestas) a la misma distancia del tesoro (`laberintoJusto`), con estrellas ⭐ por el camino (se cuentan en el marcador) y cohetes 🚀 (el próximo turno, 3 pasos más; `colocarObjetos`; opción «Solo el laberinto»);
      **Jugamos en familia con dibujos de la familia**: `mesa-<juego>` (10), `mesa-op-<nombre>` (20 iconos de opciones) y `ficha-<id>` (13 fichas de la app), grupo «🎲 Jugamos en familia» de Mis imágenes. ORDEN H de `PROMPTS-GEMINI-DIBUJOS.md`.
      Frases nuevas sin voz natural aún: `carreraCosas`, `carreraCohete`.
- [x] **Notas del modo prueba del 19 dic.** (versión 60f66502): *restas* con un solo montón (lo que «se comen» desaparece y luego se pregunta «¿cuántos quedan?»; antes dos montones con ➖ parecían sumar);
      *cuerpo* nivel 1 más fácil (el modo «¿qué sirve para…?» de `elegir` empieza en el nivel 2: campo `desde` de los modos); *modo prueba*: todos los niveles de cada juego abiertos sin ganar los anteriores;
      *trazar* más estrecho desde el nivel 2 (`FACTOR` 0,85 / 0,6 / 0,45); *ruta* (ordenar camino) con 5 mapas largos nuevos y niveles altos sin los mapas de 2-3 pasos (`MIN_PASOS_POR_NIVEL`);
      *voz y pantalla*: si una frase se corta porque llega otra, quien la esperaba espera a la última (`decir` en `core/audio.js`: ya no cambia la pantalla antes de que acabe la voz ni se mezclan);
      *laberinto en pareja*: ideas propuestas, sin hacer hasta que la familia elija. Frases nuevas sin voz natural aún: «¿Cuántos quedan?», «Vamos a contar los que quedan.».
- [x] **Cuerpo humano y emociones** (aprobado por la familia, 18 dic.): asignatura nueva **El cuerpo por dentro** (`cuerpo-humano`: músculos, huesos y órganos; 20 piezas)
      y **Cuerpo y emociones** activada (6 emociones con su carita). Juegos nuevos: **muñeco** (`games/muneco.js`: arrastrar cada pieza a su hueco; nivel 1 hueco de color,
      2-3 solo contorno, 4+ la voz pide una pieza por su nombre; 3 piezas/4/5/7 según el nivel; ayudas en 3 pasos) y **caras** (`games/cara.js`: montar cejas + ojos + boca de una
      emoción). Los dibujos son SVG propios (`ui/cuerpo.js`, `styles/cuerpo.css`); la familia sube un muñeco ilustrado por figura (`cuerpo-musculos|huesos|organos`, zip `cuerpo-munecos.zip`) y las piezas están medidas sobre esos dibujos: cada pieza se recorta de él. Visuales `pieza` y `cara` para elegir/memoria/unir; `elegir` admite `"mismo": "figura"`; lecciones «Aprende» de tipo `pieza` y `cara`.
      Instrucciones para Gemini: ORDEN E de `fotos-privadas/PROMPTS-GEMINI-DIBUJOS.md` (con guías `guias-cuerpo.zip`). Sin voz natural aún: `munecoMira`, `munecoCasi`, `caraMira`, `caraCasi`, frases de las lecciones nuevas.
      **No hecho (propuesto)**: clasificar músculos/huesos/órganos, «¿dónde lo siento?», «¿qué hago cuando…?» y la asignatura de Animales.
- [x] **Mi personaje**: su ilustración en el mapa, Mi avatar, la portada y el final de sesión (apartado de Mis imágenes; poses sueltas, ver «Tus imágenes»).
- [x] **Avatar nuevo con su ilustración**: hecho. Ella es el avatar, con **looks** completos, **mascotas** y **compañeros que flotan** (`core/avatar.js`, `ui/yo.js`,
      `ui/avatar.js`); el avatar de dibujos y `ui/crear-avatar.js` se han retirado (los 12 personajes de «Adivina quién» se dibujan ahora con `ui/mesa/personajes.js`).
      La primera vez ella saluda y explica la tienda (`ui/saludo.js`, guardado `estado/saludoHecho`). Los guardados viejos se aceptan (`avatarValido`).
      Pendiente de la familia: subir las imágenes (zips) y probar en la tablet; pendiente de hacer: voz natural (Piper) de las frases nuevas `saludoAvatar` y `saludoTienda`.
- [ ] **Zona de escritura en el taller** (idea de la familia, 24 dic.; empieza cuando lleguen los trazos de las letras de su clase): elige libremente una letra, en mayúscula o minúscula, y la escribe;
      o elige una palabra por su imagen (papá, mamá, abuelito…) y salen los trazos de sus letras, una tras otra, para escribirla entera. Fin: aprender a escribir y reconocer cómo son las palabras.
- [ ] **Trazar las letras y los números** con el orden de su clase: el juego ya existe, solo faltan los `trazos` de cada letra
      (esperando las fotos de cómo las trazan en clase).
- [x] **Minilecciones «Aprende»** de números (1-5, 6-10, 11-20) y de sumas y restas (juntar, quitar, ¿dónde hay más?).
- [x] Minilecciones de **vocales, letras (M P L S T N), sílabas y palabras en trozos**; franja «Aprende» con sus lecciones; lecciones vistas en Familia.
- [x] Minilecciones de **formas y colores** y de **lógica** (series y «¿cuál sobra?»).
- [ ] Minilecciones de **nociones espaciales**, **cuerpo y emociones** y el resto de letras (las letras, en el orden de su clase).
- [x] Contraste: sobre los colores claros de asignatura (amarillo, naranja, azul claro…) el texto de las baldosas es oscuro (`esClaro` en `ui/dom.js`).
- [x] **Voz natural en español con Piper**: las 3507 frases en español están grabadas (`audio/`, voz `es_ES-sharvard-medium`, hablante 1 = mujer,
      CC BY 3.0 con crédito en `LICENCIAS.md`). La app las usa sola (si falta una, voz del navegador). **Tras cada cambio de contenido o de frases hay que
      generar las nuevas**: `node tools/generar-voces.mjs --voz es_ES-sharvard-medium --hablante 1 --piper "py -3.12 -m piper"` (solo crea las que faltan;
      `--seco` dice cuántas son). Pasos en `docs/VOCES-PIPER.md`. Las frases en inglés siguen con la voz del navegador.
- [ ] Contenido de **Infantil 5 años** y **1º de Primaria**.
- [ ] **Más juegos interactivos**: cocina (recetas para contar y ordenar), salón de belleza
      (colores), «encuentra las diferencias» y búsqueda en escenas, Simon (repetir secuencias), mitades que faltan (simetría),
      laberinto con llaves y puertas, matrices «A es a B», sudoku de animales, balanza, vestir según la pista, ordenar el día
      (rutinas), emociones y cuentos con decisiones, componer escenas con pegatinas y misiones en casa con foto.
- [ ] Fotos vuestras para los dibujos (Familia → Mis imágenes → Fotos para los dibujos de la app, o pasándomelas para el repositorio).
- [x] Juegos en familia (22 dic., pedido por la familia): el topo, atrapa la fruta, mini parchís y las diferencias.
- [x] Notas del modo prueba (versión 34d8480e, 23 dic.): la voz ya no se queda muda ni bloquea la oca (un solo reproductor y un tope de espera), meta con número exacto en escaleras y parchís, ayuda ❓ de casillas y Atrapa la fruta más rápida.
- [x] Tableros de la oca (espiral), escaleras (damero y toboganes con curvas) y parchís (68 casillas) como los de toda la vida (22 dic.). Faltan sus imágenes (orden R).
- [ ] Juegos en familia: escaleras y oca con temas (cocina, princesas).
- [ ] Más láminas para colorear y páginas del álbum (princesas, cocina, maquillaje).
- [ ] Más **laberintos** (con trampas de color, llaves y puertas) y dibujos para **unir puntos** (con princesas y animales).
- [ ] Contenido de **nociones espaciales**: hacen falta imágenes de escenas (el visual `imagen` ya existe).
- [ ] Ilustraciones propias de la app (SVG) para sustituir a los emojis por defecto, con un estilo único.
- [ ] Elementos del avatar desbloqueables hechos a partir de sus dibujos (pegatinas, fondo).
- [ ] Revisar y activar **cuerpo y emociones**, **animales y estaciones** e **inglés básico**
      (ya tienen ítems y modos; falta revisarlos y poner `"estado": "activa"`).
- [ ] (Opcional; la familia ha decidido no grabar por ahora) Grabar las frases con voz propia (docs/GRABAR-AUDIO.md).
- [ ] Opción de mayúsculas, minúsculas o letra ligada en las letras.
- [ ] Más elementos para el avatar (temática de princesas, cocina y belleza).
- [x] Misiones en casa con foto (Familia → Progreso y álbum, «Mis misiones»).
- [x] Resumen semanal en Familia con ideas para practicar fuera de la pantalla.
- [ ] Juegos sobre su nombre (el nombre se guardaría solo en la tablet).
- [ ] Gráfica de evolución en el tiempo en la pantalla Familia.
- [ ] Probar a fondo en la Galaxy Tab S6 Lite (voces disponibles, tamaño, instalación, S Pen).
- [ ] Revisión visual pantalla por pantalla para un acabado más profesional (con los complementos frontend-design y UI Design Review si se instalan),
      sin perder lo infantil: nada que leer, botones de 64 px, colores alegres.
- [ ] Mapa: «escenario completo» (falta la idea de la familia).

Hecho recientemente: **notas del modo prueba de la versión 76c84342** (imágenes propias de los temas siempre del tamaño de su hueco en el mapa; Familia → Sonido y voz con un botón para oír cada efecto); antes: **revisión de diseño** (letra Nunito propia, franja «Aprende» en una fila, fondos de temporada sin cortes y más suaves); antes: **minilecciones de formas y colores, series y «¿cuál sobra?»** y texto oscuro sobre los colores claros; antes: **minilecciones de vocales, letras, sílabas y palabras**, franja «Aprende» y lecciones vistas en Familia; antes: **minilecciones «Aprende»** (números y primeras sumas, con «mira» y «ahora tú»); antes: **trofeos al ganar una asignatura entera** (🏅 y 🏆, con su página del álbum) y **estilos divididos** (app.css de 88 a 58 KB al arrancar); antes: **Jugamos en familia** (10 juegos de mesa para 1-4 jugadores, personas o la tablet) y **Mis imágenes por
apartados** (personajes, fotos de la familia con nombre, dibujos, temas, cuadros); antes: **mapa de aventura**, **álbum de pegatinas**, **taller** (pintar, colorear, construir),
juegos **colorear** y **construir**, **fotos propias para toda la app** (también varias a la vez por su nombre),
ilustraciones con relieve en lugar de emojis y la mascota Estrellita; antes: **cinco juegos nuevos** (globos, clasificar, trazar con S Pen, laberintos y unir puntos, palabras) y
animaciones; antes: crear su personaje al empezar, canjear premio al terminar, juegos «contar» y «memoria»,
límite de tiempo diario, ayudas progresivas, dificultad adaptativa,
repaso de confusiones, abecedario completo, números hasta el 20 con marcos de diez,
selector de voz y aviso de copia de seguridad.


## Cambios tras las notas del modo prueba (5 de diciembre)
- **Siguiente nivel**: al ganar una sesión con un nivel superior ya abierto, el botón ➡️ del final lleva al **mismo juego en el nivel siguiente** (con su número);
  si no, sigue ofreciendo el siguiente juego.
- **Pedir pista (💡) no cuenta como victoria**: no se sube de nivel con ayuda (los juegos llaman a `ctx.marcarPista()`; lo hacen palabras, sílabas con la fábrica y calcular).
- **Laberintos**: el nivel 3 usa laberintos más grandes y con más cruces y callejones sin salida (`RAMAS_POR_NIVEL`); botones ↩️ (borrar hasta el último cruce) y 🔄 (empezar de nuevo).
  La **ruta** de flechas tiene 🗑️ para borrar todo el camino.
- **Sombras**: si la foto propia de un dibujo no está recortada (fondo opaco), la sombra usa el dibujo de la app (si no, saldría un cuadrado).
- **Colorear mis personajes**: 🔍/🔎 acercan y alejan y ✋ mueve el dibujo. **Álbum**: tocar una pegatina, personaje o cuadro lo ve en grande.
- **Clasificar**: tocar el nombre de una caja lo dice en voz alta.

## Cambios tras las notas del modo prueba (versión 358fe2f7)
- **Escaleras y toboganes** (notas 14 y 15): el camino pasa de 30 a 48 casillas y tiene premios (🎁 tira otra vez, 🚀 avanza 3) y tropiezos suaves
  (🌧️ retrocede 2, 💤 pierde un turno; nunca se pierde nada más). Todas las casillas especiales (y el castillo 🏰) **se pueden tocar** para oír qué hacen.
  El tablero es común con la oca: `ui/mesa/recorrido.js` (dibujo y turnos) y `core/mesa.js` (`ESCALERAS`, `OCA`, `moverTablero`; cada casilla especial dice
  `a` (a dónde lleva), `otra` (se tira de nuevo) o `turnos` (descansa)).
- **La oca** (nota 16): `ui/mesa/oca.js`. Un tablero nuevo es una tabla de casillas especiales y su lista de `tipos` (icono y frase).
- **Zoom al pintar** (nota 17): 🔍 acercar, 🔎 alejar y ✋ mover en el pintar libre y en los dibujos del taller (`ui/zoom.js`).
  **«Ciertas zonas no pintan»**: en los dibujos, el trazo solo pintaba en la zona donde empezaba; ahora sigue en cada zona que cruza (siempre recortado a la línea),
  y deshacer quita el trazo entero.
- **Asignaturas cerradas** (notas 18 y 19): en el mapa, 🔒 en **Sílabas** y **Primeras palabras** hasta ganar el nivel 2 (dos victorias) en todos los juegos de las que piden
  de **Vocales** y **Letras**, y en **Sumas y restas** hasta ganar los de **Números**. Se declara con `"requiere": ["vocales", "letras"]` en el JSON de la asignatura
  (`completada()` en `core/dificultad.js`) y se apaga en Familia → Ajustes. Tocar una cerrada dice con voz qué falta, sin avisos feos.

## Rendimiento y revisión crítica (5 de diciembre)
- **Publicación más ligera**: `tools/preparar-publicacion.mjs` minifica CSS y JS con csso y terser (682 KB → 401 KB) si están instalados
  (en CI se instalan solos; en local: `npm i --prefix <carpeta> csso terser` y `MODULOS_TOOLS=<carpeta>/node_modules`). El repositorio sigue con código legible.
- **Primera carga rápida**: el service worker guarda al instalar solo lo imprescindible; las 288 ilustraciones (3 MB) se guardan en segundo plano
  cuando la app está en reposo (mensaje `precalentar`, `DIFERIDOS` en `sw.js`) y, mientras, se guardan al usarse.
- **Voz sin frenar la instalación**: las 3507 grabaciones (33 MB) no se bajan al instalar (la app queda instalada con 2 MB): se guardan
  después, de 6 en 6, en su propia caché `estrellitas-voz-1`, que **no se borra al publicar otra versión** (antes la tablet volvía a bajar los
  25 MB con cada PR). Las que se usan antes se guardan al pedirlas. Si se regeneran todas con otra voz, sube `VOZ` en `sw.js`.
- **Contenido en una sola descarga**: al publicar, los JSON se guardan sin espacios (118 KB → 67 KB) y todo el contenido va junto en
  `content/todo.json` (`core/contenido.js` lo usa si existe; sin publicar, lee cada archivo). La lista de grabaciones es `audio/lista.txt`,
  compacta (62 KB → 28 KB; `comprimirLista`/`leerLista` en `core/frases.js`, copiada en `sw.js`). Arranque: 18 descargas de datos (180 KB) → 4 (96 KB).
- **Fluidez**: con el mapa quieto el procesador de una tablet modesta pasó del 89 % al 2 % (la animación infinita de Estrellita estaba dentro de su
  dibujo SVG y lo repintaba en cada fotograma; ahora se anima la caja HTML). Las asignaturas se preparan al apoyar el dedo y en reposo, y el mapa
  mientras Estrellita saluda en la portada.
- **Versión nueva con la app abierta**: la app se recarga sola al pasar a segundo plano (o, si antes falla una carga por mezclar versiones,
  en ese momento). Lo comprueba `node tools/prueba-actualizacion.mjs _site` (incluida en `npm run todo`).
- **Pantallas bajo demanda**: Jugamos en familia, el taller, Familia y Mis imágenes se descargan al abrirlas (`cargar` en `app.js`).
- **Ilustraciones**: `tools/optimizar-svg.mjs` (SVGO) las reduce (~9 %); ejecutarlo tras generar ilustraciones nuevas.
- **Zoom único**: `ui/zoom.js` lo usan pintar libre, láminas y «Colorear mis personajes».
- **Candado con dibujos**: el 🔒 del mapa muestra los iconos de lo que falta ganar. En Familia → Ajustes se puede abrir a mano una sola asignatura cerrada (`abiertas`).
- **Pruebas**: `prueba-navegador` imprime el tiempo total y los pasos más lentos.

## Mapa vivo (pasos 1 y 2 de la propuesta del mapa, aprobados)
- **Progreso con farolillos**: cada lugar lleva una guirnalda de 5 farolillos que se encienden al dominar temas (antes, 5 estrellitas debajo).
  Con todos encendidos el lugar queda **dominado**: aro dorado y farolillos que brillan suave.
- **Microinteracciones**: los decorados del tema (árbol, regalos, muñeco de nieve…) y dos bichitos que pasean (🦋 🐞, por debajo de los lugares)
  hacen una gracia corta al tocarlos y Estrellita se ríe; no abren nada. Al entrar en un lugar, da un saltito y Estrellita se alegra;
  si está cerrado, Estrellita se queda pensando. Todo se apaga con las animaciones (Familia) o `prefers-reduced-motion`.
- **En vertical** el nombre de cada lugar va al lado de su isla (antes quedaba tapado por el lugar siguiente).
- Siguientes pasos posibles (sin aprobar aún): objetos con personalidad para los lugares más usados y un escenario completo sin camino.

## Imágenes de la familia siempre guardadas
Las imágenes que sube la familia (Mis imágenes) y sus nombres viven **siempre en la base real** (`estrellitas`), también en modo prueba
(`core/db.js` redirige el almacén `imagenes` y la clave `nombresImagenes`). Borrar los datos de prueba o empezar de cero no las toca.
Las que se subieron antes en modo prueba se pasan solas a la base real al arrancar (`migrarImagenesDePrueba`).
- **Ajustes de Familia** también viven siempre en la base real (`ajustes`) y tienen una segunda copia pequeña en `localStorage`
  (por si IndexedDB quedara vacía). Reiniciar el progreso (`borrarTodo`) o importar una copia que no los traiga los conserva.
  El límite diario del modo prueba se guarda aparte (`limitePrueba`) para no quitar el límite real.
- El aviso de copia de seguridad sale a los 7 días (antes 30), y también si solo hay imágenes subidas.

## Objetos con personalidad en el mapa (paso 3 de la propuesta del mapa, aprobado)
Junto a la isla de los lugares más usados hay un juguete que hace lo suyo: 🎡 gira (Números), 🚂 va y viene (Sílabas), 🐝 zumba (Vocales),
✏️ escribe (Letras), 🦉 cabecea (Lógica), 🧮 late (Sumas). Tabla `JUGUETES` en `ui/inicio.js` (id de asignatura → emoji y animación `j-…` en `styles/app.css`).
Solo adorno: no recibe toques y se apaga con las animaciones. Para ponerlo a otra asignatura, añade su entrada y ejecuta el generador de ilustraciones.
Siguiente paso posible (sin aprobar): escenario completo sin camino.

## Rendimiento y copia
- `tools/generar-ilustraciones.mjs` ejecuta solo el optimizador SVGO al terminar (si encuentra `--modulos`).
- Las pruebas en navegador marcan `localStorage['estrellitas-rapido']` y `esperar()` acorta a la mitad las pausas de la app (nunca en la tablet de la niña): 277 s → 231 s.
- Familia → «📤 Enviar copia» abre el menú Compartir de la tablet (correo, nube…) con la copia; si no hay soporte, la descarga.

## Seguridad del progreso (cómo funciona)
- **Dónde vive cada cosa**: el programa está en GitHub (se actualiza al fusionar a `main`); los datos de la niña, los ajustes y las imágenes, solo en la tablet
  (IndexedDB). Actualizar la app nunca toca los datos.
- **Ids protegidos**: `tools/ids-protegidos.json` guarda todos los `asignatura/item` publicados. `node tools/comprobar.mjs` (y por tanto `npm run todo` y la
  integración continua) falla si alguno desaparece o cambia de nombre. Al añadir ítems o asignaturas nuevos, ejecuta `node tools/comprobar.mjs --fijar-ids`
  y sube el archivo (solo añade, nunca quita).
- **Copia fuera de la tablet**: Familia → «📤 Enviar copia» (menú Compartir) o «Exportar copia». Aviso dentro de Familia a los 7 días y un punto naranja
  discreto en el botón 👪 del mapa mientras toque hacerla (si hay progreso o imágenes). Antes de cambios grandes, exportar una copia.
- Lo único que borra todo: borrar los datos del sitio en Chrome o desinstalar la app; solo una copia exportada lo cubre.
- **Modo prueba**: las asignaturas cerradas con 🔒 (`requiere`) se abren todas, para que el adulto pueda probar todos los juegos; fuera del modo prueba siguen cerradas.
- **Palabras protegidas**: `tools/palabras-protegidas.json` impide cambiar la `palabra` de un ejemplo ya publicado (de ella depende el dibujo propio de la familia). `node tools/comprobar.mjs --fijar-ids` añade las nuevas.
- **Modo prueba y bloqueos**: en Familia aparece «ver los candados como los ve ella» (solo en modo prueba) para comprobar cómo se abren Sílabas, Palabras y Sumas.
- **Rendimiento**: álbum, avatar, crear personaje y dormir se descargan al abrirse; las fotos que sube la familia ya se reducen a 512×512 (WebP/JPEG) al subirlas.
- **Peso al arrancar (medido)**: 617 KB en 82 archivos (396 KB de JS minificado). Álbum, avatar, crear personaje y dormir suman solo 11,7 KB; lo que más pesa es `styles/app.css` (85 KB), `core/avatar.js` (31 KB) y `trazos.json` (28 KB). Los estilos de los juegos de mesa (`styles/mesa.css`, 24 KB) se descargan al abrir «Jugamos en familia» (`cargarEstilosMesa`).
- **Notas del modo prueba (86ad795d) resueltas**: fichas de «Colorear mis personajes» en rejilla con desplazamiento (antes se pisaban); Adivina quién con preguntas de color de piel, modo **Duelo** (cada uno elige su personaje en secreto y adivina el del siguiente) y preguntas limitadas por jugador (4, 6 u 8 ⭐); puzle con fondo de colores para distinguir las piezas; **Dibuja y adivina eliminado** (no aportaba nada en la tablet; se pinta en el Taller); carrera de laberintos: el 💎 y las fichas ya no tapan el toque (la prueba ahora comprueba con `elementFromPoint`, no con clic forzado).
- **Música de ambiente** (aprobada, opción 1): melodías propias por zona (inicio, mapa, taller y juegos en familia), nunca mientras aprende; se apaga o se elige por zona en Familia → 🔊 Sonido y voz.
- **Tras la música (aprobado, 5 pasos)**: el mapa suena según el tema de temporada; la música descansa sola tras unos minutos; **cada juego se descarga al abrirlo**
  (arranque: de 416 KB de JS en 62 archivos a 227 KB en 34); **Familia en pestañas**; **canciones propias** subidas desde la tablet.
- **Adivina quién proporcionado (19 dic., aprobado)**: 24 personajes (`PERSONAJES_ADIVINA`, rasgo `nina`; 12 niñas y 12 niños) y pregunta «¿Es una niña?». Con 4 preguntas salen los 12 de siempre; con 6 u 8, los 24 (rejilla 6×4). La prueba comprueba que la tablet «lista» siempre descubre al secreto en ≤4 (12) y ≤6 (24). Faltan las imágenes `adivina-p13…p24` (ORDEN I de `fotos-privadas/PROMPTS-GEMINI-DIBUJOS.md`); mientras, se dibujan con el avatar de siempre. Frases nuevas de voz (`¿Es una niña?`…) por generar con Piper.
- **La primera vez de ella (19 dic.)**: Familia → Ajustes → «👧 La primera vez de ella» dice si en la partida REAL ya se vio la introducción (`estadoPartidaReal`, lee la base real aunque estés en modo prueba) y cuántos ejercicios lleva; con «🔁 Que la vea otra vez al empezar» se reactiva si se vio sin querer (`reactivarSaludoReal`). En modo prueba, «👀 Ver la introducción» la muestra tal cual, sin cambiar nada.
- **Introducción como visita guiada (19 dic.)**: `ui/saludo.js` + `styles/saludo.css` (bajo demanda): hola → mapa → juegos → niveles → premios y pegatinas → tienda → ¡vamos! (escenas animadas, voz `saludo*` en `comun.json`, puntos de avance). La prueba comprueba que enseña las cinco escenas. Voz natural: 273 frases nuevas ya generadas; las 5 de la visita (`saludoMapa`, `saludoJuegos`, `saludoNiveles`, `saludoPremios`, `saludoVamos`) llegaron después: ya están las 2.544+5 frases, `--seco` dice 0.
- **La voz no se corta sola (19 dic.)**: `decir()` ya no corta una frase que está sonando cuando llega otra (la nueva espera su turno); solo corta si ella toca la pantalla desde que empezó, o con `callar()` (salir de la pantalla). La portada ya no corta su «bienvenida» al pasar al mapa (`conservarVoz` en `app.js`). Prueba en navegador: «voz: una frase que suena no se corta sola…».
