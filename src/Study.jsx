import { Microphone } from "./Practice";
import React, { useState, useEffect } from "react";
import { Volume2, Trophy, Heart, Lightbulb, Flag } from "lucide-react";
import { courses, meanings, nextQuestion, units, shuffle } from "./catalog";
import { api, go, xp, accuracy, correct, speak, streak } from "./core";
const level = (r) => (accuracy(r) >= 85 ? "A2 orientativo" : "A1 orientativo");
function Diagnosis({ history }) {
  return (
    <aside>
      <article>
        <h3>Diagnóstico en tiempo real</h3>
        {["Comprensión auditiva", "Vocabulario", "Traducción inversa"].map(
          (label, i) => {
            const sample = history.filter((_, j) => j % 3 === i);
            const score = sample.length ? accuracy({ history: sample }) : 0;
            return (
              <div key={label}>
                <p className="between">
                  {label}
                  <em>{sample.length ? score + "%" : "—"}</em>
                </p>
                <progress max="100" value={score} />
              </div>
            );
          },
        )}
        <div className="panel">
          Nivel proyectado
          <h3>{history.length ? level({ history }) : "En evaluación"}</h3>
        </div>
      </article>
      <article>
        <h3>¿Cómo funciona?</h3>Después de un acierto practicarás las últimas
        frases del temario. Tras un fallo volverás a las primeras pendientes. El
        resultado es orientativo.
      </article>
    </aside>
  );
}
function Summary({ result, user, onRepeat }) {
  const { course, unit, test, history, seconds } = result,
    c = courses[course];
  const [errors, filter] = useState(false);
  return (
    <div className="wrap section">
      <div className="center">
        <Trophy className="medal" />
        <h1>
          {test
            ? level(result)
            : correct(result) >= 7
              ? "¡Lección superada!"
              : "Práctica completada"}
        </h1>
        <p>
          {c.name} · {test ? "Diagnóstico inicial" : units[unit]}
        </p>
      </div>
      <div className="grid">
        {[
          ["Precisión", accuracy(result) + "%"],
          ["Experiencia", "+" + xp(result) + " EXP"],
          [
            "Tiempo",
            Math.floor(seconds / 60) + " min " + (seconds % 60) + " s",
          ],
          ["Racha de estudio", streak(user?.results || [result]) + " días"],
        ].map(([label, value]) => (
          <article key={label}>
            {label}
            <h2>{value}</h2>
          </article>
        ))}
      </div>
      <div className="columns">
        <article>
          <h3>Vocabulario y frases practicadas</h3>
          {history
            .filter((h) => !errors || !h.ok)
            .map((h) => (
              <div className="row panel" key={h.id}>
                <button
                  aria-label="Escuchar"
                  onClick={() => speak(c.words[h.id], c.lang)}
                >
                  <Volume2 />
                </button>
                <div>
                  <b>{c.words[h.id]}</b>
                  <br />
                  {meanings[h.id]}
                  {!h.ok && <p>Tu respuesta · {h.answer || "Sin responder"}</p>}
                </div>
                <em>{h.ok ? "✓" : "Repasar"}</em>
              </div>
            ))}
          {errors && correct(result) === history.length && "Sin errores"}
        </article>
        <aside>
          <article>
            <h3>
              {correct(result)} de {history.length} aciertos
            </h3>
            <progress max="100" value={accuracy(result)} />
            <p>Escucha las frases y repítelas en voz alta antes de avanzar.</p>
            {!user && (
              <a href="#registro">
                Crea una cuenta para guardar futuras prácticas →
              </a>
            )}
          </article>
          <a
            className="btn"
            href={
              "#leccion/" +
              course +
              "/" +
              (test ? 0 : (unit + 1) % units.length)
            }
          >
            {test
              ? "Empezar curso"
              : unit === units.length - 1
                ? "Volver a la primera lección"
                : "Continuar a la siguiente lección"}{" "}
            →
          </a>
          <button onClick={() => filter(!errors)}>
            {errors ? "Ver todas" : "Revisar errores"}
          </button>
          <button onClick={onRepeat}>Repetir práctica</button>
          <a href="#idiomas">Volver al catálogo</a>
        </aside>
      </div>
    </div>
  );
}
export default function Study({ course, unit, test, user, setUser }) {
  const c = courses[course],
    total = test ? 20 : 10;
  const key = ["practice", user?.id || "guest", course, unit, test].join("-");
  const fresh = () => ({
    history: [],
    seconds: 0,
    ...nextQuestion([], test, unit),
  });
  const [state, update] = useState(
    () => JSON.parse(localStorage.getItem(key) || "null") || fresh(),
  );
  const { id, history, choices } = state,
    n = history.length;
  const [answer, pick] = useState(""),
    [checked, check] = useState(false),
    [result, finish] = useState(null),
    [blocks, setBlocks] = useState(null),
    [used, useBlocks] = useState([]),
    [rate, speed] = useState(1),
    [plays, play] = useState(0),
    [busy, saving] = useState(false);
  const reverse = test && n % 3 === 2,
    list = reverse ? c.words : meanings,
    target = list[id],
    ok = answer === target;
  useEffect(() => {
    if (result) return;
    localStorage.setItem(key, JSON.stringify(state));
    const timer = setInterval(() => {
      if (!document.hidden)
        update((prev) => ({ ...prev, seconds: prev.seconds + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [state, result]);
  function reset() {
    pick("");
    check(false);
    setBlocks(null);
    useBlocks([]);
    play(0);
  }
  async function advance(skip = false) {
    if (busy) return;
    if (!skip && !checked && !test) {
      check(true);
      return;
    }
    const records = [
      ...history,
      { id, ok: !skip && ok, answer: skip ? "" : answer },
    ];
    if (records.length === total) {
      const summary = {
        history: records,
        course,
        unit,
        test,
        seconds: state.seconds,
        time: Date.now(),
      };
      saving(true);
      try {
        if (user) setUser(await api("result", { result: summary }));
        localStorage.removeItem(key);
        finish(summary);
        window.scrollTo(0, 0);
      } catch (e) {
        alert(e.message);
      } finally {
        saving(false);
      }
    } else
      update({
        ...state,
        history: records,
        ...nextQuestion(records, test, unit),
      });
    reset();
  }
  if (result)
    return (
      <Summary
        result={result}
        user={user}
        onRepeat={() => {
          update(fresh());
          finish(null);
          window.scrollTo(0, 0);
        }}
      />
    );
  function build(ids) {
    useBlocks(ids);
    pick(ids.map((i) => blocks[i]).join(" "));
  }
  async function report() {
    if (!user) return alert("Inicia sesión para reportar ejercicios.");
    const note = prompt("¿Qué problema encontraste?");
    if (note)
      try {
        await api("report", {
          body: c.name + " · " + c.words[id] + " · " + note,
        });
        alert("Reporte guardado");
      } catch (e) {
        alert(e.message);
      }
  }
  return (
    <div className="wrap study">
      <div className="between">
        <a href={test ? "#idiomas" : "#idioma/" + course}>✕</a>
        <progress max={total} value={n + 1} />
        {n + 1} / {total}
        {test ? (
          <select
            aria-label="Idioma"
            value={course}
            onChange={(e) => go("prueba/" + e.target.value)}
          >
            {courses.map((item, i) => (
              <option key={i} value={i}>
                {item.name}
              </option>
            ))}
          </select>
        ) : (
          <strong className="row">
            <Heart size={18} /> {Math.max(0, 4 - n + correct(state))}
          </strong>
        )}
      </div>
      {test ? (
        <>
          <h1>Prueba tu nivel de idioma</h1>
          <p>
            Evalúa tus conocimientos de {c.name} · ~{Math.ceil((total - n) / 2)}{" "}
            min restantes
          </p>
        </>
      ) : (
        <p>
          <em>{c.name} A1</em> · Unidad {unit + 1} · {units[unit]}
        </p>
      )}
      <div className={test ? "columns" : "narrow"}>
        <section className={test ? "card" : ""}>
          <div className="between">
            <small className="mint">
              {test && n % 3 === 0
                ? "Comprensión auditiva"
                : "Selecciona la traducción correcta"}
            </small>
            {!test && (
              <button
                onClick={() =>
                  alert(
                    "Contexto · " +
                      units[unit] +
                      ". La respuesta tiene " +
                      target.split(" ").length +
                      " palabras y empieza con «" +
                      target[0] +
                      "».",
                  )
                }
              >
                <Lightbulb size={18} /> Pista
              </button>
            )}
          </div>
          <div className="row prompt">
            <button
              className="btn coral round"
              aria-label="Reproducir"
              disabled={test && plays >= 3}
              onClick={() => {
                speak(
                  reverse ? meanings[id] : c.words[id],
                  reverse ? "es-ES" : c.lang,
                  rate,
                );
                play(plays + 1);
              }}
            >
              <Volume2 />
            </button>
            <div>
              <h3>
                {reverse
                  ? meanings[id]
                  : test && n % 3 === 0
                    ? "¿Qué expresión escuchas?"
                    : c.words[id]}
              </h3>
              {test ? (
                <div>
                  {[0.8, 1, 1.2].map((v) => (
                    <button
                      key={v}
                      className={rate === v ? "active" : ""}
                      onClick={() => speed(v)}
                    >
                      {v}×
                    </button>
                  ))}{" "}
                  {plays}/3
                </div>
              ) : (
                <>
                  <button onClick={() => alert(target)}>Ver traducción</button>
                  <Microphone key={id} lang={c.lang} target={c.words[id]} />
                </>
              )}
            </div>
          </div>
          {test && n % 3 === 0 && (
            <details key={id}>
              <summary>Mostrar transcripción</summary>
              {c.words[id]}
            </details>
          )}
          {blocks ? (
            <>
              <div className="panel">{answer || "Ordena las palabras"}</div>
              {blocks.map((word, i) => (
                <button
                  key={i}
                  disabled={checked}
                  className={used.includes(i) ? "active" : "soft"}
                  onClick={() =>
                    build(
                      used.includes(i)
                        ? used.filter((j) => j !== i)
                        : [...used, i],
                    )
                  }
                >
                  {word}
                </button>
              ))}
            </>
          ) : (
            choices.map((i, j) => (
              <button
                disabled={checked}
                key={i}
                className={"option " + (answer === list[i] ? "selected" : "")}
                onClick={() => pick(list[i])}
              >
                <b>{j + 1}</b>
                {list[i]}
              </button>
            ))
          )}
          {!test && !checked && (
            <button
              className="switch"
              onClick={() => {
                reset();
                if (!blocks)
                  setBlocks(shuffle([...target.split(" "), "también", "aquí"]));
              }}
            >
              {blocks
                ? "Ver opciones"
                : "¿Prefieres construir con bloques de palabras?"}
            </button>
          )}
          {checked && (
            <article role="status">
              {ok ? "¡Correcto!" : "Respuesta correcta · " + target}
            </article>
          )}
          <div className="between controls">
            {test ? (
              <a href="#inicio">Pausar y guardar</a>
            ) : (
              <button aria-label="Reportar" onClick={report}>
                <Flag size={18} />
              </button>
            )}
            <button disabled={checked || busy} onClick={() => advance(true)}>
              Saltar
            </button>
            <button
              className="btn coral"
              disabled={!answer || busy}
              onClick={() => advance()}
            >
              {test
                ? "Confirmar"
                : checked
                  ? "Continuar"
                  : "Comprobar respuesta"}{" "}
              →
            </button>
          </div>
        </section>
        {test && <Diagnosis history={history} />}
      </div>
    </div>
  );
}
