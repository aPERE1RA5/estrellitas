// Cuentos animados: el texto de cada cuento, dónde se quedó y los dos juegos del final. Sin pantallas (están en ui/cuentos/).
// Las frases van numeradas desde 1: ese número es el de su voz (cuentos/<id>/voz/<n>.mp3) y el del archivo que graba la familia.
import * as bd from './db.js';

function barajarCon(lista, azar) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

/** Semitonos que se le suben o bajan a la voz de quien graba, según quién habla (la narradora no se toca). */
export const TONOS = { Narradora: 0, Caperucita: 1.5, Mamá: 0.5, Abuela: -1, Cazador: -1.8, Lobo: -2.5, Pequeño: 3, Mediano: 2, Mayor: 1, Gato: 1, Juan: 2, Princesa: 2.6, Rey: -1.6, Guardia: -1.4, Hansel: 1.6, Gretel: 2.6, Papá: -1.2, Bruja: -1.2, Niños: 3, Campesina: -0.4, Ogro: -3.4, 'Los tres': 2.4 };

// [quién lo dice, qué dice, segundos de pausa después]
const CAPERUCITA = [
  ['Narradora', 'Había una vez una niña que siempre llevaba una capa roja con capucha. Por eso, todos la llamaban Caperucita Roja.', 0.7],
  ['Narradora', 'Un día, su mamá la llamó.', 0.6],
  ['Mamá', 'Caperucita, la abuelita está malita. ¿Le llevas esta cesta?', 0.5],
  ['Narradora', '¿La ayudas? Mete en la cesta el pan, la miel y las manzanas.', 0.9],
  ['Mamá', 'Y recuerda: ve siempre por el camino, y no te pares a hablar con desconocidos.', 0.5],
  ['Caperucita', '¡Sí, mamá! ¡Te lo prometo!', 1.0],
  ['Narradora', 'La abuelita vivía al otro lado del bosque.', 0.6],
  ['Narradora', 'Lleva a Caperucita por el camino, pasito a pasito.', 0.8],
  ['Narradora', 'Los pájaros cantaban, y el sol brillaba entre las hojas.', 0.6],
  ['Narradora', 'Pero, de pronto, los pájaros se callaron.', 1.2],
  ['Narradora', 'Algo se movía entre los arbustos. ¿Qué será?', 0.9],
  ['Narradora', '¡Era el lobo! Un lobo grande, con los dientes muy largos.', 0.6],
  ['Lobo', 'Buenos días, Caperucita. ¿Adónde vas tan solita?', 0.6],
  ['Narradora', 'Caperucita se olvidó de lo que le había dicho su mamá.', 0.5],
  ['Caperucita', 'Voy a ver a mi abuelita, que vive al final del camino.', 0.6],
  ['Lobo', 'Qué niña tan buena. ¿Y por qué no le llevas unas flores?', 0.7],
  ['Narradora', 'Y el lobo sonrió, enseñando todos los dientes.', 1.1],
  ['Narradora', 'Caperucita salió del camino, y empezó a coger flores.', 0.7],
  ['Narradora', 'Coge tú también. Necesita cinco flores.', 0.8],
  ['Caperucita', '¡Qué bonitas! ¡A la abuelita le van a encantar!', 0.8],
  ['Narradora', 'Mientras tanto, el lobo corría y corría, por el camino más corto.', 1.1],
  ['Narradora', 'El lobo llegó el primero a la casita. Llama a la puerta. Toc, toc, toc.', 0.7],
  ['Abuela', '¿Quién es?', 0.7],
  ['Lobo', 'Soy yo, abuelita. Soy Caperucita.', 0.7],
  ['Abuela', 'Pasa, bonita. La puerta está abierta.', 0.9],
  ['Narradora', 'El lobo entró, dio un salto muy grande, y...', 0.5],
  ['Narradora', '¡Ñam! ¡Se tragó a la abuelita enterita!', 1.0],
  ['Narradora', 'Después se puso su gorro y sus gafas, se metió en la cama, y esperó.', 1.1],
  ['Narradora', 'Caperucita llegó a la casita, y empujó la puerta, muy despacio.', 0.6],
  ['Narradora', 'Todo estaba oscuro. En la cama había alguien, tapado hasta la nariz.', 1.1],
  ['Caperucita', 'Abuelita, ¡qué orejas tan grandes tienes!', 0.6],
  ['Lobo', 'Son para oírte mejor, cariño.', 0.7],
  ['Caperucita', '¡Y qué ojos tan grandes tienes!', 0.6],
  ['Lobo', 'Son para verte mejor.', 0.9],
  ['Caperucita', 'Abuelita, ¡qué boca tan grande tienes!', 1.6],
  ['Lobo', '¡Es para comerte mejor!', 0.9],
  ['Narradora', '¡Ñam! De un solo bocado, el lobo se tragó también a Caperucita.', 1.4],
  ['Narradora', 'Con la barriga muy llena, salió de la casa, se tumbó en la hierba, y se quedó dormido.', 1.2],
  ['Narradora', '¡Hay que pedir ayuda! Toca la campana, muy fuerte.', 0.8],
  ['Cazador', '¡Ya voy! ¿Qué son esos ronquidos? ¡Pero si es el lobo!', 0.6],
  ['Narradora', 'La barriga del lobo se movía. ¡Había alguien dentro!', 0.7],
  ['Narradora', 'El cazador cogió unas tijeras muy grandes. Y, con cuidado, ris, ras, ris, ras, abrió la barriga.', 0.8],
  ['Narradora', '¡Salió Caperucita! ¡Y salió la abuelita! ¡Enteritas las dos!', 0.7],
  ['Cazador', 'Chsss. Ahora, vamos a llenarle la barriga de piedras.', 0.7],
  ['Narradora', 'Mete tú las piedras. Vamos a contar hasta seis.', 0.8],
  ['Narradora', 'La abuelita cosió la barriga, y todos se escondieron.', 0.7],
  ['Lobo', '¡Ay, cuánto me pesa la barriga!', 0.8],
  ['Narradora', 'Clonc, clonc, clonc, sonaban las piedras. El lobo casi no podía andar.', 0.7],
  ['Narradora', 'Se fue despacito, muy despacito, y nunca más volvió a comerse a nadie.', 1.1],
  ['Abuela', '¡Qué susto, mi niña! Ven, dame un abrazo.', 0.6],
  ['Caperucita', 'Abuelita, ya no me saldré del camino, ni hablaré con desconocidos.', 0.6],
  ['Narradora', 'Reparte tú la merienda. Pan con miel para todos.', 0.8],
  ['Narradora', 'Y juntos merendaron, y rieron, hasta que se hizo de noche.', 1.0],
  ['Narradora', 'Y colorín, colorado, este cuento se ha acabado.', 0.5],
  ['Narradora', '¡Uno!', 0.2],
  ['Narradora', '¡Dos!', 0.2],
  ['Narradora', '¡Tres!', 0.2],
  ['Narradora', '¡Cuatro!', 0.2],
  ['Narradora', '¡Cinco!', 0.2],
  ['Narradora', '¡Y seis!', 0.2],
  // Las escenas añadidas al alargarlo (29 dic.): suenan en medio, pero su número va detrás para no mover las ya grabadas
  ['Narradora', 'Pero los animales del bosque lo habían visto todo.', 0.6],
  ['Narradora', '¡Rápido! Ayúdalos a parar al lobo.', 0.6],
  ['Lobo', '¡Ay, ay, ay! ¿Quién ha sido?', 0.6],
  ['Lobo', '¡Puaj! ¡Cuánto barro!', 0.6],
  ['Narradora', 'El lobo se resbaló, se cayó y se llenó de barro. Pero se sacudió, y siguió corriendo.', 0.9],
  ['Narradora', 'Caperucita se había alejado mucho del camino. Y se hizo de noche.', 0.7],
  ['Narradora', 'Para llegar, había que cruzar el puente viejo. ¡Cómo crujía!', 0.8],
  ['Narradora', 'Toca las tablas fuertes, una a una. ¡Cuidado con las rotas!', 0.6],
  ['Caperucita', 'Despacito. Un pie, y luego el otro.', 0.6],
  ['Narradora', 'De pronto, dos ojos brillaron en la oscuridad...', 0.7],
  ['Caperucita', '¡Uf! ¡Si solo es un búho!', 0.7],
  ['Narradora', '¡Crac! ¡El puente se rompe! ¡Corre, Caperucita, corre!', 0.4],
  ['Caperucita', '¡Ay! ¡Por los pelos!', 1.0],
  ['Narradora', 'Pero Caperucita se agachó, y el lobo pasó por encima. ¡Pumba!', 0.6],
  ['Narradora', '¡Corre, escóndete! ¡Que no te vea!', 0.5],
  ['Lobo', '¿Dónde estás, bonita? Sal, que no te haré nada.', 0.6],
  ['Narradora', 'Cuando el lobo no mire, toca otro escondite. Y si se gira, ¡quieta!', 0.5],
  ['Lobo', 'Mmm... Huelo a pan. Y a miel.', 0.7],
  ['Narradora', 'La puerta ya estaba muy cerca. Pero una pluma bajaba, y bajaba, y bajaba...', 0.6],
  ['Caperucita', 'A... a... ¡achís!', 0.4],
  ['Lobo', '¡Te encontré!', 0.6],
  ['Narradora', 'Dentro de la barriga estaba todo muy, muy oscuro.', 0.7],
  ['Caperucita', '¿Hola? ¿Hay alguien?', 0.7],
  ['Narradora', 'En la cesta se había colado una luciérnaga. Llévala con el dedo, y busca a la abuelita.', 0.6],
  ['Abuela', '¡Caperucita! ¡Estoy aquí!', 0.6],
  ['Abuela', '¡Mira cuántas cosas se ha comido este lobo!', 0.7],
  ['Caperucita', '¡Vamos a hacer mucho ruido, para que nos oigan!', 0.6],
  ['Narradora', 'Escucha a la abuelita. Y ahora, toca tú igual.', 0.5],
  ['Lobo', '¡Hip! ¡Hip!', 0.5],
  ['Narradora', 'Al lobo le entró hipo. ¡Y dentro, todo daba botes!', 0.7],
  ['Narradora', 'Y fuera, en el bosque, alguien oyó los golpes...', 1.1],
];

