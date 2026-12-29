# El Reino de las Estrellas Perdidas: el viaje completo (aprobado por la familia el 24 dic. 2026)

Sustituye a las paradas de `reino-estrellas-perdidas.md` cuando estén todas las zonas. Hasta entonces se juega el Reino de siempre.

**Historia.** La bruja **Penumbra** ha robado las cinco joyas que daban luz al Reino y todo se queda a oscuras. Sale en cada zona con su cuervo **Tizón**, se ríe y pone una trampa.
Al final se descubre que las robó porque **le da miedo la oscuridad** (pistas desde el principio: siempre lleva una lamparita encendida en el cinturón).

**El viaje.** Jardín → palacio → bosque → bahía pirata → fondo del mar → volcán → nubes → de vuelta al palacio. Cada zona termina donde empieza la siguiente.

| # | id | Zona | Camino | Pruebas (la 4.ª es el jefe) | Persecución | Gana | Paso a la siguiente |
|---|---|---|---|---|---|---|---|
| 1 | `jardin` | Jardín de las Flores (tutorial; sus pruebas no cambian; con cuatro momentos de Penumbra y Tizón: el robo de las joyas, el cuervo espía en la farola, el susto de los animales y Penumbra en el balcón; el conejito se queda fuera por miedo a la oscuridad) | setas trampolín, topos, conejito secreto | melodía · tres cruces · escondite · melodía que cambia de sitio | — | joya 1, Varita | entra por la puerta del castillo |
| 2 | `baile` | Palacio de las Sombras (miedo) | a oscuras, la Varita alumbra; retratos, armaduras, fantasmas | sombras · ¿qué falta? · la puerta por su ruido · **Armadura Gigante** (repetir golpes) | bola de piedra | Zapatitos | trampilla y tobogán al bosque |
| 3 | `picnic` | Bosque del Unicornio, de noche | de puntillas junto a un ogro dormido; troncos sobre el pantano | merienda contando · con números y escondida · huellas · **Araña Gigante** (completar su tela) | lobos de sombra, montada en el unicornio | joya 2, Arcoíris | amanece; baja por el Arcoíris a la cala de una islita, junto al barco |
| 4 | `lago` | Bahía Pirata (`reino-bahia.md`) | empieza en la cala, tras un barril → cueva marina con el bote → remar → trepar por la red y colarse a bordo → cena con los piratas → bodega → cubierta | bote torcido · disfraz y contraseña · Tres Dientes se desmonta · **capitán Marrajo** (cañón de tinta) | Marrajo por la cubierta y los palos (se analiza con la prueba general) | joya 3, Espejo | a Penumbra se le cae la joya amarilla al mar; ella baja con un traje de buzo, en el tentáculo del pulpo |
| 5 | `torre` (el id no cambia) | **Mar Profundo** (`reino-mar.md`; sustituye a la Torre de la Llave desde el 26 dic., guion pendiente de aprobar) | sin camino: botas de buzo → volar en la mantarraya por un túnel de peces → ciudad hundida, abierta y llena de animales → cementerio de barcos → abismo, tapando el Espejo para ver el camino | mosaico roto · burbujas perdidas · rayo de luz con el Espejo · **pez farol** (series) | primero esconderse del tiburón y luego correr | joya 4, Capa | una burbuja la sube por la chimenea del volcán |
| 6 | `dragon` | Volcán del Dragón (idea aprobada el 28 dic., a pulir después del Mar: `reino-volcan.md`) | sale de un lago en la cueva; el bebé dragón le quita el casco de buzo y huye (por eso luego se le busca por pistas); vagoneta; rocas sobre la lava (la Capa protege) | vías buenas · laberinto de cristales · el bebé dragón por pistas · **Mamá Dragón** (cosquillas a dos manos) | la Mamá Dragón, de frente | joya 5 | salen volando por el cráter y se ve todo lo recorrido |
| 7 | (castillo) | Castillo de las Nubes | nubes entre rayos, pasillos que cambian, ayudan los amigos | tres salas con lo aprendido · **Penumbra**: cada joya enciende una luz | — | corona | vuelven al palacio iluminado: baile con todos, también Penumbra |

