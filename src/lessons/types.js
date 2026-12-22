export const lessonTypes = {
  mixed: {
    name: "Práctica mixta",
    hint: "Crea dictado, huecos, ordenación y tarjetas con las mismas frases.",
  },
  dictation: {
    name: "Dictado",
    mode: 0,
    hint: "El estudiante escuchará cada frase y escribirá lo que oye.",
  },
  gap: {
    name: "Completar huecos",
    mode: 1,
    hint: "Se ocultará una palabra de cada oración para que el estudiante la complete.",
  },
  order: {
    name: "Ordenar palabras",
    mode: 2,
    hint: "Las palabras de cada oración se mezclarán para reconstruirla.",
  },
  cards: {
    name: "Tarjetas de memoria",
    mode: 3,
    pairs: true,
    hint: "Escribe una expresión y su traducción por línea. La traducción aparece primero.",
  },
  translation: {
    name: "Traducción",
    pairs: true,
    hint: "El estudiante traducirá cada expresión al español.",
  },
  conversation: {
    name: "Conversación",
    pairs: true,
    hint: "Escribe una pregunta y una respuesta modelo por línea. Se puede responder por voz o por escrito.",
  },
  grammar: {
    name: "Gramática",
    quiz: true,
    hint: "Explica la regla y crea preguntas con solución y retroalimentación.",
  },
  test: {
    name: "Prueba de nivel",
    quiz: true,
    hint: "Crea preguntas de respuesta escrita. Al terminar se muestran la puntuación y las correcciones.",
  },
};
export const typeOfLesson = (lesson) => lessonTypes[lesson.type || "mixed"];
