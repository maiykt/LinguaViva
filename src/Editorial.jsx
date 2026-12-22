import React, { useState, useEffect } from "react";
import { courses } from "./catalog";
import { api } from "./core";
import { Trainer, modes } from "./lessons/Trainer";
import { Grammar, GrammarEditor } from "./lessons/Grammar";
import { lessonTypes, typeOfLesson } from "./lessons/types";
import { CustomQuiz } from "./lessons/CustomQuiz";
import "./editorial.css";

const dateText = (ms) =>
  new Date(ms).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
function useRows(path) {
  const [rows, set] = useState([]),
    [error, fail] = useState("");
  async function reload() {
    try {
      set(await api(path));
      fail("");
    } catch (e) {
      fail(e.message);
    }
  }
  useEffect(() => {
    reload();
  }, [path]);
  return { rows, error, reload };
}
export function CourseExtras({ course }) {
  const { rows, error } = useRows("editorial");
  const list = rows.filter((item) => item.course === course);
  if (!list.length) return error ? <p>{error}</p> : null;
  return (
    <>
      <h2>Lecciones del equipo</h2>
      <div className="three">
        {list.map((item) => (
          <a className="card course" key={item.id} href={"#clase/" + item.id}>
            <small>
              {typeOfLesson(item).name} ·{" "}
              {item.sentences.length || item.questions.length} actividades
            </small>
            <h3>{item.title}</h3>
            <strong>Estudiar →</strong>
          </a>
        ))}
      </div>
    </>
  );
}
export function ClassPage({ id }) {
  const { rows, error } = useRows("editorial");
  const [mode, select] = useState(null);
  const lesson = rows.find((row) => row.id === Number(id));
  if (!lesson)
    return (
      <p>
        {error || "Buscando lección en el catálogo…"}{" "}
        <a href="#idiomas">Volver</a>
      </p>
    );
  const type = lesson.type || "mixed";
  const selected = typeOfLesson(lesson).mode ?? mode;
  if (["translation", "conversation", "test"].includes(type))
    return (
      <section className="narrow">
        <a href={"#idioma/" + lesson.course}>← Volver al curso</a>
        <h2>{lesson.title}</h2>
        <CustomQuiz lesson={lesson} />
      </section>
    );
  if (selected !== null)
    return (
      <>
        <Grammar lesson={lesson} />
        <Trainer
          {...lesson}
          mode={selected}
          back={"#idioma/" + lesson.course}
        />
      </>
    );
  return (
    <section className="wrap section school">
      <a href={"#idioma/" + lesson.course}>← {courses[lesson.course].name}</a>
      <h1>{lesson.title}</h1>
      <Grammar lesson={lesson} />
      <div className="grid">
        {type === "mixed" &&
          modes.map(({ name }, i) => (
            <button key={i} className="card" onClick={() => select(i)}>
              {name} →
            </button>
          ))}
      </div>
    </section>
  );
}
export function News() {
  const { rows, error } = useRows("news");
  const [filter, choose] = useState("Todo");
  const list = rows.filter(
    (r) => filter === "Todo" || (filter === "Eventos") === Boolean(r.date),
  );
  return (
    <section className="wrap section school">
      <small>Actualidad LinguaViva</small>
      <h1>Noticias / Eventos</h1>
      <div className="row">
        {["Todo", "Noticias", "Eventos"].map((f) => (
          <button
            key={f}
            className={filter === f ? "btn" : "soft"}
            onClick={() => choose(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="three">
        {list.map((r) => (
          <article key={r.id}>
            <small className="mint">
              {r.date
                ? r.date < Date.now()
                  ? "Evento pasado"
                  : "Evento"
                : "Noticia"}
            </small>
            <h3>{r.title}</h3>
            <em>{dateText(r.date || r.created)}</em>
            <p style={{ whiteSpace: "pre-wrap" }}>{r.body}</p>
          </article>
        ))}
      </div>
      {!list.length && (
        <p>{error || "Todavía no hay publicaciones en esta sección."}</p>
      )}
    </section>
  );
}
function Log() {
  const [items, set] = useState([]),
    [error, fail] = useState(""),
    [term, search] = useState(""),
    [query, remember] = useState(""),
    [more, enable] = useState(false);
  async function load(before = 0) {
    try {
      const q = before ? query : term;
      const page = await api(
        "admin/log?q=" + encodeURIComponent(q) + "&before=" + before,
      );
      set(before ? [...items, ...page] : page);
      remember(q);
      enable(page.length === 50);
    } catch (e) {
      fail(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <>
      <p>
        Solo administración. Se conservan los mensajes del foro incluso tras
        retirarlos. Las entradas previas pueden carecer de hora.
      </p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <input
          placeholder="Buscar por autor, tema o mensaje"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
        <button className="btn">Buscar</button>
      </form>
      {error}
      {items.map((r) => (
        <article className="panel" key={r.id}>
          <small>
            {r.kind} · #{r.thread} · {r.time ? dateText(r.time) : "Sin fecha"}
          </small>
          <h3>{r.title}</h3>
          <b>{r.author}</b>
          <p>{r.body}</p>
        </article>
      ))}
      {more && (
        <button onClick={() => load(items.at(-1).id)}>Cargar anteriores</button>
      )}
    </>
  );
}
function Manager({ section }) {
  const news = section === "news";
  const empty = {
    course: 0,
    type: "mixed",
    translations: [],
    title: "",
    sentences: [],
    questions: [],
    body: "",
    date: null,
  };
  const { rows, error, reload } = useRows(section);
  const [draft, set] = useState(empty),
    [message, notify] = useState(""),
    [busy, wait] = useState(false),
    [mine, list] = useState([]);
  const kind = typeOfLesson(draft);
  const patch = (changes) => set({ ...draft, ...changes });
  useEffect(() => {
    if (!news)
      api("lessons")
        .then(list)
        .catch((e) => notify(e.message));
  }, []);
  async function save(item) {
    if (item.remove && !confirm("¿Eliminar esta publicación?")) return;
    wait(true);
    try {
      await api("admin/" + section, item);
      set(empty);
      await reload();
      notify(item.remove ? "Eliminado" : "Publicado");
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  async function copy(id) {
    if (!id) return;
    try {
      const { title, course, grammar, questions, sentences } = await api(
        "lessons/" + id,
      );
      set({ ...empty, title, course, grammar, questions, sentences });
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <div className="columns">
      <form
        className="card editor"
        onSubmit={(e) => {
          e.preventDefault();
          save(
            news
              ? draft
              : {
                  ...draft,
                  sentences: draft.sentences
                    .map((s) => s.trim())
                    .filter(Boolean),
                  translations: (draft.translations || [])
                    .map((s) => s.trim())
                    .filter(Boolean),
                },
          );
        }}
      >
        <h3>
          {draft.id ? "Modificar" : "Crear"}{" "}
          {news ? "publicación" : "lección del catálogo"}
        </h3>
        {!news && (
          <>
            <fieldset className="kind-picker">
              <legend>¿Qué tipo de lección quieres crear?</legend>
              {Object.entries(lessonTypes).map(([id, info]) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={info === kind}
                  onClick={() =>
                    patch({
                      type: id,
                      ...(info.quiz && !draft.questions.length
                        ? { questions: [{ prompt: "", answer: "", why: "" }] }
                        : {}),
                    })
                  }
                >
                  {info.name}
                </button>
              ))}
              <p>{kind.hint}</p>
            </fieldset>
            <a href="#personalizadas">Importar libro y generar con IA →</a>
            <select
              aria-label="Copiar de biblioteca"
              value=""
              onChange={(e) => copy(e.target.value)}
            >
              <option value="">Copiar de mi biblioteca</option>
              {mine.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
            <label>
              Idioma{" "}
              <select
                value={draft.course}
                onChange={(e) => patch({ course: Number(e.target.value) })}
              >
                {courses.map((c, i) => (
                  <option key={i} value={i}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <label>
          Título
          <input
            name="title"
            value={draft.title}
            required
            maxLength="120"
            onChange={(e) => patch({ title: e.target.value })}
          />
        </label>
        {news ? (
          <>
            <label>
              Mensaje
              <textarea
                name="body"
                required
                rows="6"
                maxLength="4000"
                value={draft.body}
                onChange={(e) => patch({ body: e.target.value })}
              />
            </label>
            <label>
              Fecha del evento en hora local · deja en blanco para noticias
              <input
                type="datetime-local"
                value={
                  draft.date
                    ? new Date(
                        draft.date -
                          new Date(draft.date).getTimezoneOffset() * 60000,
                      )
                        .toISOString()
                        .slice(0, 16)
                    : ""
                }
                onChange={(e) =>
                  patch({
                    date: e.target.value
                      ? new Date(e.target.value).getTime()
                      : null,
                  })
                }
              />
            </label>
          </>
        ) : (
          <>
            {!kind.quiz && (
              <label>
                {draft.type === "conversation" ? "Preguntas" : "Frases"} · de 1
                a 10, una por línea
                <textarea
                  required
                  name="sentences"
                  rows="5"
                  value={draft.sentences.join("\n")}
                  onChange={(e) =>
                    patch({ sentences: e.target.value.split("\n") })
                  }
                />
              </label>
            )}
            {kind.pairs && (
              <label>
                {draft.type === "conversation"
                  ? "Respuestas modelo"
                  : "Traducciones al español"}{" "}
                · una por línea, en el mismo orden
                <textarea
                  required
                  name="translations"
                  rows={5}
                  value={(draft.translations || []).join("\n")}
                  onChange={(e) =>
                    patch({ translations: e.target.value.split("\n") })
                  }
                />
              </label>
            )}
            {!["translation", "conversation"].includes(draft.type) && (
              <GrammarEditor lesson={draft} change={patch} />
            )}
          </>
        )}
        <button className="btn" disabled={busy}>
          {draft.id ? "Guardar cambios" : "Publicar"}
        </button>
        <button type="button" onClick={() => set(empty)}>
          Limpiar
        </button>
        <p role="status">{message || error}</p>
      </form>
      <aside>
        <h3>Publicaciones · {rows.length}</h3>
        {rows.map((row) => (
          <article key={row.id}>
            <small>
              {news
                ? dateText(row.date || row.created)
                : courses[row.course].name + " · " + typeOfLesson(row).name}
            </small>
            <h3>{row.title}</h3>
            <button
              className="soft"
              onClick={() => {
                set(row);
                notify("");
                window.scrollTo(0, 0);
              }}
            >
              Editar
            </button>
            <button onClick={() => save({ id: row.id, remove: true })}>
              Eliminar
            </button>
          </article>
        ))}
      </aside>
    </div>
  );
}
export function Admin({ user }) {
  const [section, choose] = useState("editorial");
  if (!user?.admin)
    return (
      <section className="narrow">
        <h2>Acceso exclusivo de administración</h2>
        <a href="#acceso">Iniciar sesión</a>
      </section>
    );
  return (
    <section className="wrap section school">
      <small>Administración · {user.name}</small>
      <h1>Panel de administración</h1>
      <div className="row chips">
        {Object.entries({
          editorial: "Crear y editar lecciones",
          news: "Noticias y eventos",
          log: "Registro del foro",
        }).map(([id, title]) => (
          <button
            key={id}
            className={id === section ? "btn" : "soft"}
            onClick={() => choose(id)}
          >
            {title}
          </button>
        ))}
      </div>
      {section === "log" ? (
        <Log />
      ) : (
        <Manager key={section} section={section} />
      )}
    </section>
  );
}
