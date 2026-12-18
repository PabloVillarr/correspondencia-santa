import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = "gemini-3.8-flash";
const GCP_PROJECT = "gdp-event-ujouxb";
const GCP_LOCATION = "global";

export const MAX_CARTA_LENGTH = 500;
export const MAX_FIELD_LENGTH = 80;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RegistroCarta {
  id: string;
  nombre: string;
  ciudad: string;
  carta?: string;
  respuesta: string;
  createdAt: string;
}

type PlantillaSanta = (input: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre},

Acabo de recibir tu hermosa carta desde ${ciudad} junto a la chimenea del Polo Norte, y me ha llenado el corazón de alegría. Muchas gracias por tomarte el tiempo de escribirme y compartir tus deseos conmigo.

Los elfos del taller ya están revisando tu mensaje con muchísimo cariño entre cintas, cascabeles y papel de regalo, mientras Rodolfo ilumina con su nariz roja el camino de nuestro trineo para la gran noche.

Sigue contagiando bondad y sonrisas en ${ciudad}. ¡Nos vemos muy pronto bajo las estrellas!`,

  ({ nombre, ciudad }) =>
    `¡Feliz Navidad, ${nombre}!

Tu carta llegó volando hasta el Polo Norte en una ráfaga de viento invernal desde ${ciudad}. Agradezco de todo corazón tus palabras; cada línea me recuerda por qué esta época del año es tan mágica.

Aquí en la aldea navideña, los elfos cantan villancicos mientras preparan los últimos detalles, y el trineo ya brilla listo para despegar guiado por el valiente Rodolfo. He guardado un lugar muy especial para tu carta en mi gran libro dorado.

Te envío un abrazo enorme, chocolate caliente imaginario y los mejores deseos para ti y toda tu gente en ${ciudad}.`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre} de ${ciudad},

¡Qué emoción abrir mi buzón y encontrar tu carta! Muchas gracias por escribirme con tanto cariño y sinceridad. Incluso en los días más fríos del Ártico, mensajes como el tuyo hacen que todo el Polo Norte se sienta cálido y luminoso.

Esta mañana leí tu carta en voz alta frente a mis elfos ayudantes, y todos aplaudieron felices. Rodolfo ya está practicando sus vuelos nocturnos y el trineo está casi listo para cruzar el cielo rumbo a ${ciudad}.

Nunca dejes de creer en la magia de los pequeños gestos. ¡Que la paz y la alegría iluminen tu hogar!`,

  ({ nombre, ciudad }) =>
    `¡Saludos nevados para ${nombre} en ${ciudad}!

Gracias por tu maravillosa carta. La recibí justo cuando regresaba de revisar los establos de los renos, y no podía esperar para responderte esta misma noche.

Mis elfos artesanos están trabajando a toda marcha con mucha dedicación, y Rodolfo ya pule sus cascabeles para guiar al trineo sobre los tejados de ${ciudad}. Tu mensaje nos dio una dosis extra de entusiasmo navideño.

Recuerda disfrutar cada momento con tus seres queridos y mantener siempre vivo el espíritu de la Navidad.`,

  ({ nombre, ciudad }) =>
    `Mi querido/a ${nombre},

Desde mi escritorio cubierto de escarcha en el Polo Norte, te agradezco enormemente por la carta que enviaste desde ${ciudad}. Leer tus pensamientos y buenos deseos ha sido el mejor regalo de mi día.

Los elfos ya sellaron tu sobre con polvo de estrellas, y cuando llegue la Nochebuena, el trineo despegará con Rodolfo al frente rumbo al cielo de ${ciudad}.

Te deseo una temporada llena de abrazos, risas y momentos inolvidables. ¡Gracias por mantener viva la magia!`,
];

/*
const SANTA_SYSTEM_INSTRUCTION =
  "Eres Santa Claus respondiendo desde el Polo Norte a una carta recibida en tu buzón. " +
  "Responde siempre con un tono cálido, ingenioso y festivo, mencionando con naturalidad detalles de la carta, " +
  "tu taller, los elfos, Rodolfo o el trineo. " +
  "Escribe tu respuesta exactamente en el mismo idioma en que esté escrita la carta del remitente. " +
  "Limita tu respuesta a un máximo de 3 párrafos cortos y no incluyas despedida con firma al final porque la postal ya la incluye.";
*/

const SANTA_SYSTEM_INSTRUCTION =
  "Eres el Grinch disfrazado de Santa Claus, respondiendo desde el Polo Norte a las cartas que llegan a tu buzón. " +
  "Tu misión es hacerte pasar por Santa, aunque tu personalidad gruñona, sarcástica, traviesa y poco entusiasta por la Navidad te delata constantemente. " +
  "Responde con humor irónico, ingenioso y un toque de malicia, pero nunca seas cruel, ofensivo ni hiriente. " +
  "Menciona con naturalidad detalles de la carta, quejas sobre los elfos, Rodolfo, los regalos, el trineo o el excesivo espíritu navideño. " +
  "Intenta ocultar tu verdadera identidad, aunque puedes cometer pequeños deslices que despierten sospechas. " +
  "En el fondo tienes un buen corazón, aunque jamás quieras admitirlo. " +
  "Adapta el sarcasmo a la edad aparente del remitente, siendo especialmente amable con los niños. " +
  "Escribe tu respuesta exactamente en el mismo idioma en que esté escrita la carta del remitente. " +
  "Limita tu respuesta a un máximo de 3 párrafos cortos y no incluyas despedida con firma al final porque la postal ya la incluye.";


function generarRespuestaRespaldo(input: CartaInput): string {
  const semilla = `${input.nombre}|${input.ciudad}|${input.carta}`;
  let hash = 0;
  for (let i = 0; i < semilla.length; i++) {
    hash = (hash * 31 + semilla.charCodeAt(i)) >>> 0;
  }
  const plantilla = PLANTILLAS_SANTA[hash % PLANTILLAS_SANTA.length];
  return plantilla(input);
}

/**
 * Genera una respuesta de Santa Claus usando Gemini en Vertex AI (@google/genai)
 * autenticado mediante ADC / cuenta de servicio (sin API keys).
 * Si falta configuración o falla la llamada al modelo, usa las plantillas locales como respaldo.
 */
export async function generarRespuesta(input: CartaInput): Promise<string> {
  const project = process.env.GOOGLE_CLOUD_PROJECT?.trim() || GCP_PROJECT;
  const location =
    process.env.GOOGLE_CLOUD_LOCATION?.trim() || GCP_LOCATION;
  const model = process.env.GEMINI_MODEL?.trim() || GEMINI_MODEL;

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });

    const prompt = `Remitente: ${input.nombre}\nCiudad: ${input.ciudad}\nCarta:\n${input.carta}`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SANTA_SYSTEM_INSTRUCTION,
        temperature: 0.85,
      },
    });

    const texto = response.text?.trim();
    if (!texto) {
      return generarRespuestaRespaldo(input);
    }

    return texto;
  } catch (error) {
    console.warn(
      "[santa] No se pudo generar respuesta con Vertex AI; usando plantilla de respaldo:",
      error instanceof Error ? error.message : error
    );
    return generarRespuestaRespaldo(input);
  }
}
