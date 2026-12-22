import React, { useState } from "react";
import { normalize } from "./exercises";
export function GrammarEditor({ lesson, change }) {
  const questions = lesson.questions || [];
  return (
    <>
      {lesson.type !== "test" && (
        <label>
          Explicación gramatical
          <textarea
            rows={5}
            maxLength={3000}
            value={lesson.grammar || ""}
            onChange={(e) => change({ grammar: e.target.value })}
          />
        </label>
      )}
      {questions.map((question, i) => (
        <div className="card" key={i}>
          {Object.entries({
            prompt: "Ejercicio",
            answer: "Solución",
            why: "Explicación de la respuesta",
          }).map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                required
                maxLength={{ prompt: 400, answer: 180, why: 500 }[key]}
                value={question[key]}
                onChange={(e) =>
                  change({
                    questions: questions.map((q, j) =>
                      i === j ? { ...q, [key]: e.target.value } : q,
                    ),
                  })
                }
              />
            </label>
          ))}
          <button
            type="button"
            onClick={() =>
              change({ questions: questions.filter((_, j) => i !== j) })
            }
          >
            Quitar ejercicio
          </button>
        </div>
      ))}
      {questions.length < 6 && (
        <button
          type="button"
          className="soft"
          onClick={() =>
            change({
              questions: [...questions, { prompt: "", answer: "", why: "" }],
            })
          }
        >
          {lesson.type === "test"
            ? "+ Añadir pregunta"
            : "+ Añadir ejercicio gramatical"}
        </button>
      )}
    </>
  );
}
function Question({ question }) {
  const [response, set] = useState(""),
    [checked, check] = useState(false);
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        check(true);
      }}
    >
      <label>
        {question.prompt}
        <input
          value={response}
          required
          onChange={(e) => {
            set(e.target.value);
            check(false);
          }}
        />
      </label>
      {checked ? (
        <div role="status">
          <strong>
            {normalize(response) === normalize(question.answer)
              ? "¡Correcto!"
              : "Solución · " + question.answer}
          </strong>
          <p>{question.why}</p>
        </div>
      ) : (
        <button className="btn soft">Comprobar ejercicio</button>
      )}
    </form>
  );
}
export function Grammar({ lesson }) {
  if (!lesson.grammar && !lesson.questions?.length) return null;
  return (
    <article className="grammar">
      <small>Gramática en contexto</small>
      <p style={{ whiteSpace: "pre-wrap" }}>{lesson.grammar}</p>
      {lesson.questions?.map((q, i) => (
        <Question question={q} key={i} />
      ))}
    </article>
  );
}
