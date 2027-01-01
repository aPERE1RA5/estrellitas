# Cuentos animados (diseño)

**Desde el 29 dic. Caperucita tiene 15 escenas**: lo nuevo, en `caperucita-larga.md`. **Caperucita está entera en la app** (23 dic.): 10 escenas, porque la 5 se parte en dos («La sombra en la pared», con las láminas 6-D y 6-E). Cómo está hecha, en `CLAUDE.md`. Falta la voz de la familia. Lo que sigue es el diseño y el guion.

Pedido por la familia: cuentos famosos para escuchar o leer, con imágenes que se mueven y cosas que tocar. Primero **Caperucita Roja**, luego **Los tres cerditos** (comparten el lobo).

- **Láminas animadas** (la familia rechazó el 23 dic. el montaje de recortes sencillos: quiere escenas muy ilustradas, con detalle, luz y profundidad, como un álbum ilustrado). De cada escena, tres imágenes del mismo encuadre: **A** completa, **B** sin personajes y **C** el momento fuerte.
  Los personajes se recortan de A y C y se ponen sobre B: conservan la luz y el sitio del dibujo y se pueden mover (caja HTML con `translate`/`rotate`/`scale`, nunca dentro de un SVG). Antes hay que cuadrar B y C con A (Gemini mueve un poco el encuadre). Más la «cámara» (acercarse y desplazarse), niebla, luz y hojas delante. Sin vídeo.
- **En horizontal**, la lámina llena la pantalla y el texto va en una franja abajo; **en vertical**, la lámina entera arriba y el texto grande debajo, como un libro.
- **Escena 3 montada (23 dic., `tools/cuentos/`)**: las tres láminas de Gemini, pedidas seguidas en la misma conversación, cuadran a menos de 1 px. Se anima con WebGL (mallas que se doblan) y no con cajas HTML: respiran, la boca sigue el volumen de la voz y la cámara va a quien habla. Imágenes de la escena: unos 750 KB. Falta medirla en la tablet.
  Las hojas siguientes deben adjuntar también la escena A: en ella Caperucita lleva enagua granate, que no está en la hoja de personajes.
- **Prueba antes de pedir todo**: hoja de personajes y la escena 3. Las láminas de internet que mandó la familia son solo de ejemplo: tienen autor, no se copian ni se suben.
- **Sitio (decidido por la familia el 23 dic.)**: dentro de «Jugamos en familia», pestaña Aventuras (`AVENTURAS_MESA` en `ui/mesa/index.js`), no en el mapa. La isla `P-2` es el dibujo de su botón. **Escuchar** (las palabras se iluminan) o **Leer** (sin voz; tocar una palabra la dice). Pausa, repetir página, seguir otro día.
- **Cada escena tiene algo que tocar** que hace avanzar la historia; si no lo toca, brilla y se la ayuda. No se puede fallar. Más sorpresas escondidas (24 dic., en todas las escenas de los tres cuentos: animales que saltan y suenan, luces, hojas, agua; `e.sor`): no cambian el cuento ni hacen falta para seguir.
- **Miedo**: la familia acepta imágenes impactantes. Tensión de verdad, sin sangre ni heridas y con final feliz.
- **Voz (elegida por la familia el 23 dic.)**: la de siempre (`es_ES-sharvard-medium`, hablante 1), con ajustes de fábrica. La narradora no se cambia; los personajes, solo el tono en semitonos:
  Caperucita +1,5; mamá +0,5; abuela −1; cazador −1,8; lobo −2,5. La entonación sale del ritmo, las pausas y el volumen. **No usar la voz de hombre ni otras voces**: la familia las descartó.
- **Cambio (23 dic.)**: a la familia esa voz le suena artificial. **Las frases las graba una persona de la familia** (primero las 7 de la escena 3), con el cambio de tono por personaje. Es una voz personal: **nunca al repositorio**; se carga en la tablet, como las fotos, y sin ella suena la voz de la app. Probadas y descartadas: Supertonic 3 (acento americano). ElevenLabs y las voces de Google tienen condiciones dudosas para apps infantiles.
- **Texto propio** a partir del cuento tradicional; dibujos originales, que no recuerden a ninguna película.
- **Final elegido por la familia**: el cazador saca enteras a la abuela y a Caperucita y llenan de piedras la barriga del lobo.
- **Imágenes dentro de la app** (`imagenes/cuentos/`; la familia lo deja a nuestro criterio): son personajes inventados, sin nadie de la familia, y así no hay que subirlas a la tablet. Se guardan al abrir el cuento, no al instalar. Pedidas: orden V (recibida: personajes y escena 3) y orden W (`fotos-privadas/ORDEN-W-CAPERUCITA-ESCENAS.md`, 29 imágenes en 5 tandas). **Recibidas y comprobadas**: escenas 1, 2 (sin C), 4, 5, 6 (A-E), 7, 8 (A-E) y 9, las hojas de objetos O-1 y O-2, la portada y la isla: **orden W completa** (cuadran a menos de 1 px, con `tools/cuentos/cuadra.py <carpeta> <escena>`). El fondo sin personajes de la 8 es la 5-B. De la 8-E se usa la versión sin el niño que Gemini añadió en el pozo (`8-E-sin-nino.jpg`); los tres se esconden tras el pozo y el lobo pasa por delante. Las «Z» de los ronquidos se borran y las anima la app. En la 1 la mesa tapa parte de Caperucita: va en una capa delante de ella. En la 2, el puente tiene barandilla delante: Caperucita pasa por detrás de ella. Dentro de la casita es de noche y fuera, atardecer: la app oscurece la escena 5 al final y empieza la 8 con luz de luna, que se vuelve cálida al salir Caperucita y la abuela. La casita es blanca con vigas de madera y tejado de paja: la escena 5 debe repetirla. El lobo disfrazado lleva solo el gorro y las gafas, sin camisón.

