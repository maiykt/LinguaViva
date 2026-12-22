import React, { useState } from "react";
import { Microphone } from "../Practice";
import { courses } from "../catalog";
import { speak } from "../core";
import { writtenAnswer } from "./exercises";
import { typeOfLesson } from "./types";
export function CustomQuiz({ lesson }) {
  const [results, record] = useState([]),
    [answer, set] = useState("");
  const oral = lesson.type === "conversation";
  const lang = courses[lesson.course].lang;
  const prompts =
    lesson.type === "test"
      ? lesson.questions
      : lesson.sentences.map((prompt, i) => ({
          prompt,
          answer: lesson.translations[i],
        }));
  const item = prompts[results.length];
  function submit(e) {
    e.preventDefault();
    if (!answer.trim()) return;
    record([
      ...results,
      {
        ...item,
        response: answer,
        ok: writtenAnswer(item.answer) === writtenAnswer(answer),
      },
    ]);
    set("");
  }
  return (
    <article className="grammar">
      <small>{typeOfLesson(lesson).name}</small>
      {item ? (
        <form onSubmit={submit}>
          <p>
            Pregunta {results.length + 1} de {prompts.length}
          </p>
          <h3>{item.prompt}</h3>
          {oral && (
            <>
              <button
                type="button"
                className="soft"
                onClick={() => speak(item.prompt, lang)}
              >
                Escuchar pregunta
              </button>
              <Microphone key={results.length} lang={lang} onText={set} />
              <p>
                Responde en {courses[lesson.course].name}. Se compara tu
                respuesta con un modelo y puede haber otras formas válidas.
              </p>
            </>
          )}
          <label>
            {lesson.type === "translation"
              ? "Tu traducción al español"
              : "Tu respuesta"}
            <input
              required
              value={answer}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <button className="btn">
            {results.length + 1 === prompts.length
              ? "Ver resultados"
              : "Siguiente"}
          </button>
        </form>
      ) : (
        <>
          <h2>
            {results.filter((r) => r.ok).length} de {results.length} aciertos
          </h2>
          {results.map((r, i) => (
            <div className="panel" key={i}>
              <b>{r.prompt}</b>
              <p>
                {r.ok ? "✓" : "Tu respuesta ·"} {r.response}
              </p>
              {!r.ok && <strong>Respuesta modelo · {r.answer}</strong>}
              <p>{r.why}</p>
            </div>
          ))}
          <button className="btn" onClick={() => record([])}>
            Repetir
          </button>
        </>
      )}
    </article>
  );
}