## Reglas para todas las zonas
- **Transiciones de película** (pedido por la familia, «como en los cuentos»): al entrar, al salir y en cada momento importante. Bandas negras arriba y abajo, cámara que se mueve y se acerca, capas que se abren, personajes que gesticulan, voz y sonido.
  De 8 a 30 s; ella no pierde el control de golpe (la escena empieza donde está y acaba donde sigue). Se pueden saltar (⏭ de 64 px) cuando ya se han visto una vez. Con `prefers-reduced-motion` o sin animaciones, planos quietos.
- **Guardado** tras cada prueba y cada persecución (unos 6 puntos por zona). `estado/reino` solo se amplía: lo ya guardado se conserva; ids y orden de `PARADAS`, intactos.
- **Entre zona y zona (aprobado por la familia, 25 dic.; se monta al pasar el Reino a la app)**: la escena de película que une las dos zonas sale sola; al llegar, ya guardado, dos botones con voz: ▶ seguir y 🌙 descansar (solo descansar si se ha acabado el tiempo del día). Salir a mitad: se vuelve al último punto guardado; si aún no hay ninguno en la zona, a su principio. Botón de salir siempre a la vista.
- **Si la pillan**: susto divertido y repite ese tramo. No pierde nada; a la tercera, el perseguidor va más lento.
- **Miedo**: de ambiente y sorpresa, sin sangre ni heridas; casi todo acaba teniendo gracia. Ajuste en Familia: fuerte (por defecto) o suave.
- **Se sigue aprendiendo**: 4 pruebas de pensar por zona, explicación al segundo fallo, nunca contra reloj. La prisa, solo en las persecuciones.
- **Siempre**: un túnel o paso cubierto; algo que pasa muy cerca de la cámara; sorpresas escondidas; un amigo secreto; un momento para dos; el suelo se ve siempre; **una habitación secreta** opcional, quieta y sin prueba, llena de cosas que tocar y que cuenta algo de Penumbra (aprobada el 24 dic.).
- **La dificultad se ajusta sola** (aprobado el 26 dic.; `tools/reino/nivel.js`, `escala`): una ronda a la primera sube medio nivel; dos fallos bajan uno. Recuerda cuánto se ha apartado del nivel elegido (uno arriba o abajo como mucho). Ella no lo ve. No se aplica a sombras, escondite, melodías, armadura, bola, pantano, lobos ni cañón.
- **Recuerda lo que ya salió** (`distintas`): al volver a un episodio, primero las preguntas que hace más tiempo que no ve. Se guarda aparte del cielo y de las estrellas. Toda prueba nueva usa las dos cosas y pregunta de más de una manera.
- **Retos secretos** (aprobados; después de la Bahía): solo aparecen al volver a jugar un episodio ya ganado. Jardín: completar la otra mitad de una mariposa. Palacio: dos retratos con diferencias. Bosque: un cuadro de huellas, como un sudoku pequeño.
- **Siempre se sabe qué hacer**: una frase al empezar cada tramo y cada prueba (qué se busca y cómo), que se repite al tocar las joyas de arriba a la izquierda o si se queda parada.
- **Dibujos**: lo inventado va en la app; la princesa (es ella), solo en la tablet. Una orden de Gemini por zona (AB = palacio).
- **Orden de trabajo**, zona a zona: guion → orden de Gemini → prueba suelta en la tablet. **A la app, todas juntas al final** (decidido por la familia); las pruebas sueltas de las zonas acabadas se guardan y se pueden retocar.

## Las pruebas salen de lo que ya sabe hacer (pedido por la familia el 24 dic. 2026)
Cada prueba es un juego didáctico que ella **ya ha hecho en la app**, contado con lo que pasa en esa zona. La dificultad la lleva el Reino, como ahora. Donde esta tabla y la del viaje no coincidan, manda esta.

