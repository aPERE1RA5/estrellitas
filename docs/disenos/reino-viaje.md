# El Reino de las Estrellas Perdidas: el viaje completo (aprobado por la familia el 24 dic. 2026)

Sustituye, zona a zona, a las paradas de `reino-estrellas-perdidas.md`. Mientras una zona nueva no esté lista, se juega la de siempre.

**Historia.** La bruja **Penumbra** ha robado las cinco joyas que daban luz al Reino y todo se queda a oscuras. Sale en cada zona con su cuervo **Tizón**, se ríe y pone una trampa.
Al final se descubre que las robó porque **le da miedo la oscuridad** (pistas desde el principio: siempre lleva una lamparita encendida en el cinturón).

**El viaje.** Jardín → palacio → bosque → mar → isla con una torre → volcán → nubes → de vuelta al palacio. Cada zona termina donde empieza la siguiente.

| # | id | Zona | Camino | Pruebas (la 4.ª es el jefe) | Persecución | Gana | Paso a la siguiente |
|---|---|---|---|---|---|---|---|
| 1 | `jardin` | Jardín de las Flores (tutorial; se queda como está) | setas trampolín, topos, conejito secreto | melodía · tres cruces · escondite · melodía que cambia de sitio | — | joya 1, Varita | entra por la puerta del castillo |
| 2 | `baile` | Palacio de las Sombras (miedo) | a oscuras, la Varita alumbra; retratos, armaduras, fantasmas | sombras · ¿qué falta? · la puerta por su ruido · **Armadura Gigante** (repetir golpes) | bola de piedra | Zapatitos | trampilla y tobogán al bosque |
| 3 | `picnic` | Bosque del Unicornio, de noche | de puntillas junto a un ogro dormido; troncos sobre el pantano | merienda contando · con números y escondida · huellas · **Araña Gigante** (completar su tela) | lobos de sombra, montada en el unicornio | joya 2, Arcoíris | el río llega al mar; el Arcoíris hace de puente al barco |
| 4 | `lago` | Bahía Pirata | barriles, tablones y rocas; esconderse; cañones de calamares | el pirata diferente · las dos banderas iguales · mapa del tesoro · **Pulpo Gigante** (tentáculos en orden) | el capitán por la cubierta; huye en una cuerda | joya 3, Espejo | el pulpo, ya amigo, empuja el barco a la isla del volcán |
| 5 | `torre` | Torre de la Llave (plataformas) | escalones que se hunden, engranajes, murciélagos | girar la vidriera · cambiar trozos · rayo de luz con el Espejo · **Guardián del Reloj** (series) | la sombra sube desde abajo | joya 4, Capa, llave | puente que se rompe hasta la mina del volcán |
| 6 | `dragon` | Volcán del Dragón | vagoneta; rocas sobre la lava (la Capa protege) | vías buenas · laberinto de cristales · el bebé dragón por pistas · **Mamá Dragón** (cosquillas a dos manos) | la Mamá Dragón, de frente | joya 5 | salen volando por el cráter y se ve todo lo recorrido |
| 7 | (castillo) | Castillo de las Nubes | nubes entre rayos, pasillos que cambian, ayudan los amigos | tres salas con lo aprendido · **Penumbra**: cada joya enciende una luz | — | corona | vuelven al palacio iluminado: baile con todos, también Penumbra |

## Reglas para todas las zonas
- **Transiciones de película** (pedido por la familia, «como en los cuentos»): al entrar, al salir y en cada momento importante. Bandas negras arriba y abajo, cámara que se mueve y se acerca, capas que se abren, personajes que gesticulan, voz y sonido.
  De 8 a 30 s; ella no pierde el control de golpe (la escena empieza donde está y acaba donde sigue). Se pueden saltar (⏭ de 64 px) cuando ya se han visto una vez. Con `prefers-reduced-motion` o sin animaciones, planos quietos.
- **Guardado** tras cada prueba y cada persecución (unos 6 puntos por zona). `estado/reino` solo se amplía: lo ya guardado se conserva; ids y orden de `PARADAS`, intactos.
- **Si la pillan**: susto divertido y repite ese tramo. No pierde nada; a la tercera, el perseguidor va más lento.
- **Miedo**: de ambiente y sorpresa, sin sangre ni heridas; casi todo acaba teniendo gracia. Ajuste en Familia: fuerte (por defecto) o suave.
- **Se sigue aprendiendo**: 4 pruebas de pensar por zona, explicación al segundo fallo, nunca contra reloj. La prisa, solo en las persecuciones.
- **Siempre**: un túnel o paso cubierto; algo que pasa muy cerca de la cámara; sorpresas escondidas; un amigo secreto; un momento para dos; el suelo se ve siempre.
- **Dibujos**: lo inventado va en la app; la princesa (es ella), solo en la tablet. Una orden de Gemini por zona (AB = palacio).
- **Orden de trabajo**, zona a zona: guion → orden de Gemini → prueba suelta en la tablet → a la app.
