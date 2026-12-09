# Voz natural con Piper (paso a paso, en Windows)

Piper es un programa gratuito que convierte texto en voz **en tu propio ordenador** (no sube nada a internet).
Con él se generan los archivos `audio/<frase>.mp3` y la app los usa en lugar de la voz del navegador.
Sirve para las **1.400 frases en español** de la app. El inglés sigue con la voz del navegador.

**Voz usada en la app: `es_ES-sharvard-medium`, hablante 1 (mujer)**, CC BY 3.0 (crédito en `LICENCIAS.md`). Se generó con
`py -3.12 -m pip install piper-tts` (Python 3.12 de 64 bits; con 3.13 o más nuevo no hay `onnxruntime`; en Windows hace falta el paquete «Visual C++ Redistributable x64»),
`py -3.12 -m piper.download_voices es_ES-sharvard-medium --data-dir voces` y
`node tools/generar-voces.mjs --voz es_ES-sharvard-medium --hablante 1 --piper "py -3.12 -m piper"`.
La alternativa libre sin crédito es `es_ES-davefx-medium` (hablante único).

**Otra voz recomendada: `es_ES-davefx-medium`.** Es de España y su licencia (CC0) permite subir los audios al repositorio
público sin dar créditos. Otras con licencia libre: `es_ES-sharvard-medium` (CC BY 3.0, exige crédito) y
`es_ES-carlfm-x_low` (dominio público, de calidad más baja). Las voces de México y Argentina tienen dudas sobre
quién tiene los derechos: mejor evitarlas.

Se hace una sola vez. Tarda entre 30 y 60 minutos, casi todo esperando a que se instale o se genere.

## 1. Instalar lo necesario (una vez)

1. **Python**: entra en https://www.python.org/downloads/ y descarga la última versión para Windows.
   Al instalar, **marca la casilla «Add python.exe to PATH»** (abajo del todo, en la primera pantalla) y pulsa «Install Now».
2. **Node.js**: https://nodejs.org → botón «LTS» → instalar con todo por defecto.
3. **Git** (opcional, solo si no quieres descargar el proyecto como ZIP): https://git-scm.com/download/win.
4. Abre **PowerShell**: tecla Windows, escribe `powershell`, Enter.
5. Instala **Piper** y **ffmpeg** (el programa que crea los mp3). Copia y pega, una línea cada vez:
   ```
   pip install piper-tts
   winget install Gyan.FFmpeg
   ```
6. **Cierra PowerShell y ábrelo de nuevo** (para que reconozca los programas nuevos). Comprueba:
   ```
   python --version
   node --version
   ffmpeg -version
   ```
   Los tres deben mostrar un número de versión. Si alguno dice «no se reconoce», repite su instalación.

## 2. Descargar el proyecto

1. En https://github.com/aPERE1RA5/estrellitas pulsa el botón verde **Code → Download ZIP**.
2. Descomprímelo (por ejemplo en `C:\estrellitas`; botón derecho → «Extraer todo»).
3. En PowerShell entra en esa carpeta:
   ```
   cd C:\estrellitas
   ```
   (si al descomprimir queda una carpeta dentro de otra, entra en la de dentro: `cd C:\estrellitas\estrellitas-main`).

## 3. Descargar la voz

```
python -m piper.download_voices es_ES-davefx-medium --data-dir voces
```

Crea la carpeta `voces` con la voz (unos 60 MB). También puedes oír cómo suenan las demás en
https://rhasspy.github.io/piper-samples (busca «Spanish (Spain)»).

## 4. Probar con 5 frases

```
node tools/generar-voces.mjs --voz es_ES-davefx-medium --prueba 5
```

Aparecen 5 archivos en la carpeta `audio`. **Escúchalos** (doble clic). Si la voz no te gusta, prueba con otra voz repitiendo
el paso 3 con su nombre (y borra esos 5 mp3 de `audio` antes de seguir).

## 5. Generar todas

```
node tools/generar-voces.mjs --voz es_ES-davefx-medium
```

Va diciendo el avance («25/1400…»). Tarda unos 20–40 minutos; no hace falta tocar nada. Si se corta, vuelve a lanzar el mismo
comando: solo genera las que faltan. Al terminar, la carpeta `audio` pesa unos 10–20 MB.

## 6. Que lleguen a la app

Hay dos formas:
- **Me los pasas a mí**: comprime la carpeta `audio` en un ZIP y mándamelo en la conversación. Yo lo añado al proyecto,
  compruebo que todo suena y lo publico.
- **Subirlos tú**: en GitHub, carpeta `audio` → «Add file → Upload files» (solo deja subir unos 100 archivos cada vez, así
  que la forma anterior es mucho más cómoda).

Después de publicar, abre la app en la tablet (cierra y vuelve a abrir) y activa la voz en Familia. Si algún audio no
convence, bórralo de `audio/` y se usará la voz del navegador para esa frase.

## Si algo falla

- **«python no se reconoce»**: reinstala Python marcando «Add python.exe to PATH» y vuelve a abrir PowerShell.
- **«No encuentro la voz…»**: estás en otra carpeta o te saltaste el paso 3; comprueba que existe `voces\es_ES-davefx-medium.onnx`.
- **«No encuentro ffmpeg»**: repite `winget install Gyan.FFmpeg` y reabre PowerShell.
- **Otro error**: copia el mensaje completo y pégamelo.

(En Mac o Linux es igual, pero con `python3` y `brew install ffmpeg` o `sudo apt install ffmpeg`.)

## Para quien mantiene el proyecto
- `tools/generar-voces.mjs --seco` cuenta cuántas frases faltan. Los audios se nombran con `idAudio(frase)` (ver `core/frases.js`).
- Al añadir contenido nuevo, volver a ejecutar el paso 5: solo genera las frases nuevas.
- La carpeta `voces/` está en `.gitignore` (pesa mucho).
- La voz CC0 permite publicar los mp3; con otra voz, mirar su MODEL_CARD y `docs/LICENSING.md` de Piper antes de subirlos.

## Al cambiar de voz
La tablet guarda las grabaciones en una caché que no se borra al publicar otra versión. Si se regeneran **todas** con otra voz,
sube el número de `VOZ` en `sw.js` (`estrellitas-voz-1` → `estrellitas-voz-2`) para que la tablet descarte las antiguas. Para frases nuevas no hace falta.
