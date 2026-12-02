// Reconocer emojis en un texto (lo comparten la app y tools/generar-ilustraciones.mjs).
//
// Un emoji puede ser un solo carácter (🐻), llevar selector de variación (☀️), tono de piel, unirse a otros
// con ZWJ (👩‍🚀) o ser una tecla con marco (1️⃣). Se nombra por sus códigos en hexadecimal, sin el selector
// FE0F y separados por guiones: 🐻 → "1f43b", ☀️ → "2600", 1️⃣ → "31-20e3".

// Solo los que se dibujan como emoji: los de «presentación emoji» (🐻, ⭐) o los de texto con selector (☀️).
// Así © ® ™ ✓ → o las flechas siguen siendo texto normal.
export const EMOJI = new RegExp(
  '(?:[0-9#*]\\uFE0F?\\u20E3'
  + '|(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)'
  + '(?:\\uFE0F|\\p{Emoji_Modifier}|\\u200D(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic})\\uFE0F?)*)',
  'gu',
);

/** Nombre de archivo (sin extensión) de la ilustración de un emoji. */
export const claveEmoji = (emoji) => [...emoji].map((c) => c.codePointAt(0).toString(16)).filter((h) => h !== 'fe0f').join('-');

/** Todos los emojis distintos que aparecen en un texto. */
export const emojisDe = (texto) => [...new Set(String(texto).match(EMOJI) || [])];