const CERDITOS = [
  ['Narradora', 'Había una vez tres cerditos que vivían con su mamá: el pequeño, el mediano y el mayor.', 0.6],
  ['Narradora', 'Un día, llegó la hora de hacer cada uno su propia casa.', 0.6],
  ['Mamá', 'Haced una casa muy fuerte. ¡Y cuidado con el lobo!', 0.7],
  ['Narradora', 'Dale a cada uno su bolsa: la pequeña, la mediana y la grande.', 0.8],
  ['Mayor', '¡Adiós, mamá! ¡Tendremos cuidado!', 0.9],
  ['Narradora', 'El cerdito pequeño solo pensaba en jugar. Hizo su casa de paja, porque era lo más rápido.', 0.6],
  ['Narradora', 'Ayúdale tú. Pon la paja en la casa.', 0.8],
  ['Pequeño', '¡Ya está! ¡Qué fácil! ¡Me voy a jugar!', 0.9],
  ['Narradora', 'El mediano hizo su casa de madera. Tardó un poco más, pero no mucho.', 0.6],
  ['Narradora', 'Toca los clavos con el martillo. Toc, toc, toc.', 0.8],
  ['Mediano', '¡Terminada! ¡Espérame, hermanito, que voy a jugar!', 0.9],
  ['Narradora', 'El mayor hizo su casa de ladrillos. Trabajó un día, y otro día, y otro más.', 0.6],
  ['Mediano', '¡Ven a jugar! ¡Tardas mucho!', 0.6],
  ['Mayor', 'Primero voy a terminar mi casa. ¡Quiero que sea muy fuerte!', 0.6],
  ['Narradora', 'Ponle tú los ladrillos que faltan. Vamos a contar hasta ocho.', 0.8],
  ['Narradora', 'Pero, entre los árboles, alguien los estaba mirando...', 1.2],
  ['Narradora', '¡Era el lobo! Y tenía muchísima hambre.', 0.7],
  ['Lobo', 'Cerdito, cerdito, ¡déjame entrar!', 0.8],
  ['Pequeño', '¡No, no y no! ¡No te voy a abrir!', 0.7],
  ['Lobo', 'Pues soplaré, y soplaré, ¡y tu casa tiraré!', 0.8],
  ['Narradora', 'El lobo cogió aire. Tócale la barriga, y verás.', 0.6],
  ['Narradora', '¡Fuuuuu! ¡La casa de paja salió volando!', 0.9],
  ['Narradora', 'Y el cerdito pequeño corrió, y corrió, a casa de su hermano.', 1],
  ['Narradora', '¡Que viene el lobo! Deprisa, cierra las ventanas.', 0.7],
  ['Lobo', 'Cerditos, cerditos, ¡dejadme entrar!', 0.7],
  ['Mediano', '¡No, no y no! ¡No te vamos a abrir!', 0.6],
  ['Lobo', 'Pues soplaré, y soplaré, ¡y vuestra casa tiraré!', 0.6],
  ['Narradora', 'Sopló una vez, y la casa tembló. Sopló otra vez, y...', 0.2],
  ['Narradora', '¡Cataplum! ¡La casa de madera se cayó!', 1],
  ['Narradora', '¡Corred, cerditos, corred! Llévalos por el camino, hasta la casa de ladrillos.', 0.6],
  ['Pequeño', '¡Abre, hermano, abre! ¡Que nos come el lobo!', 0.6],
  ['Mayor', '¡Entrad, deprisa! Aquí no os pasará nada.', 0.6],
  ['Narradora', 'Y la puerta se cerró. ¡Pum!', 0.9],
  ['Lobo', 'Pues soplaré, y soplaré, ¡y esta casa también la tiraré!', 0.7],
  ['Narradora', 'Ayúdale a coger aire. ¡A ver qué pasa!', 0.6],
  ['Narradora', 'Sopló, y sopló, y volvió a soplar. Pero la casa no se movió ni un poquito.', 0.8],
  ['Narradora', 'El lobo se puso rojo, como un tomate. ¡Ya no le quedaba aire!', 0.9],
  ['Lobo', 'Pues entraré... por la chimenea.', 1],
  ['Mediano', '¡Está en el tejado! ¿Qué hacemos?', 0.6],
  ['Mayor', 'Tengo una idea. ¡Vamos a hacer sopa!', 0.7],
  ['Narradora', 'Echa tú las verduras en la olla: la zanahoria, la patata y la calabaza.', 0.8],
  ['Narradora', 'El lobo bajaba, muy despacito, por la chimenea. Y entonces...', 0.5],
  ['Narradora', '¡Chof! ¡Se cayó de culo en la sopa!', 0.9],
  ['Lobo', '¡Ay, ay, ay! ¡Cómo quema mi cola!', 0.8],
  ['Narradora', 'Salió corriendo, muy lejos, muy lejos, y nunca más volvió.', 1.1],
  ['Pequeño', '¡Gracias, hermano! ¡Tu casa es la más fuerte del mundo!', 0.6],
  ['Mayor', 'Ahora es la casa de los tres.', 0.6],
  ['Narradora', '¡Vamos a hacer una fiesta! Enciende tú los farolillos.', 0.6],
  ['Narradora', 'Mamá vino a verlos, y todos bailaron hasta muy tarde.', 0.9],
  ['Narradora', 'Y colorín, colorado, este cuento se ha acabado.', 0.6],
  ['Narradora', '¡Uno!', 0.2],
  ['Narradora', '¡Dos!', 0.2],
  ['Narradora', '¡Tres!', 0.2],
  ['Narradora', '¡Cuatro!', 0.2],
  ['Narradora', '¡Cinco!', 0.2],
  ['Narradora', '¡Seis!', 0.2],
  ['Narradora', '¡Siete!', 0.2],
  ['Narradora', '¡Y ocho!', 0.2],
  // Desde aquí, las de cuando se alargó (59-92)
  ['Mayor', '¿Habéis oído eso? Hay alguien en el bosque.', 0.6],
  ['Narradora', 'Mueve el catalejo con el dedo, y busca entre los árboles.', 0.6],
  ['Mediano', '¡Una oreja! Ah, no. Es un conejo.', 0.5],
  ['Pequeño', '¡Unos ojos! Ah, no. Es un búho.', 0.5],
  ['Narradora', 'Pero, detrás de un árbol, asomaba un rabo largo y gris...', 0.5],
  ['Mayor', '¡Aaah! ¡Nos está mirando!', 0.6],
  ['Narradora', 'Y cada uno corrió a esconderse en su casa.', 0.9],
  ['Narradora', 'Pero en el camino había un río. ¡Y el lobo venía detrás!', 0.6],
  ['Narradora', 'Toca una tortuga cuando esté arriba. ¡Deprisa, que se hunden!', 0.5],
  ['Pequeño', '¡Perdón, señora tortuga!', 0.4],
  ['Lobo', '¡Espera, que voy yo!', 0.5],
  ['Narradora', 'Pero las tortugas se escondieron en el agua. ¡Chof!', 0.5],
  ['Lobo', '¡Brrr! ¡Qué fría!', 0.8],
  ['Lobo', '¡Da igual! ¡Ya saldréis de casa!', 0.8],
  ['Narradora', 'A la mañana siguiente, el mayor subió al manzano, a coger manzanas.', 0.6],
  ['Lobo', '¡Buenos días, cerdito! ¿Me das una manzana?', 0.6],
  ['Mayor', 'Claro que sí. ¡Allá va!', 0.5],
  ['Narradora', 'Tira de la manzana hacia atrás, apunta, ¡y suéltala!', 0.6],
  ['Lobo', '¡Ay! ¡Mi nariz!', 0.5],
  ['Narradora', 'Y la última la tiró tan lejos, tan lejos, que el lobo fue corriendo a buscarla.', 0.8],
  ['Narradora', 'Otro día, los tres fueron al mercado, y compraron un barril.', 0.6],
  ['Pequeño', '¡El lobo está en el camino! ¿Cómo volvemos a casa?', 0.6],
  ['Mayor', '¡Dentro del barril! ¡Agarraos fuerte!', 0.5],
  ['Narradora', 'Lleva el barril con el dedo. ¡Cuidado con las piedras!', 0.5],
  ['Lobo', '¿Qué es ese ruido?', 0.3],
  ['Los tres', '¡Cuidadooo!', 0.3],
  ['Narradora', '¡Pumba! El lobo salió volando por los aires.', 0.8],
  ['Narradora', 'Esa noche, el lobo quiso entrar sin hacer ruido.', 0.6],
  ['Mediano', '¡Chist! ¿Habéis oído?', 0.6],
  ['Narradora', 'Escucha muy bien, y toca donde suene.', 0.6],
  ['Lobo', '¡Ay, mis dedos!', 0.6],
  ['Narradora', '¡Mira, su cola! Tira fuerte de ella, ¡y suéltala!', 0.6],
  ['Lobo', '¡Auuu!', 0.7],
  ['Narradora', '¡Sopla tú también, muy fuerte!', 0.2],
  ['Lobo', '¡Cerditos, cerditos! ¡Salid de ahí, que os voy a comer!', 0.5],
  ['Mayor', '¡No, no y no! ¡De aquí no salimos!', 0.5],
  ['Lobo', '¡Auuu! ¡Que me cuezo! ¡Que me cuezo!', 0.3],
  ['Narradora', 'Saltó tan alto, que se dio un coscorrón en la chimenea. ¡Y volvió a caer, de cabeza!', 0.4],
  ['Lobo', '¡Ay, ay, ay! ¡Me duele todo!', 0.5],
];

