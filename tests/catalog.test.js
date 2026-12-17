import { test } from "node:test";
import assert from "node:assert/strict";
import { courses, meanings, nextQuestion } from "../src/catalog.js";
import { xp, accuracy } from "../src/core.js";
test("Cada pregunta tiene una única respuesta correcta en ambos sentidos", () => {
  for (const list of [meanings, ...courses.map((c) => c.words)]) {
    assert.equal(list.length, 40);
    assert.equal(new Set(list).size, 40);
  }
});
test("El diagnóstico alterna dificultad sin repetir frases", () => {
  const history = [];
  for (let i = 0; i < 20; i++) {
    const { id, choices } = nextQuestion(history, true, 0);
    assert.equal(id, i % 2 ? 20 - Math.ceil(i / 2) : i / 2);
    assert.ok(choices.includes(id));
    assert.equal(new Set(choices).size, 4);
    history.push({ id, ok: i % 2 === 0 });
  }
  assert.equal(accuracy({ history }), 50);
  assert.equal(xp({ history, test: true }), 0);
});
test("La segunda lección entrega 35 puntos con precisión perfecta", () => {
  const history = [];
  for (let i = 10; i < 20; i++) {
    const { id } = nextQuestion(history, false, 1);
    assert.equal(id, i);
    history.push({ id, ok: true });
  }
  assert.equal(xp({ history }), 35);
});
