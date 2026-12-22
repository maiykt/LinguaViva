import React, { useState, useEffect, useRef } from "react";
import { courses, meanings } from "./catalog";
import { api, speak } from "./core";
const normalize = (text) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
export function Microphone({ lang, target, onText }) {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ref = useRef(null);
  const [active, setActive] = useState(false),
    [feedback, set] = useState("");
  useEffect(
    () => () => {
      if (ref.current) {
        ref.current.onresult = null;
        ref.current.abort();
      }
    },
    [target, lang],
  );
  function record() {
    if (active) return ref.current.stop();
    const voice = (ref.current = new Speech());
    voice.lang = lang;
    voice.onresult = (e) => {
      const text = e.results[0][0].transcript;
      onText?.(text);
      set(
        (target
          ? normalize(text) === normalize(target)
            ? "✓ Coincide · "
            : "Intenta otra vez · "
          : "") + text,
      );
    };
    voice.onerror = () =>
      set("Comprueba el permiso del micrófono y la compatibilidad del idioma.");
    voice.onend = () => setActive(false);
    set("");
    setActive(true);
    voice.start();
  }
  return Speech ? (
    <div>
      <button className="soft" type="button" onClick={record}>
        {active ? "Detener" : "Usar micrófono"}
      </button>
      <div aria-live="polite">{feedback}</div>
      <small style={{ display: "block", textTransform: "none" }}>
        El navegador puede procesar tu voz en línea. Se compara el texto
        reconocido.
      </small>
    </div>
  ) : (
    <p>El reconocimiento de voz no está disponible en este navegador.</p>
  );
}
export function Practice({ user, features, initialCourse }) {
  const [course, choose] = useState(initialCourse),
    [messages, update] = useState([]),
    [text, set] = useState(""),
    [waiting, wait] = useState(false),
    [error, show] = useState(""),
    [index, select] = useState(0);
  const c = courses[course];
  async function send(e) {
    e.preventDefault();
    if (waiting || !text.trim()) return;
    const turns = [...messages, text.trim()];
    wait(true);
    show("");
    try {
      const reply = await api("tutor", { course, messages: turns.slice(-9) });
      update([...turns, reply]);
      set("");
    } catch (e) {
      show(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="wrap section">
      <small>Laboratorio de conversación</small>
      <h1>Practica en voz alta</h1>
      <select
        aria-label="Idioma"
        disabled={waiting}
        value={course}
        onChange={(e) => {
          choose(Number(e.target.value));
          update([]);
          set("");
          show("");
        }}
      >
        {courses.map((item, i) => (
          <option key={i} value={i}>
            {item.name}
          </option>
        ))}
      </select>
      <div className="columns">
        <article>
          <h3>Tutor con IA</h3>
          {!features.ai ? (
            <p>
              El tutor necesita configuración. Puedes practicar con las tarjetas
              de escucha.
            </p>
          ) : !user ? (
            <a className="btn" href="#acceso">
              Iniciar sesión
            </a>
          ) : features.checkout && user.proUntil <= Date.now() ? (
            <a href="#planes" className="btn">
              Ver pase Pro
            </a>
          ) : (
            <>
              <p>
                Escribe un saludo o propón una situación. Los últimos mensajes
                se enviarán a OpenAI para responder. Evita incluir datos
                privados.
              </p>
              {messages.map((m, i) => (
                <div className="panel" key={i}>
                  <b>{i % 2 ? "Tutor" : "Tú"}</b>
                  <p>{m}</p>
                  {i % 2 === 1 && (
                    <button onClick={() => speak(m, c.lang)}>Escuchar</button>
                  )}
                </div>
              ))}
              <form onSubmit={send}>
                <textarea
                  aria-label="Tu mensaje"
                  value={text}
                  disabled={waiting}
                  onChange={(e) => set(e.target.value)}
                  maxLength={600}
                  required
                />
                <Microphone lang={c.lang} onText={set} />
                <button className="btn" disabled={waiting}>
                  {waiting ? "Pensando…" : "Enviar"}
                </button>
                <button
                  type="button"
                  disabled={waiting}
                  onClick={() => update([])}
                >
                  Nueva conversación
                </button>
                {error}
              </form>
            </>
          )}
        </article>
        <article>
          <small>
            Escucha y repite · {index + 1} / {meanings.length}
          </small>
          <h3>{c.words[index]}</h3>
          {meanings[index]}
          <p>
            <button
              className="btn"
              onClick={() => speak(c.words[index], c.lang)}
            >
              Escuchar
            </button>
          </p>
          <Microphone
            key={course + "-" + index}
            lang={c.lang}
            target={c.words[index]}
          />
          <button onClick={() => select((index + 1) % meanings.length)}>
            Siguiente frase →
          </button>
        </article>
      </div>
    </section>
  );
}
