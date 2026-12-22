import test from "node:test";
import assert from "node:assert/strict";
import { interpret } from "../backend/chapters.js";
import { splitChapters } from "../src/lessons/chapters.js";
test("Se envía el capítulo entero y se validan gramática y ejercicios", async () => {
  const text =
    "Chapter 1\n" +
    "A long sentence about the weather. ".repeat(1000) +
    "The last sentence.\nChapter 2\nTomorrow.";
  const chapters = splitChapters(text);
  assert.equal(chapters.length, 2);
  const lesson = {
    title: "Presente",
    grammar: "Usamos is con she.",
    sentences: ["She is working."],
    questions: [
      {
        prompt: "She ___ working.",
        answer: "is",
        why: "Tercera persona singular.",
      },
    ],
  };
  const client = {
    responses: {
      async create(options) {
        assert.equal(options.store, false);
        assert.ok(options.input.endsWith("The last sentence."));
        assert.equal(options.text.format.strict, true);
        return { output_text: JSON.stringify({ lessons: [lesson] }) };
      },
    },
  };
  const input = { course: 0, chapter: chapters[0].text };
  assert.deepEqual(await interpret(client, input), [lesson]);
  lesson.questions = [];
  await assert.rejects(interpret(client, input));
  await assert.rejects(
    interpret(client, { course: 0, chapter: "a".repeat(60001) }),
  );
});