- **Escenas 1 a 5 montadas (23 dic.; la familia ha dado por buenas la 1 y la 2 en el móvil)** en `tools/cuentos/app/`: `motor.js` (el motor definitivo, hecho para pasar a `ui/cuentos/`: voz frase a frase, guion con esperas, cámara, luces, partículas, sonidos y pausa) y `caperucita.js` (las escenas). Imágenes: `recorta2.py` y `retoca.py`; voz: `voz.py` (una por frase, numeradas como el guion para grabar); `monta.mjs` lo junta en un HTML de prueba. La cesta de la escena 1 es la de la hoja O-1. Los recortes de la escena 3 son los de `recorta.py`, `limpia.py` e `imgs3.py`, con `3-` delante. Al recortar un lobo: `gris` en `mascara()` quita el fondo que se cuela entre las patas. Las escenas 6 a 9 también están hechas; el motor y las escenas pasaron a `ui/cuentos/`.

## Guion de Caperucita Roja

Entre paréntesis, cómo se dice: velocidad (1 = normal, más = más lento), volumen y pausa después en segundos.

### 1. La cesta
Se ve: la cocina, mamá y Caperucita con su capa. Toca: arrastra el pan, la miel y las manzanas a la cesta.
- Narradora (1.05, 1, 0.7): Había una vez una niña que siempre llevaba una capa roja con capucha. Por eso, todos la llamaban Caperucita Roja.
- Narradora (1.05, 1, 0.6): Un día, su mamá la llamó.
- Mamá (1, 1, 0.5): Caperucita, la abuelita está malita. ¿Le llevas esta cesta?
- Narradora (1, 1, 0.9): ¿La ayudas? Mete en la cesta el pan, la miel y las manzanas.
- Mamá (1.1, 1, 0.5): Y recuerda: ve siempre por el camino, y no te pares a hablar con desconocidos.
- Caperucita (1, 1, 1): ¡Sí, mamá! ¡Te lo prometo!

### 2. El camino del bosque
Se ve: el bosque con sol. Toca: lleva a Caperucita con el dedo por el camino.
- Narradora (1.05, 1, 0.6): La abuelita vivía al otro lado del bosque.
- Narradora (1, 1, 0.8): Lleva a Caperucita por el camino, pasito a pasito.
- Narradora (1.05, 1, 0.6): Los pájaros cantaban, y el sol brillaba entre las hojas.
- Narradora (1.25, 0.8, 1.2): Pero, de pronto, los pájaros se callaron.

### 3. Unos ojos en la sombra
Se ve: el bosque se oscurece. Toca: los arbustos; en uno se encienden dos ojos y sale el lobo.
- Narradora (1.25, 0.8, 0.9): Algo se movía entre los arbustos. ¿Qué será?
- Narradora (1.1, 1.1, 0.6): ¡Era el lobo! Un lobo grande, con los dientes muy largos.
- Lobo (1.15, 1, 0.6): Buenos días, Caperucita. ¿Adónde vas tan solita?
- Narradora (1.1, 0.9, 0.5): Caperucita se olvidó de lo que le había dicho su mamá.
- Caperucita (1, 1, 0.6): Voy a ver a mi abuelita, que vive al final del camino.
- Lobo (1.2, 0.9, 0.7): Qué niña tan buena. ¿Y por qué no le llevas unas flores?
- Narradora (1.25, 0.8, 1.1): Y el lobo sonrió, enseñando todos los dientes.

### 4. Las flores
Se ve: un claro lleno de flores; por detrás, el lobo pasa corriendo. Toca: coge cinco flores.
- Narradora (1.05, 1, 0.7): Caperucita salió del camino, y empezó a coger flores.
- Narradora (1, 1, 0.8): Coge tú también. Necesita cinco flores.
- Caperucita (1, 1, 0.8): ¡Qué bonitas! ¡A la abuelita le van a encantar!
- Narradora (1.15, 0.9, 1.1): Mientras tanto, el lobo corría y corría, por el camino más corto.

