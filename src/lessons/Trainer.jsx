import React, { useState } from "react";
import { courses, shuffle } from "../catalog";
import { speak } from "../core";
import { gap, tokens, normalize } from "./exercises";
export const modes = [
  {
    name: "Dictado",
    description: "Escucha la frase y escríbela en el idioma que estudias.",
  },
  {
    name: "Completar huecos",
    description: "Encuentra la palabra que falta en cada frase.",
  },
  {
    name: "Ordenar palabras",
    description: "Reconstruye una oración con bloques de palabras.",
  },
  {
    name: "Tarjetas de memoria",
    description: "Recuerda la expresión antes de revelar la respuesta.",
  },
];
function writtenAnswer(text) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\p{P}/gu, "")
    .trim()
    .replace(/\s+/g, " ");
}
function Question({ text, lang, index, mode, translation, next }) {
  const [value, set] = useState(""),
    [checked, check] = useState(false),
    [used, pick] = useState([]);
  const [words] = useState(() => {
    const original = tokens(text, lang).map((w) => w.segment);
    const mix = shuffle(original);
    if (mix.join(" ") === original.join(" ")) mix.push(mix.shift());
    return mix;
  });
  const missing = gap(text, lang, index);
  const target = mode === 1 ? missing.answer : text;
  const typed = mode === 2 ? used.map((i) => words[i]).join(" ") : value;
  const correct =
    mode === 2
      ? normalize(typed) === normalize(target)
      : writtenAnswer(typed) === writtenAnswer(target);
  const listen = (
    <button
      type="button"
      className="btn soft"
      onClick={() => speak(text, lang)}
    >
      ▶ Escuchar
    </button>
  );
  return (
    <form
      className="card task"
      onSubmit={(e) => {
        e.preventDefault();
        if (checked) next(correct);
        else check(true);
      }}
    >
      {mode === 1 && <h2>{missing.prompt}</h2>}
      {mode === 3 && translation ? <h2>{translation}</h2> : listen}
      {mode === 2 ? (
        <>
          <div className="panel">
            {typed || "Selecciona las palabras en orden"}
          </div>
          <div>
            {words.map((w, i) => (
              <button
                key={i}
                type="button"
                className={used.includes(i) ? "active" : "soft"}
                disabled={checked}
                onClick={() =>
                  pick(
                    used.includes(i)
                      ? used.filter((j) => j !== i)
                      : [...used, i],
                  )
                }
              >
                {w}
              </button>
            ))}
          </div>
        </>
      ) : (
        mode !== 3 && (
          <input
            lang={lang}
            autoComplete="off"
            spellCheck={false}
            disabled={checked}
            placeholder={
              mode === 1 ? "Palabra que falta" : "Escribe lo que escuchas"
            }
            aria-label="Respuesta"
            value={value}
            onChange={(e) => set(e.target.value)}
          />
        )
      )}
      {checked && (
        <div className="panel" role="status">
          {mode !== 3 && (
            <strong>{correct ? "¡Correcto!" : "Para repasar"}</strong>
          )}
          <h3>{text}</h3>
          {translation && mode !== 3 && translation}
          {mode === 3 && translation && listen}
        </div>
      )}
      {mode === 3 && checked ? (
        <div className="row">
          <button className="soft" type="button" onClick={() => next(false)}>
            Repasar
          </button>
          <button className="btn" type="button" onClick={() => next(true)}>
            La recuerdo
          </button>
        </div>
      ) : (
        <button
          className="btn coral"
          disabled={!checked && mode !== 3 && !typed.trim()}
        >
          {checked ? "Continuar" : mode === 3 ? "Revelar frase" : "Comprobar"}
        </button>
      )}
      {!checked && (
        <button type="button" onClick={() => next(false)}>
          Saltar
        </button>
      )}
    </form>
  );
}
export function Trainer({
  course,
  title,
  sentences,
  translations,
  mode,
  back,
}) {
  const [answers, record] = useState([]);
  const i = answers.length,
    c = courses[course];
  return (
    <section className="narrow">
      <a href={back}>← Volver</a>
      <h2>{title}</h2>
      <small>
        {c.name} · {modes[mode].name}
      </small>
      <p>
        {i} de {sentences.length} completadas
      </p>
      <progress max={sentences.length} value={i} />
      {i === sentences.length ? (
        <article>
          <h2>
            {answers.filter(Boolean).length} de {i}{" "}
            {mode === 3 ? "recordadas" : "acertadas"}
          </h2>
          {sentences.map((s, k) =>
            answers[k] ? null : (
              <p key={k}>
                <button onClick={() => speak(s, c.lang)}>▶</button>
                {s}
              </p>
            ),
          )}
          <button className="btn" onClick={() => record([])}>
            Repetir práctica
          </button>
        </article>
      ) : (
        <Question
          key={i}
          text={sentences[i]}
          index={i}
          translation={translations?.[i]}
          lang={c.lang}
          mode={mode}
          next={(ok) => record([...answers, ok])}
        />
      )}
    </section>
  );
}
