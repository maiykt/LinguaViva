import test from "node:test";
import assert from "node:assert/strict";
import {
  generateLessons,
  gap,
  normalize,
  tokens,
} from "../src/lessons/exercises.js";
import { courses } from "../src/catalog.js";
test("Importación agrupa diez frases, omite repetidas y aplica el límite", () => {
  const sample = Array.from(
    { length: 24 },
    (_, i) => "Sentence number " + i + ".",
  ).join("\n");
  const result = generateLessons(sample + "\n" + sample, "en-GB", "Book", 3);
  assert.deepEqual(
    result.map((d) => d.sentences.length),
    [10, 10, 4],
  );
  assert.equal(generateLessons(sample, "en-GB", "Book", 1).length, 1);
  assert.deepEqual(generateLessons("   1234", "en-GB", "Book"), []);
});
test("Las ocho lenguas permiten ocultar palabras y reconstruir las frases", () => {
  for (const c of courses)
    for (const [i, text] of c.words.entries()) {
      const missing = gap(text, c.lang, i);
      assert.equal(missing.prompt.replace(" ____ ", missing.answer), text);
      assert.equal(
        normalize(
          tokens(text, c.lang)
            .map((t) => t.segment)
            .join(" "),
        ),
        normalize(text),
      );
    }
});