| Zona | Prueba 1 | Prueba 2 | Prueba 3 | Jefe |
|---|---|---|---|---|
| Palacio | cosas con su sombra · *Sombras (Lógica)* | qué se han llevado de la mesa · *¿Qué falta? (Reino actual)* | la puerta cuya cosa empieza por la letra · *Vocales y Letras* | Armadura: darle en la parte que se dice, en orden · *Cuerpo humano* |
| Bosque | merienda del unicornio, contando · *Contar (Números)* | el pedido va con cifras y se esconde · *Números* | huellas: encima, debajo, dentro, cerca · *Nociones espaciales* | Araña: unir los nudos de su tela por orden · *Unir puntos* |
| Bahía | el bote torcido: igualar el peso · *Números* | el disfraz igual que el del dibujo y la contraseña a golpes · *Memoria y Sílabas* | los huesos de Tres Dientes · *Cuerpo humano (huesos)* | Marrajo: apuntar en una recta del 0 al 10 · *Números* |
| Mar | el mosaico: recoger sus trozos por el camino, girarlos y colocarlos para abrir la puerta de la ciudad · *Torre (Reino actual)* | burbujas que guardan cosas: se abren al escribir su nombre · *Fábrica de sílabas* | el rayo de luz, de perla en perla · *Ruta (Lógica)* | Pez farol: qué luz viene después · *Series (Lógica)* |
| Volcán | la vía con el resultado, con piedras para contar · *Sumas y restas* | laberinto de cristales · *Laberinto* | el bebé dragón, por pistas · *Adivina quién* | Mamá Dragón: ¿cómo se siente?, y cosquillas a dos manos · *Emociones* |
| Nubes | sala de las letras · *Palabras* | sala de los números · *Cálculo* | sala de las formas · *Formas y colores* | Penumbra: cada joya en su hueco por color y forma; al final, reconocer que tiene miedo · *Emociones* |

Una prueba no pregunta nada que la app no le haya enseñado: si aún no ha abierto esa asignatura, sale en su nivel más fácil y con una muestra antes.
Jugar aquí no cambia su progreso ni sus estrellas de las asignaturas.

**Estrellas que se pierden y se ganan (pedido por la familia, 27 dic.)**: si la pillan pierde 2; si tropieza en una persecución, 1. Salen de ella, se ven volar al cielo y una voz la anima («No pasa nada, ahora conseguimos más»; la primera vez y luego una de cada tres). Límites, para que tenga consecuencia sin ser un castigo: nunca baja de cero, como mucho 10 en cada parte, y no se tocan las del cielo ni la carga de la varita. Tropezar paseando y fallar una respuesta **no** quitan nada. Pasar una prueba da estrellas (de 3 a 10), que le caen del cielo.

## Final cerrado y abierto (pedido por la familia el 24 dic. 2026)
- **Cerrado**: las cinco joyas vuelven, el Reino se ilumina, Penumbra ya no tiene miedo ni está sola, y hay baile con todos. Nada queda sin resolver.
- **Abierto**: con la fiesta acabada, última escena corta: Tizón trae en el pico un sobre con un sello de estrella desconocido; al abrirlo, el mapa del Reino se despliega y **aparecen tierras que no estaban**, tapadas por nubes. La princesa y Penumbra se miran: «¿Vamos?». Fundido. No se dice qué hay: así vale cualquier aventura.
- **Por dentro**: cada aventura futura es un viaje más, con sus zonas y su propio guardado, sin tocar el de este. El motor, la princesa, Penumbra y los amigos se reutilizan.

## El final del viaje (líneas elegidas por la familia el 27 dic. 2026; el borrador, en `reino-final.md`, que manda sobre este apartado y sobre la fila 7 de la tabla)
Escuela de magia en las nubes, sombrero que despierta los cinco regalos como poderes, duelo en el que cada ataque se para con el suyo, la Sombra gigante y apagar las lámparas. Un solo final.

De dónde sale:
El castillo de Penumbra no es oscuro: **está lleno de miles de lámparas**, y ella no duerme por miedo a que se apague alguna. Para curarla hay que atreverse a apagarlas todas, una a una, con ella de la mano. Un segundo de negro… y aparecen las estrellas, con todos los animales del cielo que se han encendido por el camino: **solo se ven cuando está oscuro**.
Se prepara desde el Mar Profundo (tapar el Espejo un momento y ver encenderse el abismo). Las habitaciones secretas cuentan por qué roba: el cuarto con velas (Palacio), la noche perdida (Bosque), los tarros de miedo (barco) y el faro que se apagó (Mar).

