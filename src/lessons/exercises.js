// Segment by words even in languages without spaces. Preserve punctuation in prompts.
export function tokens(sentence, lang) {
  return [
    ...new Intl.Segmenter(lang, { granularity: "word" }).segment(sentence),
  ].filter((t) => t.isWordLike);
}
// Written responses preserve accents and word boundaries.
export function writtenAnswer(text) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\p{P}/gu, "")
    .trim()
    .replace(/\s+/g, " ");
}
export function normalize(text) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]/gu, "");
}
export function gap(sentence, lang, index) {
  const words = tokens(sentence, lang);
  const candidates = words.filter((w) => w.segment.length > 2);
  const pool = candidates.length ? candidates : words;
  const word = pool[index % pool.length];
  return {
    prompt:
      sentence.slice(0, word.index) +
      " ____ " +
      sentence.slice(word.index + word.segment.length),
    answer: word.segment,
  };
}
export function generateLessons(text, lang, title, limit = 10) {
  const segmenter = new Intl.Segmenter(lang, { granularity: "sentence" });
  const phrases = new Set();
  const max = limit * 10;
  // Bounded chunks avoid allocating a segment array for an entire novel.
  for (const line of text.normalize("NFC").replace(/\r/g, "").split(/\n+/)) {
    for (const { segment } of segmenter.segment(line)) {
      const phrase = segment.trim().replace(/\s+/g, " ");
      if (
        phrase.length > 180 ||
        phrase.length < 3 ||
        !/[\p{L}]/u.test(phrase) ||
        tokens(phrase, lang).length < 2
      )
        continue;
      phrases.add(phrase);
      if (phrases.size >= max) break;
    }
    if (phrases.size >= max) break;
  }
  const items = [...phrases];
  return Array.from({ length: Math.ceil(items.length / 10) }, (_, i) => ({
    title: title.slice(0, 100) + " · " + (i + 1),
    sentences: items.slice(i * 10, (i + 1) * 10),
  }));
}