const GATO = [
  ['Narradora', 'Había una vez un chico que se llamaba Juan. Era muy pobre, y solo tenía un gato.', 0.7],
  ['Juan', 'Solo nos queda un pan, gatito. Pero lo vamos a compartir.', 0.7],
  ['Narradora', 'Parte tú el pan. La mitad para Juan, y la otra mitad para el gato.', 0.7],
  ['Gato', 'Miau. Tú me has cuidado a mí. ¡Ahora te ayudaré yo!', 0.7],
  ['Juan', '¡Pero si sabes hablar!', 0.7],
  ['Gato', 'Solo necesito un saco y unas botas.', 0.7],
  ['Narradora', 'Viste tú al gato: primero las botas, luego la capa, y después el sombrero.', 0.7],
  ['Gato', '¡Qué guapo estoy! ¡Miau!', 0.7],
  ['Narradora', 'Y desde aquel día, todos lo llamaron el gato con botas.', 0.7],
  ['Narradora', 'El gato quería hacer un regalo a la princesa. Y se fue al bosque.', 0.7],
  ['Narradora', 'Los conejos tenían un poco de miedo. Ponles zanahorias, muy despacito.', 0.7],
  ['Narradora', 'Se asomó un conejo. Y otro. Y otro más...', 0.7],
  ['Gato', 'Tranquilos, amigos. Nadie os hará daño. ¿Queréis vivir en un jardín muy grande?', 0.7],
  ['Narradora', 'Y los conejos entraron en el saco, tan contentos.', 0.7],
  ['Gato', 'Majestad, traigo un regalo de mi amo, el marqués de Carabás.', 0.7],
  ['Narradora', 'Pero eso no era verdad. ¡Su amo era Juan, y no era ningún marqués!', 0.7],
  ['Narradora', 'Toca el saco, y verás. Vamos a contar hasta seis.', 0.7],
  ['Princesa', '¡Conejitos! ¡Los cuidaré muy bien! ¡Muchas gracias!', 0.7],
  ['Rey', 'Dile a tu amo que quiero conocerlo.', 0.7],
  ['Narradora', 'Otro día, Juan estaba pescando en el río. Se resbaló, y... ¡chof!', 0.7],
  ['Gato', '¡Socorro! ¡Ayuda! ¡El marqués de Carabás se ha caído al río!', 0.7],
  ['Princesa', '¡Parad la carroza! ¡Hay que ayudarlo!', 0.7],
  ['Narradora', 'Tira tú de la cuerda. ¡Un poco más! ¡Todos juntos!', 0.7],
  ['Juan', '¡Achís! ¡Gracias a todos! Yo solo no podía salir.', 0.7],
  ['Rey', 'Traed ropa seca para el señor marqués.', 0.7],
  ['Narradora', 'Vístelo tú: la chaqueta, los zapatos y el sombrero.', 0.7],
  ['Narradora', 'Juan estaba muy elegante. Pero también estaba muy callado.', 0.7],
  ['Juan', 'Tengo que decir la verdad. Yo no soy un marqués. Soy Juan, y vivo en un molino.', 0.7],
  ['Gato', 'La culpa es mía. Me lo inventé yo. Lo siento mucho.', 0.7],
  ['Princesa', 'Gracias por decir la verdad. ¡A mí me gusta Juan! ¿Vienes a pasear?', 0.7],
  ['Narradora', 'Lleva la carroza por el camino. ¡Arre, caballitos!', 0.7],
  ['Narradora', 'Una mujer estaba llorando. Sécale las lágrimas con el pañuelo.', 0.7],
  ['Princesa', '¿Qué te pasa? Cuéntanoslo.', 0.7],
  ['Campesina', 'El ogro se lleva todo nuestro trigo. ¡Y no nos deja nada!', 0.7],
  ['Gato', 'Eso no es justo. ¡Voy a hablar con él!', 0.7],
  ['Gato', 'Uy, qué puerta tan grande. Tengo un poco de miedo.', 0.7],
  ['Narradora', 'Pero respiró hondo, muy hondo, y fue valiente. Llama tú con él. Pom, pom, pom.', 0.7],
  ['Ogro', '¿Quién se atreve a despertarme?', 0.7],
  ['Gato', 'Buenos días, señor ogro. El trigo es de todos. ¿Lo quieres compartir?', 0.7],
  ['Ogro', '¡No, no y no! ¡Todo es mío! ¡Soy el más grande, y sé hacer magia!', 0.7],
  ['Narradora', 'El gato no quería pelear. ¡Tenía una idea! Toca al ogro, y verás.', 0.7],
  ['Narradora', '¡Se convirtió en un león! El gato dio un salto, pero no se marchó.', 0.7],
  ['Narradora', 'Tócalo otra vez. ¡Un elefante! ¡Casi no cabe en el salón!', 0.7],
  ['Gato', 'Muy bien. Pero seguro que no sabes convertirte en algo pequeñito, como un ratón.', 0.7],
  ['Ogro', '¡Claro que sé! ¡Mira!', 0.7],
  ['Narradora', 'Y el ogro grandísimo se convirtió en un ratón chiquitín.', 0.7],
  ['Narradora', 'Quiso volver a ser grande, y no pudo. Así que se escondió en un agujero.', 0.7],
  ['Princesa', '¡Abrid las puertas! ¡Este castillo es de todos!', 0.7],
  ['Narradora', 'Con el trigo hicieron pan, y lo compartieron. Pero alguien estaba solo, en un rincón.', 0.7],
  ['Ogro', 'Perdón. Lo quería todo para mí, y no tenía ningún amigo.', 0.7],
  ['Narradora', '¿Le damos un poquito de pan? Llévaselo tú.', 0.7],
  ['Gato', 'Ven con nosotros. ¡Aquí hay sitio para todos!', 0.7],
  ['Narradora', '¡Y empezó la fiesta! Toca el cielo, y verás.', 0.7],
  ['Juan', 'Gracias, gatito. ¡Eres el mejor amigo del mundo!', 0.7],
  ['Gato', 'Todo empezó con medio pan. ¿Te acuerdas?', 0.7],
  ['Narradora', 'Y colorín, colorado, este cuento se ha acabado.', 0.7],
  ['Narradora', '¡Uno!', 0.2],
  ['Narradora', '¡Dos!', 0.2],
  ['Narradora', '¡Tres!', 0.2],
  ['Narradora', '¡Cuatro!', 0.2],
  ['Narradora', '¡Cinco!', 0.2],
  ['Narradora', '¡Y seis!', 0.2],
  // Las del cuento largo (31 dic. 2026): van al final para no mover las que ya están grabadas
  ['Gato', '¡Eh! ¡Que las botas andan solas!', 0.7],
  ['Narradora', 'Toca una bota, y luego la otra. ¡Vamos a enseñarle a andar!', 0.7],
  ['Juan', '¡Cuidado con la harina!', 0.7],
  ['Gato', '¡Ya son mías! ¡Mirad qué salto!', 0.7],
  ['Gato', '¡Mi sombrero! ¿Quién se lo ha llevado?', 0.7],
  ['Narradora', 'Mira bien las madrigueras. ¡Toca el sombrero cuando asome!', 0.7],
  ['Narradora', 'El gato caminó toda la noche, y al amanecer llegó al palacio.', 0.7],
  ['Guardia', '¡Alto! ¡Aquí no entran gatos con sacos!', 0.7],
  ['Gato', '¿Ah, no? ¡Pues iré por arriba!', 0.7],
  ['Narradora', 'Desliza el dedo hacia arriba, y el gato saltará. ¡Cuidado con las chimeneas!', 0.7],
  ['Gato', '¡Agarraos bien, conejitos!', 0.7],
  ['Narradora', 'Y entró por la ventana, resbalando por una cortina.', 0.7],
  ['Juan', '¡La corriente me lleva! ¡Hay una cascada!', 0.7],
  ['Narradora', 'Pon el dedo en la cuerda, y tira hacia atrás, muy fuerte.', 0.7],
  ['Narradora', '¡Hay ovejas en el camino! Lleva la carroza a un lado y a otro.', 0.7],
  ['Rey', '¡Ay, ay, ay! ¡Mi corona!', 0.7],
  ['Narradora', 'De pronto, una sombra enorme cruzó el campo. Y todos se callaron.', 0.7],
  ['Narradora', '¡El león quiere atraparlo! Toca al gato cuando la lámpara suba, y saltará a la otra.', 0.7],
  ['Gato', '¡No me pillas!', 0.7],
  ['Gato', '¿Y a que no sabes hacer un león con patas de pato?', 0.7],
  ['Ogro', '¡Yo sé hacerlo todo!', 0.7],
  ['Narradora', '¡Qué lío! Pasa el dedo por la cabeza, por la barriga o por las patas, y cámbialas.', 0.7],
  ['Ogro', '¡Uy! ¿Qué me está pasando?', 0.4],
  ['Gato', '¡Ja, ja, ja! ¡Qué bicho tan raro!', 0.4],
  ['Ogro', '¡Basta de risas! ¡Ahora vas a ver!', 0.7],
  ['Narradora', 'Y el ogro se convirtió en un dragón.', 0.7],
  ['Gato', '¡A la torre! ¡Corre!', 0.7],
  ['Narradora', 'Gira la torre con el dedo, para que el gato encuentre la escalera.', 0.7],
  ['Ogro', '¡No te vas a escapar!', 0.7],
  ['Gato', '¡Mi cola! ¡Quema, quema!', 0.7],
  ['Narradora', 'Arriba se acabó la escalera. El dragón abrió la boca, y...', 0.7],
  ['Ogro', '¡Hip! ¡Hip!', 0.4],
  ['Narradora', '¡Le había entrado hipo!', 0.7],
  ['Narradora', 'Al ogro se le había caído una llave. ¡Es la del granero! Gírala con el dedo.', 0.7],
  ['Gato', '¡Cuidado, que sale todo el trigo!', 0.7],
  ['Narradora', 'Da vueltas a la piedra, para hacer harina.', 0.7],
  ['Juan', 'Y ahora, la masa. ¡Aplástala con los dedos!', 0.7],
  ['Narradora', 'Elige una forma para tu pan.', 0.7],
  ['Narradora', 'Escribe encima una letra con el dedo. La que tú quieras.', 0.7],
  ['Juan', '¡Al horno! ¡Mira cómo crece!', 0.7],
  ['Narradora', 'Dibuja en el cielo con el dedo, ¡y el cohete hará tu dibujo!', 0.7],
];

