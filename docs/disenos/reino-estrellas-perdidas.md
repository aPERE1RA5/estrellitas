# El Reino de las Estrellas Perdidas (diseño)

> Las zonas nuevas y el viaje completo: `reino-viaje.md` (aprobado el 24 dic. 2026). Este documento describe el Reino publicado.

Aventura **cooperativa** (la niña y quien la acompaña) con guardado en cada parada. Idea de la familia, aprobada con estos cambios.

- **Dentro de la app**, en «Jugamos en familia», pestaña Aventuras (pedido por la familia el 23 dic.; antes tenía isla en el mapa; su botón usa la imagen `isla-reino`), no en un HTML aparte: usa la voz, las imágenes de la familia, la copia de seguridad y el modo prueba.
- **Historia**: 6 paradas en orden y el castillo. Ganar una da su joya (5) y/o su objeto de la Mochila Real; cada objeto se lo pone la princesa al momento y **abre el camino** siguiente.
- **Cuatro pruebas por parada** (la familia pidió, tras probarlo, que fuera más exigente y más largo: antes eran 1-2 rondas): 24 pruebas por aventura, de dos tipos por parada que se
  alternan. La dificultad (1-7) es el nivel de la aventura + el número de la prueba. Estrellitas arriba (y en el mapa) dicen cuántas van.
- **Guardado** (`estado/reino` = `{ hechas, prueba, aventuras }`): al ganar cada prueba; se puede dejar una parada a medias y seguir otro día. Terminar en el castillo suma una aventura (una corona) y empieza otra limpia y **un poco más difícil** (niveles 1-4). «Nueva aventura» a medias: hay que mantener pulsado.
- **Sin castigos**: fallar = sonido suave y rebote; al segundo fallo, pista. Sin reloj: la barra de cosquillas del dragón nunca baja.
- **Por turnos**: las dos medallas de arriba sugieren a quién le toca (nunca bloquean). En el dragón, los dos a la vez.
- **Tiempo**: cuenta en el límite diario (como lo guarda todo, no se pierde nada). Una prueba empezada se puede terminar; al acabarla, si no queda tiempo, se sale con todo guardado.
- **Sin estrellas**: solo premian aprender; aquí el premio son las joyas y las coronas.
- **Código**: `core/reino.js` (lógica pura, retos y frases; con pruebas), `ui/reino/` (inicio, mapa, castillo; `paradas.js`; `dibujos.js`), `styles/reino.css`; todo bajo demanda.
- **Imágenes**: `reino-*` y `fondo-reino-*` en Mis imágenes (orden P para Gemini). Sin ellas, dibujos de la app.

| # | Parada | Pruebas 1 y 3 | Pruebas 2 y 4 | Premio | Abre |
|---|---|---|---|---|---|
| 1 | Jardín de las Flores | repetir la melodía (3 → 6 notas, 4 → 5 flores) | igual, pero las flores cambian de sitio tras cantar | joya + varita | las puertas del baile |
| 2 | Baile de las Sombras | cada cosa con su sombra (5 → 8; giradas desde la dificultad 3) | «¿qué falta?»: baja el telón y desaparece una (5 → 8) | zapatitos | correr al bosque |
| 3 | Picnic del Unicornio | la nube con dibujos (la 3.ª se esconde y hay que contar) | la nube con números (la 4.ª, además, se esconde) | joya + arcoíris | puente del lago |
| 4 | Lago de los Espejos | el diferente, 3 veces (8 → 12 espejos; otro color, del revés) | los dos iguales, 2 veces (8 → 12) | joya + espejo | luz en la torre |
| 5 | Torre de la Llave | girar trozos (3×3 → 4×4) | cambiar trozos de sitio (3×3 → 4×4) | joya + capa | la guarida |
| 6 | Dragón Bebé | laberinto hasta el castillo (8×6 → 14×9) | cosquillas: dos manos a la vez, una a cada lado | joya | vuelo al castillo |
