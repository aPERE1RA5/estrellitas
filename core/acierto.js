// ¿Cuenta como sabido? (estrella, repaso y niveles). Lo que ve la niña no cambia: un fallo siempre es «casi, prueba otra vez».
//
// A la primera, siempre. Con UN fallo, solo si había bastante donde elegir (4 cosas o más): con 2 o 3, el segundo toque es casi
// una adivinanza y la app creería que sabe algo que quizá no sabe.
export const POSIBLES_PARA_PERDONAR = 4;
export const sabido = (fallos, posibles = POSIBLES_PARA_PERDONAR) => fallos === 0 || (fallos === 1 && posibles >= POSIBLES_PARA_PERDONAR);