const HANSEL = [
  ['Narradora', 'Había una vez dos hermanos que se llamaban Hansel y Gretel. Vivían con sus papás, junto a un bosque muy grande.', 0.7],
  ['Mamá', 'Hoy vamos todos a por leña. ¡No os alejéis!', 0.7],
  ['Hansel', 'Mira, Gretel. ¡Qué piedras tan bonitas!', 0.7],
  ['Narradora', 'Frótalas con el dedo, y verás cómo brillan. Vamos a guardar diez.', 0.7],
  ['Hansel', 'Iré dejando piedras. Así sabremos volver.', 0.7],
  ['Narradora', 'Buscando leña, bajó la niebla. Y ya no se veía a papá ni a mamá.', 0.7],
  ['Gretel', 'Hansel, ¡nos hemos perdido!', 0.7],
  ['Narradora', 'Aparta las nubes, y deja salir a la luna.', 0.7],
  ['Hansel', '¡Las piedras brillan! ¡Por aquí!', 0.7],
  ['Papá', '¡Hijos míos! ¡Qué susto nos habéis dado!', 0.7],
  ['Narradora', 'Otro día volvieron al bosque. Pero Hansel ya solo tenía una piedra.', 0.7],
  ['Hansel', 'No importa. ¡Dejaré migas de pan!', 0.7],
  ['Narradora', '¡Oh, no! ¡Los pájaros! ¡Espántalos!', 0.7],
  ['Gretel', '¡Fuera! ¡Que no os comáis nuestro camino!', 0.7],
  ['Narradora', 'Pero eran muchos, y tenían mucha hambre. No dejaron ni una miga.', 0.7],
  ['Narradora', 'Y llegó la noche. Una noche negra, negra.', 0.7],
  ['Gretel', 'Dame la mano, Hansel. Yo llevo el farol.', 0.7],
  ['Narradora', 'Llévalos tú. Fíjate bien en lo que hay en cada camino.', 0.7],
  ['Hansel', '¿Qué ha sido ese ruido?', 0.7],
  ['Gretel', '¡Tapa el farol! ¡Chsss!', 0.7],
  ['Papá', '¡Hansel! ¡Gretel! ¿Dónde estáis?', 0.7],
  ['Narradora', 'Sus papás los buscaban. Pero el viento se llevaba sus voces.', 0.7],
  ['Narradora', 'Por la mañana, un pájaro blanco se puso a cantar. Era muy, muy raro.', 0.7],
  ['Gretel', '¡Deja caer azúcar! ¡Vamos detrás!', 0.7],
  ['Narradora', 'Limpia la niebla con la mano. ¿Qué habrá detrás?', 0.7],
  ['Hansel', '¡Una casa! ¡Una casa de dulce!', 0.7],
  ['Narradora', '¡Qué hambre tenían! Arranca un trozo, y pruébalo.', 0.7],
  ['Hansel', '¡El tejado es de galleta!', 0.7],
  ['Gretel', '¡Y la ventana, de caramelo!', 0.7],
  ['Gretel', 'Hansel... Esta galleta está llorando.', 0.7],
  ['Bruja', 'Ñam, ñam, ñam... ¿Quién se come mi casita?', 0.7],
  ['Bruja', '¡Pobrecitos míos! Pasad, pasad. Tengo tortitas con miel.', 0.7],
  ['Narradora', 'Parecía una viejecita muy buena.', 0.7],
  ['Hansel', '¡Qué ricas!', 0.7],
  ['Gretel', 'Hansel... Mira la sombra.', 0.7],
  ['Narradora', 'Mueve la vela. ¿Qué se ve en la pared?', 0.7],
  ['Bruja', '¡Ja, ja, ja! ¡Ya sois míos!', 0.7],
  ['Narradora', '¡Era una bruja! ¡Corre, busca una salida!', 0.7],
  ['Gretel', '¡Está cerrada! ¡Por allí!', 0.7],
  ['Hansel', '¡Gretel! ¡Ayúdame!', 0.7],
  ['Bruja', 'A ti te daré de comer, hasta que estés bien gordito. ¡Y luego, al horno!', 0.7],
  ['Gretel', 'No tengas miedo, Hansel. Te voy a sacar de ahí.', 0.7],
  ['Bruja', '¡Niña! ¡A cocinar! Y no te equivoques.', 0.7],
  ['Narradora', 'Echa en el caldero lo que te pida. ¡Es lo que brilla!', 0.7],
  ['Bruja', 'Primero, una seta.', 0.7],
  ['Bruja', 'Ahora, un calcetín.', 0.7],
  ['Bruja', 'Ahora, un moco de sapo.', 0.7],
  ['Narradora', 'Ahora remueve, remueve, dando vueltas.', 0.7],
  ['Narradora', 'Los ratones querían ayudar. ¡Traían pimienta!', 0.7],
  ['Bruja', '¡Mis gafas! ¡No veo nada!', 0.7],
  ['Bruja', 'A ver, niño. Saca el dedo, que lo toque.', 0.7],
  ['Gretel', 'Hansel, ¡dale el huesito!', 0.7],
  ['Narradora', 'Cuando venga la mano, acerca el hueso. ¡Rápido!', 0.7],
  ['Bruja', '¡Qué flaco! ¡Si es todo hueso!', 0.7],
  ['Bruja', '¡Pues me da igual! ¡Mañana enciendo el horno!', 0.7],
  ['Narradora', 'Aquella noche, la bruja se quedó dormida. ¡Y tenía la llave!', 0.7],
  ['Narradora', 'Muy despacito. Si abre un ojo, ¡no te muevas!', 0.7],
  ['Bruja', 'Mmm... Niños asados... Mmm...', 0.7],
  ['Gretel', '¡Ya la tengo!', 0.7],
  ['Hansel', '¡Lo has conseguido, Gretel!', 0.7],
  ['Bruja', '¿Dónde vais, ratoncitos?', 0.7],
  ['Bruja', '¡Al horno! ¡Mira si ya está caliente!', 0.7],
  ['Gretel', 'Es que no sé cómo se hace. ¿Me lo enseñas?', 0.7],
  ['Bruja', '¡Niña tonta! ¡Se hace así!', 0.7],
  ['Narradora', 'Espera... Espera... ¡Ahora! ¡Empujad!', 0.7],
  ['Bruja', '¡Nooo! ¡Mi hechizo!', 0.7],
  ['Narradora', 'El horno era mágico. ¡Puf! Salió un humo morado, muy morado...', 0.7],
  ['Hansel', '¡Gretel, la casa se mueve!', 0.7],
  ['Narradora', 'Sin la bruja, la casa se deshacía. ¡Corred, corred!', 0.7],
  ['Gretel', '¡Salta, Hansel!', 0.7],
  ['Hansel', '¡Por los pelos! ¡Mira, un cofre!', 0.7],
  ['Gretel', 'Los niños de galleta... ¡son niños de verdad!', 0.7],
  ['Narradora', 'Sigue el dibujo con el dedo, y rompe el hechizo.', 0.7],
  ['Niños', '¡Gracias! ¡Gracias!', 0.7],
  ['Narradora', 'Y el pájaro de azúcar era, en realidad, un cisne grande y blanco.', 0.7],
  ['Bruja', '¡Os vais a enterar! ¡Soy muy mala! ¡Muy mala!', 0.7],
  ['Hansel', '¡Pero si es una galletita!', 0.7],
  ['Narradora', 'El cisne los llevó a todos por el aire. Llévalo tú.', 0.7],
  ['Hansel', '¡Mi piedra brilla! ¡Papá y mamá están cerca!', 0.7],
  ['Gretel', '¡Allí! ¡Los faroles!', 0.7],
  ['Mamá', '¡Hansel! ¡Gretel! ¡No hemos dejado de buscaros!', 0.7],
  ['Gretel', 'Nunca más entraremos en casa de alguien que no conocemos.', 0.7],
  ['Papá', '¡Qué valientes habéis sido los dos!', 0.7],
  ['Narradora', 'Y con el cofre, nunca más les faltó el pan. Ni a ellos, ni a los pájaros.', 0.7],
  ['Narradora', 'Y colorín, colorado, este cuento se ha acabado.', 0.7],
  ['Narradora', '¡Uno!', 0.2],
  ['Narradora', '¡Dos!', 0.2],
  ['Narradora', '¡Tres!', 0.2],
  ['Narradora', '¡Cuatro!', 0.2],
  ['Narradora', '¡Cinco!', 0.2],
  ['Narradora', '¡Seis!', 0.2],
  ['Narradora', '¡Siete!', 0.2],
  ['Narradora', '¡Ocho!', 0.2],
  ['Narradora', '¡Nueve!', 0.2],
  ['Narradora', '¡Y diez!', 0.2],
  // 96-99: tras la primera prueba de la familia, para que se entienda qué hay que hacer y por qué
  ['Narradora', 'Y se fueron todos al bosque. Ayuda a poner los troncos en el trineo.', 0.7],
  ['Narradora', 'La mesa está vacía. Lleva las tortitas a la mesa, una para cada uno.', 0.7],
  ['Narradora', 'La bruja quería comerse a Hansel cuando estuviera gordito. Por eso, cada noche, le tocaba un dedo.', 0.7],
  ['Gretel', 'Sin gafas no ve nada. ¡Creerá que el hueso es tu dedo, y que sigues flaco!', 0.7],
  // 100-108: el gran estornudo, el fuelle y la casa que revienta
  ['Narradora', 'Pon el dedo y no lo sueltes, para que coja mucho aire. Y luego... ¡suéltalo!', 0.7],
  ['Bruja', '¡Aaa... aaaa... aaaaa...!', 0.3],
  ['Bruja', '¡Achís!', 0.7],
  ['Gretel', '¡Se ha agarrado! ¡Corre, Hansel, el fuelle!', 0.7],
  ['Narradora', 'Sube y baja el fuelle, para que el horno se la trague.', 0.7],
  ['Bruja', '¡A mí no! ¡Que yo soy la cocinera!', 0.7],
  ['Hansel', '¡Mira, Gretel! ¡Una cuerda de regaliz!', 0.7],
  ['Narradora', 'Tira de la cuerda, con todas tus fuerzas. ¡A ver qué pasa!', 0.7],
  ['Gretel', '¡Se hincha! ¡Se hincha! ¡Corre!', 0.7],
  ['Narradora', 'Era una casa de dulce, enterita. Y en la valla había cinco galletas.', 0.7],
  ['Bruja', '¡Mi horno mágico te convertirá en galleta! ¡Y luego, te comeré de un bocado!', 0.7],
  ['Gretel', '¡Las galletas de la valla! ¿También eran niños?', 0.7],
  ['Narradora', 'Toca a la familia, para que eche migas a los pájaros.', 0.7],
  ['Bruja', 'Ahora, un ojo de caramelo.', 0.7],
  ['Bruja', '¡Y otro calcetín, que huela bien mal!', 0.7],
];