### 5. Toc, toc, toc
Se ve: la casita, y la sombra enorme del lobo en la puerta. Toca: la puerta, tres veces.
- Narradora (1.15, 0.9, 0.7): El lobo llegó el primero a la casita. Llama a la puerta. Toc, toc, toc.
- Abuela (1.15, 0.9, 0.7): ¿Quién es?
- Lobo (1.05, 0.8, 0.7): Soy yo, abuelita. Soy Caperucita.
- Abuela (1.1, 1, 0.9): Pasa, bonita. La puerta está abierta.
- Narradora (1.2, 0.9, 0.5): El lobo entró, dio un salto muy grande, y...
- Narradora (1, 1.25, 1): ¡Ñam! ¡Se tragó a la abuelita enterita!
- Narradora (1.15, 0.85, 1.1): Después se puso su gorro y sus gafas, se metió en la cama, y esperó.

### 6. Qué orejas tan grandes
Se ve: el dormitorio a oscuras y el lobo tapado hasta la nariz. Toca: las orejas, los ojos y la boca, que crecen.
- Narradora (1.05, 1, 0.6): Caperucita llegó a la casita, y empujó la puerta, muy despacio.
- Narradora (1.2, 0.8, 1.1): Todo estaba oscuro. En la cama había alguien, tapado hasta la nariz.
- Caperucita (1, 1, 0.6): Abuelita, ¡qué orejas tan grandes tienes!
- Lobo (1.15, 0.9, 0.7): Son para oírte mejor, cariño.
- Caperucita (1, 1, 0.6): ¡Y qué ojos tan grandes tienes!
- Lobo (1.15, 0.9, 0.9): Son para verte mejor.
- Caperucita (1.1, 0.9, 1.6): Abuelita, ¡qué boca tan grande tienes!

### 7. El salto
Se ve: el lobo salta y su boca llena la pantalla; todo queda negro un momento. No se toca nada.
- Lobo (0.95, 1.3, 0.9): ¡Es para comerte mejor!
- Narradora (1.05, 1.2, 1.4): ¡Ñam! De un solo bocado, el lobo se tragó también a Caperucita.
- Narradora (1.25, 0.8, 1.2): Con la barriga muy llena, salió de la casa, se tumbó en la hierba, y se quedó dormido.

### 8. El cazador
Se ve: delante de la casita (el mismo fondo de la escena 5), el lobo dormido con la barriga enorme, que se mueve. Toca: la campana para avisar; las tijeras; y arrastra seis piedras a la barriga, contándolas. Sin sangre: la barriga se abre como un saco de tela y se cose.
- Narradora (1, 1, 0.8): ¡Hay que pedir ayuda! Toca la campana, muy fuerte.
- Cazador (1, 1.15, 0.6): ¡Ya voy! ¿Qué son esos ronquidos? ¡Pero si es el lobo!
- Narradora (1.05, 1, 0.7): La barriga del lobo se movía. ¡Había alguien dentro!
- Narradora (1.15, 0.85, 0.8): El cazador cogió unas tijeras muy grandes. Y, con cuidado, ris, ras, ris, ras, abrió la barriga.
- Narradora (1, 1.15, 0.7): ¡Salió Caperucita! ¡Y salió la abuelita! ¡Enteritas las dos!
- Cazador (1.05, 0.9, 0.7): Chsss. Ahora, vamos a llenarle la barriga de piedras.
- Narradora (1, 1, 0.8): Mete tú las piedras. Vamos a contar hasta seis.
- Narradora (1.1, 1, 0.7): La abuelita cosió la barriga, y todos se escondieron.
- Lobo (1.3, 1, 0.8): ¡Ay, cuánto me pesa la barriga!
- Narradora (1.1, 1, 0.7): Clonc, clonc, clonc, sonaban las piedras. El lobo casi no podía andar.
- Narradora (1.1, 1, 1.1): Se fue despacito, muy despacito, y nunca más volvió a comerse a nadie.

### 9. La merienda
Se ve: la casita con luz cálida, todos a la mesa. Toca: reparte la merienda.
- Abuela (1.1, 1, 0.6): ¡Qué susto, mi niña! Ven, dame un abrazo.
- Caperucita (1.05, 1, 0.6): Abuelita, ya no me saldré del camino, ni hablaré con desconocidos.
- Narradora (1.05, 1, 0.8): Reparte tú la merienda. Pan con miel para todos.
- Narradora (1.15, 0.95, 1): Y juntos merendaron, y rieron, hasta que se hizo de noche.
- Narradora (1.2, 0.95, 0.5): Y colorín, colorado, este cuento se ha acabado.

### 10. Los números
Se oyen en la escena 8, al meter cada piedra.
- Narradora (1, 1.1, 0.2): ¡Uno!
- Narradora (1, 1.1, 0.2): ¡Dos!
- Narradora (1, 1.1, 0.2): ¡Tres!
- Narradora (1, 1.1, 0.2): ¡Cuatro!
- Narradora (1, 1.1, 0.2): ¡Cinco!
- Narradora (1, 1.1, 0.2): ¡Y seis!

**Juegos del final** (hechos): ordenar las escenas (3, 4 y 5 láminas) y «¿quién lo dijo?» (5 frases, una por personaje).
