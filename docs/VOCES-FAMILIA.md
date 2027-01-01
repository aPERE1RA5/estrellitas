# La voz de la familia: cómo se prepara

Receta aprobada por la familia el 26 dic. («no se ve tan artificial»), después de dos intentos que no valieron. Toda grabación nueva (cuento o zona del Reino) pasa por aquí, para que suene igual que las demás.
Las grabaciones, los cortes y los archivos ya preparados **nunca van al repositorio**: están en `fotos-privadas/` y en los zips que guarda la familia.

## Qué se busca
1. Entre palabras, **silencio**: que no se oiga la habitación donde se grabó.
2. El **mismo timbre y el mismo volumen** en todas las grabaciones, aunque sean de días distintos.
3. Sin saturar, sin cortes al empezar ni al acabar, y sin que se pierda ninguna palabra.
4. Los personajes conservan su voz (lobo grave, cerditos agudos, bruja vieja…).

## Consejos para quien graba (ponlos al principio de cada guion de voces)
- La misma habitación, pequeña y con telas (dormitorio, armario abierto); ventanas cerradas y nada encendido (nevera, ventilador, tele).
- El móvil siempre a la misma distancia, un palmo y medio, un poco de lado para que no le dé el aire de la «p».
- Dos segundos de silencio al empezar cada audio: sirven para conocer el fondo.
- Un segundo de pausa entre frases. Si se equivoca, repite la frase entera y sigue.
- Un audio por escena o por personaje, con su nombre. No hace falta poner voces raras: el tono de cada personaje se pone después.
- Los números y las palabras sueltas, claros y sin prisa: son lo que más cuesta conservar («ocho» del Bosque es el más dudoso).

## Los pasos
1. **Guardar los originales** enteros, sin tocar: `fotos-privadas/voz-<cuento>/original/` o `voz-<zona>/grabado/`. Siempre se parte de ellos, nunca de un mp3 ya preparado.
2. **Cortar** cada frase, sin comprimir y sin efectos, con su número o nombre.
3. **Limpiar la grabación entera**, no frase a frase (así el modelo conoce el fondo), con el modelo de voz `dpdfnet2_48khz_hr.onnx` (10 MB; versiones de GitHub de `k2-fsa/sherpa-onnx`, `speech-enhancement-models`; copia en `fotos-privadas/modelos/`; `pip install sherpa-onnx numpy scipy`). Después se vuelve a sacar cada frase de su sitio.
4. **Revisar si se ha comido voz**: si más del 10 % de los trozos fuertes pierde más de 7 dB, esa frase se hace con el método suave (`resta`: quita solo lo que se parece al fondo). Lo decide solo; suele tocar en susurros, bruja, cuervo y ogro. **Los números y las palabras sueltas van siempre con el suave.**
5. **Igualar**: timbre de cada grabación hacia la mediana de todas (de −7 a +6 dB por banda; en palabras sueltas, el 40 %), lo más fuerte se recoge un poco y, por debajo de 36 dB (28 en el suave), silencio progresivo.
6. **Una pizca de sala**, ya dentro del archivo: cuentos 0,3 s al 5 %; Reino, según el sitio (`SALAS` y `OTRA` en `masteriza.py`: jardín 5 %, bosque 7 %, cuartos 8 %, palacio 11 %, cueva 15 %). Más que eso vuelve a parecer una habitación. Ni las palabras sueltas ni las voces con disfraz llevan sala.
7. **Comprobar** (abajo) y dar a la familia una página de «antes y ahora» para que lo oiga.

