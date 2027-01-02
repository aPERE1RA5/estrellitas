# Licencias de las ilustraciones

Las ilustraciones de `imagenes/emoji/` (los dibujos que sustituyen a los emojis) no son propias: proceden de colecciones libres
y se incluyen en el repositorio, sin descargarse de internet cuando se usa la app. Las generó `tools/generar-ilustraciones.mjs`.

## Fluent Emoji (355 ilustraciones)

- Autoría: Microsoft Corporation
- Licencia: MIT (https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE)

```
MIT License

Copyright (c) Microsoft Corporation

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## Twitter Emoji (4 ilustraciones)

- Autoría: Twitter
- Licencia: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

Los gráficos de Twemoji son © Twitter, Inc. y otros colaboradores, y se usan bajo la licencia CC BY 4.0.

## Nunito (tipo de letra, `styles/fuentes/nunito-latin.woff2`)

- Autoría: The Nunito Project Authors (https://github.com/googlefonts/nunito)
- Licencia: SIL Open Font License 1.1 (https://openfontlicense.org). Se incluye en el repositorio, sin descargarse de internet.

## Voz de las grabaciones (`audio/*.mp3`)

Las grabaciones en español están generadas con Piper (https://github.com/rhasspy/piper) y la voz **es_ES-sharvard-medium**, hablante femenina (nº 1),
entrenada con el corpus Sharvard.

- Autoría: Aubanel, V., García Lecumberri, M. L. y Cooke, M. (2014), «The Sharvard Corpus: A phonemically-balanced Spanish sentence resource
  for audiology», International Journal of Audiology, https://doi.org/10.3109/14992027.2014.907507. Datos: https://datashare.ed.ac.uk/handle/10283/574
- Licencia: CC BY 3.0 (http://creativecommons.org/licenses/by/3.0/). Los audios son una obra derivada: el texto lo dice Piper con ese modelo, y se han
  convertido a mp3 (22 kHz, mono).

## Cuentos animados

Las voces de `cuentos/*/voz/` salen del mismo modelo que las de `audio/` (misma licencia), con el tono cambiado por personaje. Las láminas de los cuentos son originales, hechas para esta app.

## Efectos de sonido (`tools/reino/sones/`, `tools/reino/dibujos/ballena/son/` y `cuentos/sones/`)

- **Efectos grabados**: paquete npm «game-sound-effects» (https://www.npmjs.com/package/game-sound-effects), que reúne sonidos de Kenney, Freesound y OpenGameArt. Licencia: CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
- **Notas de arpa**: «tonejs-instrument-harp-mp3» (https://www.npmjs.com/package/tonejs-instrument-harp-mp3), del proyecto tonejs-instruments de Nicholaus P. Brosowsky. Licencia de las grabaciones: CC BY 3.0 (http://creativecommons.org/licenses/by/3.0/).

- **Instrumentos de la app** (`sonidos/efectos.json` y `sonidos/musica.json`: caja de música, campanitas, celesta, marimba, cuerdas pellizcadas, flauta y arpa): «@nice2dev/assets-audio-gm» (https://www.npmjs.com/package/@nice2dev/assets-audio-gm), notas de **MuseScore_General.sf2**. Licencia MIT (https://opensource.org/license/mit). FluidR3 (original version) by Frank Wen Copyright (c) 2000-02, 2008; Mono conversion (FluidR3Mono) by Michael Cowgill Copyright (c) 2014-17; Adaptation for MuseScore_General.sf2 by S. Christian Collins Copyright (c) 2018-19; Temple Blocks instrument provided by Ethan Winer Copyright (c) 2002; Drumline Cymbals provided by Michael Schorsch Copyright (c) 2016. Texto completo de la licencia: `sonidos/LICENCIA.md`.

Están recortados, mezclados entre ellos, cambiados de tono y con eco añadido (`tools/sones-app.py`, `tools/reino/sones.py`, `tools/reino/sonidos.py` y `tools/cuentos/sones.py`).

## Programas de otros

- **meshoptimizer 1.3** (https://github.com/zeux/meshoptimizer), de Arseny Kapoulkine: abre los modelos 3D comprimidos del Reino (`tools/reino/terceros/meshopt_decoder.js`). Licencia MIT; texto completo en `tools/reino/terceros/LICENSE-meshoptimizer.md`.