export const CUENTOS = [
  { id: 'caperucita', nombre: 'Caperucita Roja', frases: CAPERUCITA, escenas: 15, minis: 8, modulo: () => import('../ui/cuentos/caperucita.js'),
    solas: [55, 56, 57, 58, 59, 60, 69, 72, 80, 81, 89, 90], // las que siguen solas aunque lea ella: se dicen mientras juega (contar las piedras, correr por el puente…)
    cajas: 'cajas-2.json', pagina: 'pagina-', // se alargó ya publicado: en la tablet siguen guardados los de antes, con el otro nombre
    antes: { escenas: 10, ahora: [[0], [1], [2], [3], [5], [6], [8], [9, 11], [13], [14]] }, // dónde ha quedado cada escena de cuando tenía diez
    iconos: ['mini-1', 'mini-6', 'mini-8', 'cara-lobo', 'cara-abuela', 'cara-caperucita'], // los de los dos juegos del final
    caras: { Caperucita: 'caperucita', Mamá: 'mama', Abuela: 'abuela', Lobo: 'lobo', Cazador: 'cazador' },
    pegatinas: ['Caperucita Roja', 'Caperucita y la abuelita', 'el cazador valiente'], dibujosPeg: ['peg-1', 'peg-2b', 'peg-3'] },
  { id: 'cerditos', nombre: 'Los tres cerditos', frases: CERDITOS, escenas: 15, minis: 8, modulo: () => import('../ui/cuentos/cerditos.js'),
    solas: [51, 52, 53, 54, 55, 56, 57, 58, 61, 62, 68, 69, 70, 77, 83, 84, 85, 89, 91, 92, 95, 96, 97], // contar los ladrillos, y las que se dicen mientras juega
    cajas: 'cajas-2.json', pagina: 'pagina-', // se alargó ya publicado: en la tablet siguen guardados los de antes, con el otro nombre
    antes: { escenas: 10, ahora: [[0], [1], [2], [3], [5], [7], [8], [9], [13], [14]] }, // dónde ha quedado cada escena de cuando tenía diez
    iconos: ['mini-1', 'mini-4', 'mini-8', 'cara-lobo', 'cara-pequeno', 'cara-mayor'],
    caras: { Pequeño: 'pequeno', Mediano: 'mediano', Mayor: 'mayor', Mamá: 'mama', Lobo: 'lobo' },
    pegatinas: ['el cerdito pequeño', 'el cerdito mediano', 'el cerdito mayor'] },
  { id: 'gato', nombre: 'El gato con botas', frases: GATO, escenas: 15, minis: 8, modulo: () => import('../ui/cuentos/gato.js'),
    solas: [23, 31, 57, 58, 59, 60, 61, 62, 65, 73, 77, 78, 81, 85, 86, 91, 92, 97], // contar los conejos, y las que se dicen mientras juega
    cajas: 'cajas-2.json', pagina: 'pagina-', // se alargó ya publicado, como los otros
    antes: { escenas: 10, ahora: [[0], [1], [2], [4], [5], [6], [7], [8], [9, 12], [14]] },
    iconos: ['mini-1', 'mini-3', 'mini-8', 'cara-ogro', 'cara-gato', 'cara-juan'],
    caras: { Gato: 'gato', Juan: 'juan', Princesa: 'princesa', Campesina: 'campesina', Ogro: 'ogro', Guardia: 'guardia' },
    pegatinas: ['el gato con botas', 'Juan y la princesa', 'el ratoncito'] },
  { id: 'hansel', nombre: 'Hansel y Gretel', frases: HANSEL, escenas: 15, minis: 8, modulo: () => import('../ui/cuentos/hansel.js'),
    solas: [14, 20, 33, 36, 38, 39, 45, 46, 47, 48, 50, 51, 52, 53, 57, 58, 65, 66, 69, 70, 73, 75, 78, 79, 80, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 99, 101, 102, 104, 105, 107, 108, 113, 114], // las que se dicen mientras juega
    iconos: ['mini-3', 'mini-4', 'mini-8', 'cara-bruja', 'cara-hansel', 'cara-gretel'],
    caras: { Hansel: 'hansel', Gretel: 'gretel', Mamá: 'mama', Papá: 'papa', Bruja: 'bruja', Niños: 'ninos' },
    pegatinas: ['Hansel y Gretel', 'el cisne blanco', 'la brujita de galleta'] },
];
/** Cuentos a medio montar: se pueden abrir por su id (pruebas), pero no salen en la librería, ni en el álbum, ni se publican sus archivos. Al acabar, su entrada pasa a CUENTOS. */
export const EN_OBRAS = [];
/** Miniatura de la página `n` (desde 1). */
export const archivoPagina = (cuento, n) => `${cuento.pagina || 'pag-'}${n}`;
/** Archivo de la pegatina `i` (desde 0). Si se corrige una ya publicada, cambia de nombre: la vieja sigue guardada en la tablet. */
export const archivoPeg = (cuento, i) => cuento.dibujosPeg?.[i] ?? `peg-${i + 1}`;
/**
 * Pegatinas de los cuentos: la primera, al contarlo entero; la segunda y la tercera, al contarlo otra vez. Son sus propios personajes (cuentos/<id>/peg-<n>.webp, tools/cuentos/pegatinas.py). No se
 * guardan aparte: salen de las veces que lo ha acabado (`estado/cuentos`), así que cuentan también las de antes. No cambies su orden.
 */
