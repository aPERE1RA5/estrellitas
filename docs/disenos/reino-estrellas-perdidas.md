# El Reino de las Estrellas Perdidas (diseño)

Aventura **cooperativa** (la niña y quien la acompaña) con guardado en cada parada. Idea de la familia, aprobada con estos cambios.

- **Dentro de la app**, en su propia isla del mapa (`isla-reino`), no en un HTML aparte: usa la voz, las imágenes de la familia, la copia de seguridad y el modo prueba.
- **Historia**: 6 paradas en orden y el castillo. Ganar una da su joya (5) y/o su objeto de la Mochila Real; cada objeto se lo pone la princesa al momento y **abre el camino** siguiente.
- **Guardado** (`estado/reino` = `{ hechas, aventuras }`): al ganar cada parada. Terminar en el castillo suma una aventura (una corona) y empieza otra limpia y **un poco más difícil** (niveles 1-4). «Nueva aventura» a medias: hay que mantener pulsado.
- **Sin castigos**: fallar = sonido suave y rebote; al segundo fallo, pista. Sin reloj: la barra de cosquillas del dragón nunca baja.
- **Por turnos**: las dos medallas de arriba sugieren a quién le toca (nunca bloquean). En el dragón, los dos a la vez.
- **Tiempo**: cuenta en el límite diario (como lo guarda todo, no se pierde nada). Una parada empezada se puede terminar.
- **Sin estrellas**: solo premian aprender; aquí el premio son las joyas y las coronas.
- **Código**: `core/reino.js` (lógica pura, retos y frases; con pruebas), `ui/reino/` (inicio, mapa, castillo; `paradas.js`; `dibujos.js`), `styles/reino.css`; todo bajo demanda.
- **Imágenes**: `reino-*` y `fondo-reino-*` en Mis imágenes (orden P para Gemini). Sin ellas, dibujos de la app.

| # | Parada | Reto (nivel 1 → 4) | Premio | Abre |
|---|---|---|---|---|
| 1 | Jardín de las Flores | repetir la melodía (3 → 5 notas, 4 → 5 flores) | joya + varita | las puertas del baile |
| 2 | Baile de las Sombras | cada cosa con su sombra (3 → 5) | zapatitos | correr al bosque |
| 3 | Picnic del Unicornio | cesta con lo que pide (3 fresas → 10 de dos frutas) | joya + arcoíris | puente del lago |
| 4 | Lago de los Espejos | el diferente (6 → 8 espejos; otro, otro color, del revés) | joya + espejo | luz en la torre |
| 5 | Torre de la Llave | girar piezas (2×2 → 3×3) | joya + capa | la guarida |
| 6 | Dragón Bebé | cosquillas entre los dos (20 → 36) | joya | vuelo al castillo |
