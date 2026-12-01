# Cómo grabar las frases con tu voz

Estrellitas dice todas las frases en voz alta. Si existe una grabación en
`audio/<id>.mp3`, usa la grabación; si no, usa la voz del navegador. Puedes
grabarlas poco a poco: las que falten seguirán sonando con la voz del navegador.

## 1. Saber qué grabar y cómo se llama cada archivo

Cada frase tiene un nombre de archivo que sale de su texto: en minúsculas, sin
tildes ni signos, con guiones en lugar de espacios y la ñ escrita como «ny» (eñe → enye).

| Frase                              | Archivo                                |
| ---------------------------------- | -------------------------------------- |
| ¿Dónde está la a?                  | `audio/donde-esta-la-a.mp3`            |
| ¿Con qué letra empieza árbol?      | `audio/con-que-letra-empieza-arbol.mp3` |
| ¡Muy bien!                         | `audio/muy-bien.mp3`                   |
| Casi. Prueba otra vez.             | `audio/casi-prueba-otra-vez.mp3`       |

La lista completa está en dos sitios:

- **En la app**: pantalla Familia (👪) → «Frases para grabar». Cada frase lleva
  su nombre de archivo, un botón ▶️ para oírla y una marca ✅ si ya está grabada.
- **En el ordenador**: `node tools/listar-frases.mjs` (o `--faltan` para ver solo
  las que quedan).

Consejo: empieza por las frases comunes (felicitaciones y «casi») y por las de
la asignatura que más use. Son las que más se repiten.

## 2. Grabar

- Vale la grabadora del móvil o [Audacity](https://www.audacityteam.org/) (gratis) en el ordenador.
- Busca un sitio sin ruido y deja medio segundo de silencio antes y después.
- Habla despacio, con un tono alegre y claro, como en clase.
- **Un archivo por frase.** Si grabas muchas seguidas, en Audacity puedes
  partirlas con «Etiquetas» y exportar todas de una vez («Exportar múltiple»).
- Las letras se dicen tal y como aparecen en la frase («la eme», «la pe»…). Si
  en clase usan el sonido («mmm»), cambia el campo `decir` del JSON y graba esa
  versión (el nombre del archivo cambiará).

## 3. Formato

- **MP3**, mono, 44,1 kHz, 64–96 kbps. Cada frase ocupa unos 15–30 KB.
- Quita los silencios largos del principio y del final; si no, la app parece lenta.

Si tienes [ffmpeg](https://ffmpeg.org/), esto convierte, recorta el silencio y
iguala el volumen de una grabación del móvil:

```sh
ffmpeg -i grabacion.m4a -ac 1 -ar 44100 -b:a 64k \
  -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm" \
  audio/donde-esta-la-a.mp3
```

## 4. Añadirlas a la app

1. Copia los `.mp3` a la carpeta `audio/` con el nombre exacto.
2. Pruébalo en local (ver README): en Familia → «Frases para grabar» deberían salir con ✅.
3. Haz commit y sube los cambios a `main`. El workflow de publicación genera
   `audio/indice.json` automáticamente y la tablet descarga las grabaciones
   para usarlas sin conexión la próxima vez que abra la app con internet.

## Privacidad: tu voz será pública

GitHub Pages publica todo lo que hay en el repositorio, y en una cuenta
gratuita el repositorio tiene que ser público. **Cualquiera con el enlace podría
escuchar las grabaciones.** Por eso:

- No digas el nombre de tu hija ni ningún otro dato personal en las frases.
- Si no quieres que tu voz esté en internet, no subas grabaciones: la app
  funciona igual con la voz del navegador.