export const PAGINA_CUENTOS = { id: 'cuentos', icono: '📚', titulo: 'Mis cuentos',
  pegatinas: CUENTOS.flatMap((c) => c.pegatinas.map((nombre, i) => ({ id: `cuento-${c.id}-${i + 1}`, emoji: '📖', nombre, pagina: 'cuentos', imagen: `cuentos/${c.id}/${archivoPeg(c, i)}.webp` }))) };
/** La que se gana al acabar el cuento por vez número `veces` (null si ya las tiene todas). */
export const pegatinaDeCuento = (cuento, veces) => (veces >= 1 && PAGINA_CUENTOS.pegatinas.find((x) => x.id === `cuento-${cuento.id}-${veces}`)) || null;
export const pegatinasDeCuentos = async () => (await Promise.all(CUENTOS.map(async (c) => { const { veces } = await leerCuento(c); return c.pegatinas.map((_, i) => pegatinaDeCuento(c, i + 1)).slice(0, veces); }))).flat();
export const cuentoPorId = (id) => [...CUENTOS, ...EN_OBRAS].find((c) => c.id === id);

/** { 1: { q, t, p }, … }, como las usa el motor. */
export const frasesDe = (cuento) => Object.fromEntries(cuento.frases.map(([q, t, p], i) => [i + 1, { q, t, p, sola: cuento.solas.includes(i + 1) }]));