| | Cuentos | Reino |
|---|---|---|
| Herramienta | `tools/cuentos/voz-familia.py` | `tools/reino/limpia.py` y luego `tools/reino/masteriza.py` |
| Volumen | trozo más fuerte (40 ms) a .33 y picos por debajo de .88, porque la app (`ui/cuentos/motor.js`) sube cada grabación hasta ahí | −18 dB de media (susurros −4 o −5 dB más, `FLOJAS`), picos .84 |
| Formato | mp3 a 96 kb/s, `<cuento>-NN.mp3` (un solo número en el nombre) | opus a 40 kb/s |
| Voz de cada personaje | la pone **la app** al sonar (`TONOS` en `core/cuentos.js`): el archivo va con la voz normal | va **dentro del archivo** (`tools/reino/voces.py`) |
| Cómo llega a la tablet | Familia → Sonido y voz → Vuestra voz en los cuentos (sustituye por número; no hay que publicar) | en el HTML de prueba y en la copia privada |

Tonos de los cuentos, en semitonos: lobo −2,5 · ogro −3,4 · cazador −1,8 · rey −1,6 · abuela −1 · pequeño +3 · princesa +2,6 · Juan +2 · Caperucita +1,5. **El lobo grave gusta mucho: no tocarlo.** Un personaje nuevo, su línea en `TONOS`.
**La bruja de Hansel y Gretel** (1 ene., pedido por la familia: más transformada, como Penumbra; esperando que la oiga): `tools/cuentos/bruja.py`, después de `voz-familia.py`, le pone `penumbra-4` dentro del archivo, contando con lo que la app le baja al sonar. Mientras finge ser viejecita (31, 32), más suave; de galletita (76), la misma voz, diminuta.
Disfraces del Reino: Penumbra `penumbra-4`, Tizón `penumbra-1`, fantasmas `fantasma-2`, ratones `raton-2`, topo `topo`, ogro `ogro-1`. La narradora, sin disfraz.

## Una zona nueva del Reino (la Bahía)
- Añade sus cortes a `fotos-privadas/voz-maestra/<zona>/` y sus frases a `frases.json`: `"bahia/n1": { "disfraz": null, "toma": "6-1" }` (la toma es zona-grabación: `6-1` = `1.wav` o `1.m4a` de su carpeta).
- Su línea en `CARPETA` (`limpia.py`; la Bahía ya está, con el 6), y en `SALAS` (`masteriza.py`): sin ella, falla. La cala y la cubierta son al aire libre, casi sin sala (3-5 %); la cueva del bote, como `cueva`.
- Los números y palabras sueltas se llaman `num-…` (`bahia/num-3`): así van solos con el método suave.
- **Procesa todas las zonas a la vez**: el timbre común sale de todas. Las ya entregadas pueden cambiar un poco: vuelve a montarlas y a dar la copia.
- Las voces nuevas (Marrajo, Pulgas, la Zurda, Tres Dientes): dos o tres muestras para que la familia elija antes de hacerlas todas.

## Comprobaciones antes de entregar
- **Se entiende todo**: transcribir cada frase con Whisper small (sherpa-onnx) antes y después, y mirar las que cambien. Las palabras sueltas y las voces de bicho confunden al programa: ahí se compara con lo que entendía antes.
- **Fondo entre palabras**, frente a la voz: −50 dB o menos en las frases normales (antes de limpiar estaba en −24 en lo peor). Resultado aprobado: Jardín −78, Bosque −69, Palacio −53; Caperucita −52, cerditos −69, gato −98.
- **Ninguna frase saturada** al volumen de la app, y el tono de los personajes igual que en la grabación.
- En los cuentos, subir los archivos con la pantalla de verdad y ver que entran todos (60, 58 y 62).

## Lo que no funcionó (no repetir)
- **Calcular el eco de la sala en directo** (`ConvolverNode`): en la tablet la voz sonaba con interferencias; cuesta entre 25 y 65 veces más que los efectos.
- **Bajar solo los huecos entre palabras** sin limpiar la grabación: el fondo se oye entrar y salir con cada palabra, y se come palabras cortas («dos», «uno»).
- **El modelo de voz para todo**: borraba a Tizón, a Penumbra, al ogro y los susurros.
- **Subir el volumen hasta el límite**: saturaba y sonaba «pegado encima».
