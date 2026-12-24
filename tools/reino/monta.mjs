// Junta el paseo de prueba en un solo HTML para abrirlo en la tablet. Uso: node tools/reino/monta.mjs <dibujos> <voces> <salida.html> [piezas de la princesa]
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [img, voz, sale, ella, zona = 'paseo'] = process.argv.slice(2), aqui = import.meta.dirname;
const mete = (d, ext, tipo) => Object.fromEntries(readdirSync(d).filter((f) => f.endsWith(ext)).map((f) => [f.slice(0, -ext.length), `data:${tipo};base64,${readFileSync(path.join(d, f)).toString('base64')}`]));
const DATOS = { img: mete(img, '.webp', 'image/webp'), voz: mete(voz, '.mp3', 'audio/mpeg') }, extra = ella && Object.assign(DATOS.img, mete(ella, '.webp', 'image/webp')) && (DATOS.ella = JSON.parse(readFileSync(path.join(ella, 'ella.json'), 'utf8'))), lee = (f) => readFileSync(path.join(aqui, f), 'utf8');
writeFileSync(sale, lee(`${zona}.html`).replace('%ESTRELLA%', () => DATOS.img.estrella).replace('%DATOS%', () => JSON.stringify(DATOS)).replace('%CODIGO%', () => `${lee('comun.js')}\n${existsSync(path.join(aqui, `${zona}-dibujos.js`)) ? lee(`${zona}-dibujos.js`) : ''}\n${['-pruebas', '', '-tramos', '-cuarto', '-estrellas', '-final'].map((x) => `${zona}${x}.js`).filter((f) => existsSync(path.join(aqui, f))).map(lee).join('\n')}`));
console.log(sale, Math.round(readFileSync(sale).length / 1024), 'KB');