/** La palabra sin signos («¡Ñam!» → «ñam»): es lo que se oye al tocarla. */
export const palabraLimpia = (p) => p.toLowerCase().replace(/[^\p{L}\d]+/gu, '');
/** Todas las palabras del cuento, sin repetir (se graban sueltas, para poder tocarlas al leer). */
export const palabrasDe = (cuento) => [...new Set(cuento.frases.flatMap(([, t]) => t.split(/[^\p{L}\d]+/u).map(palabraLimpia)).filter(Boolean))].sort();

export const FRASES_CUENTOS = {
  libreria: '¿Qué cuento quieres?',
  hola: 'Toca la oreja para escuchar el cuento, o el libro para leerlo.',
  seguir: 'Seguimos por donde lo dejamos.',
  final: '¡Qué bien contado! ¿Quieres jugar con el cuento?',
  escuchar: 'Escuchar',
  leer: 'Leer',
  paginas: '¿Qué página quieres?',
  faltan: 'Te quedan páginas por descubrir. ¡Toca una que brille!',
  pegatina: '¡Una pegatina del cuento para tu álbum!',
  ordenar: '¿Qué pasó primero? Toca los dibujos en orden.',
  ordenarCasi: 'Casi. Eso pasó un poco después.',
  ordenarBien: '¡Muy bien! Así fue el cuento.',
  quien: '¿Quién lo dijo? Escucha y toca.',
  quienCasi: 'Casi. Escucha otra vez.',
  quienBien: '¡Has reconocido todas las voces!',
  fallo: 'El cuento no se ha podido abrir. La primera vez hace falta internet.',
};
export const frasesCuentos = () => [...CUENTOS.map((c) => c.nombre), ...Object.values(FRASES_CUENTOS), ...CUENTOS.flatMap((c) => Object.keys(c.caras)), ...CUENTOS.flatMap(palabrasDe)];