## Sonidos
Hechos por la app al momento con Web Audio, como en los cuentos: no se descargan, no pesan y no tienen derechos de autor. Ya hay unos 40 en `ui/cuentos/motor.js` (pasos, golpes, viento, campanas, latidos, rugidos, aleteos…).
Nuevos: eco de sala grande, sonidos a izquierda y derecha, y música de tensión que sube al acercarse el peligro. Las voces las graba la familia y se disfrazan al prepararlas (`tools/reino/voces.py`), así la tablet no calcula nada; sin ellas, la voz de la app con el mismo disfraz.
Si alguno no convence hecho así (la risa de Penumbra y el trueno son los más difíciles), uno grabado de licencia CC0, apuntado en `LICENCIAS.md`. Ruido de fondo seguido, nunca: en la tablet suena como un «shhh».

## Eficiencia (pedido por la familia el 24 dic. 2026; una zona no entra en la app si no lo cumple)
Referencia, el Jardín de la prueba suelta: 4 MB de descarga (62 dibujos, voz y princesa), 64 MB de dibujos en la gráfica (unos 85 con sus versiones reducidas), 58 KB de código. En la tablet, el Jardín entero va a 60 imágenes por segundo con nitidez 1,5 (medido por la familia).

| Tope | Por zona |
|---|---|
| Descarga (dibujos y voz) | 6 MB |
| Dibujos en la gráfica a la vez, con sus versiones reducidas | 120 MB |
| Fluidez en la tablet | 50 imágenes por segundo o más y menos de un 2 % de tirones |
| Peso añadido a la instalación y al arranque de la app | 0 |

- **Descarga**: cada zona se baja al entrar en ella por primera vez y queda guardada en su propia caché, que sobrevive a las versiones (como los cuentos). Ni se instala ni se adelanta sola. Se puede borrar en Familia → Copias sin perder progreso.
- **Memoria**: solo la zona que se juega. Al pasar a la siguiente se sueltan sus dibujos (`deleteTexture`) y sus voces; al salir del Reino, el contexto WebGL entero. Las láminas grandes de una escena de película se cargan justo antes y se sueltan al acabar.
- **La película tapa la carga**: mientras se ve el final de una zona se prepara la siguiente, así no hay pantalla de espera. Si no llega a tiempo, la escena aguanta su último plano; nunca se queda en negro.
- **Un solo motor** para las siete zonas; cada zona es un archivo con sus datos y lo suyo, con `import()`. Penumbra, Tizón y la princesa se comparten: se bajan una vez.
- **Pintar**: la oscuridad y la luz de la Varita, en el shader del suelo y de los dibujos, no con capas transparentes a pantalla completa. Tope de partículas y de cosas a la vista. La nitidez baja sola si la tablet no llega.
- **Batería**: parado del todo en segundo plano; en pausa no se pinta.
- **Medir** cada zona antes de entregarla: peso, memoria, entrar y salir diez veces sin que crezca, y «Fluidez» en la tablet. Tras pasarla a la app, el arranque hasta el mapa y la instalación deben quedar igual.

## El vuelo en pompa del Jardín (aprobado el 28 dic.)
Tras el susto del escondite, la fuente hace pompas. Una crece hasta ser gigante, ella la toca y vuela dentro por encima de las flores, llevándola con el dedo: aros e hileras de estrellas, una rana, una ardilla y un erizo que también van en pompa, abejorros blanditos que la empujan (¡boing!) y una ráfaga de viento con pétalos. Al llegar al cerezo la pompa tiembla, hace ¡plop! y ella cae en un montón de pétalos, con uno en el pelo. No se puede perder.

## Los regalos y sus poderes (aprobado el 28 dic.)
Uno por zona, de la 1 a la 6: Varita, Zapatitos, Cinta, Polvera, Capa y Cristal de la nana. Se ganan, se usan enseguida, vuelven en otra zona y deciden el final. **Se activan repasando una forma con el dedo.** Todo, en `reino-objetos.md`; toda zona nueva lo cumple. Donde se lea «el Espejo», es la Polvera.