// --- Dónde se quedó: { <id>: { escena (la que toca, desde 0), veces (entero), vistas (las ya contadas de esta vez) } }
// Se puede ir a cualquier página; el cuento cuenta como acabado cuando se han visto todas, en el orden que sea.
function limpio(cuento, g) {
  const { antes } = cuento, total = antes ? { total: cuento.escenas } : {}; // un cuento que se ha alargado apunta con cuántas escenas se guardó
  if (antes && g && g.total !== cuento.escenas) {
    const vistas = (Array.isArray(g.vistas) ? g.vistas : Array.from({ length: Math.min(antes.escenas, Number(g.escena) || 0) }, (_, n) => n)).flatMap((n) => antes.ahora[n] || []);
    g = { ...g, escena: antes.ahora[g.escena]?.[0], vistas };
  }
  const escena = Math.min(cuento.escenas - 1, Math.max(0, Math.floor(Number(g?.escena)) || 0));
  const vistas = Array.isArray(g?.vistas) ? [...new Set(g.vistas)].filter((n) => Number.isInteger(n) && n >= 0 && n < cuento.escenas).sort((a, b) => a - b)
    : Array.from({ length: escena }, (_, n) => n); // guardado antes de poder ir a una página: vio las anteriores
  return { escena, veces: Math.max(0, Math.floor(Number(g?.veces)) || 0), vistas, ...total };
}
export const leerCuento = async (cuento) => limpio(cuento, (await bd.leer('estado', 'cuentos'))?.[cuento.id]);
/** Apunta que la escena `n` (desde 0) ha acabado: toca la siguiente y, si ya las ha visto todas, un cuento entero más. Devuelve cómo queda. */
export function avanzar(cuento, e, n) {
  const vistas = [...new Set([...e.vistas, n])].sort((a, b) => a - b), escena = (n + 1) % cuento.escenas;
  return vistas.length >= cuento.escenas ? { escena, veces: e.veces + 1, vistas: [] } : { ...e, escena, vistas };
}
export const guardarCuento = (cuento, cambio) => bd.enSerie('cuentos', async () => {
  const todos = (await bd.leer('estado', 'cuentos')) || {}, nuevo = limpio(cuento, cambio(limpio(cuento, todos[cuento.id])));
  await bd.escribir('estado', { ...todos, [cuento.id]: nuevo }, 'cuentos');
  return nuevo;
});

// --- Juegos del final
/** Ordenar: `cuantas` láminas del cuento. `orden`, como pasaron; `mesa`, revueltas (nunca ya en orden). */
export function retoOrdenar(cuento, cuantas, azar = Math.random) {
  const orden = barajarCon(Array.from({ length: cuento.minis }, (_, i) => i + 1), azar).slice(0, cuantas).sort((a, b) => a - b);
  let mesa = barajarCon(orden, azar);
  if (mesa.every((x, i) => x === orden[i])) mesa = [...orden.slice(1), orden[0]];
  return { orden, mesa };
}
/** ¿Quién lo dijo?: frases de personajes distintos mientras se pueda, cada una con tres caras (la buena, una vez). */
export function retoQuien(cuento, cuantas, azar = Math.random) {
  const quienes = Object.keys(cuento.caras), usadas = new Set(), preguntas = [];
  while (preguntas.length < cuantas) {
    for (const q of barajarCon(quienes, azar)) {
      if (preguntas.length >= cuantas) break;
      const libres = cuento.frases.map(([w], i) => [w, i + 1]).filter(([w, n]) => w === q && !usadas.has(n));
      if (!libres.length) continue;
      const n = libres[Math.floor(azar() * libres.length)][1];
      usadas.add(n);
      preguntas.push({ frase: n, quien: q, caras: barajarCon([q, ...barajarCon(quienes.filter((x) => x !== q), azar).slice(0, 2)], azar) });
    }
  }
  return preguntas;
}

// --- Lo descargado: láminas y voz de la app (caché `CUENTOS` de sw.js). Se puede borrar para liberar sitio; al abrir el cuento se vuelve a descargar.
const CACHE_CUENTOS = /^estrellitas-cuentos-\d+$/;
const delCuento = (cuento, url) => { const m = new URL(url).pathname.match(/\/cuentos\/([^/]+)\/(.+)$/); return m?.[1] === cuento.id && !/^(tapa|peg-)/.test(m[2]); }; // la portada y las pegatinas se quedan: pesan poco y se ven fuera del cuento
const cachesCuentos = async () => (globalThis.caches ? Promise.all((await caches.keys()).filter((n) => CACHE_CUENTOS.test(n)).map((n) => caches.open(n))) : []);
/** Bytes que ocupa cada cuento descargado: [{ cuento, bytes }], solo los que ocupan algo. */
export async function cuentosDescargados() {
  const cs = await cachesCuentos(), pesos = new Map();
  for (const c of cs) for (const r of await c.keys()) {
    const cuento = CUENTOS.find((x) => delCuento(x, r.url));
    if (!cuento) continue;
    const res = await c.match(r), bytes = Number(res?.headers.get('content-length')) || (await res?.blob())?.size || 0;
    pesos.set(cuento, (pesos.get(cuento) || 0) + bytes);
  }
  return CUENTOS.filter((c) => pesos.has(c)).map((cuento) => ({ cuento, bytes: pesos.get(cuento) }));
}
/** Borra lo descargado de un cuento. No toca por dónde iba, sus pegatinas ni la voz de la familia. */
export async function borrarDescarga(cuento) {
  for (const c of await cachesCuentos()) await Promise.all((await c.keys()).filter((r) => delCuento(cuento, r.url)).map((r) => c.delete(r)));
}

// --- La voz de la familia (se queda en la tablet, como las fotos)
export const PREFIJO_VOZ = 'voz/';
export const claveVoz = (cuento, n) => `${PREFIJO_VOZ}${cuento.id}/${n}`;
/** Número de la frase según el nombre del archivo («7.m4a», «frase 07.mp3»); null si no lo dice claro. */
export function fraseDeArchivo(cuento, nombre) {
  const numeros = nombre.replace(/\.[a-z0-9]{2,4}$/i, '').match(/\d+/g) || [], n = Number(numeros[0]);
  return numeros.length === 1 && n >= 1 && n <= cuento.frases.length ? n : null;
}
export const vocesDe = async (cuento) => new Map((await bd.leerVarios('imagenes', cuento.frases.map((_, i) => claveVoz(cuento, i + 1)))).filter((r) => r?.blob).map((r) => [Number(r.clave.split('/').pop()), r.blob]));
export const guardarVoz = (cuento, n, blob) => bd.escribir('imagenes', { clave: claveVoz(cuento, n), blob, fecha: new Date().toISOString() });
export const borrarVoz = (cuento, n) => bd.borrar('imagenes', claveVoz(cuento, n));
