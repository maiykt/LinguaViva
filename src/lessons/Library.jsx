import { GrammarEditor, Grammar } from "./Grammar";
import { splitChapters } from "./chapters";
import React, { useMemo, useEffect, useState } from "react";
import { BookOpen, Upload } from "lucide-react";
import { courses } from "../catalog";
import { api, go } from "../core";
import { generateLessons, tokens } from "./exercises";
import { Trainer, modes } from "./Trainer";

function Editor({ initialCourse, onSave, features }) {
  const [part, select] = useState(-1),
    [force, scan] = useState(false),
    [spanish, setSpanish] = useState(false);

  async function interpret() {
    if (
      !confirm(
        "¿Enviar el capítulo seleccionado a OpenAI para generar lecciones? Esta acción reemplaza el borrador actual.",
      )
    )
      return;
    wait("Analizando el capítulo completo…");
    show("");
    try {
      const list = await api("chapters", { course, chapter });
      edit(list);
    } catch (e) {
      show(e.message);
    } finally {
      wait("");
    }
  }
  const [course, choose] = useState(initialCourse),
    [title, name] = useState(""),
    [text, setText] = useState(""),
    [drafts, edit] = useState([]),
    [busy, wait] = useState(""),
    [error, show] = useState(""),
    [limit, count] = useState(10);
  const chapters = useMemo(() => splitChapters(text), [text]);
  const chapter = chapters[part]?.text || text;
  function generate(source = text, heading = title) {
    const list = generateLessons(
      source,
      courses[course].lang,
      heading.trim() || "Mi lección",
      limit,
    );
    edit(list);
    show(
      list.length
        ? ""
        : "No encontré frases de dos o más palabras. Usa texto seleccionable o escribe tus propias frases.",
    );
  }
  async function importFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    wait("Leyendo libro…");
    show("");
    edit([]);
    setText("");
    try {
      const { readBook } = await import("./importer");
      const source = await readBook(
        file,
        wait,
        spanish ? "es" : courses[course].lang,
        force,
      );
      if (source.length > 2000000)
        throw Error(
          "Divide el libro en archivos de menos de dos millones de caracteres.",
        );
      select(splitChapters(source).length ? 0 : -1);
      const heading = file.name.replace(/\.[^.]+$/, "").slice(0, 100);
      name(heading);
      setText(source);
      generate(source, heading);
    } catch (e) {
      show("No pude importar el archivo. " + e.message);
    } finally {
      wait("");
    }
  }
  function change(i, patch) {
    edit(drafts.map((d, j) => (i === j ? { ...d, ...patch } : d)));
  }
  async function save() {
    const lessons = drafts.map((d) => ({
      ...d,
      sentences: d.sentences.map((s) => s.trim()).filter(Boolean),
    }));
    if (
      lessons.some(
        (d) =>
          !d.title.trim() ||
          !d.sentences.length ||
          d.sentences.length > 10 ||
          d.sentences.some(
            (s) => s.length > 180 || tokens(s, courses[course].lang).length < 2,
          ),
      )
    )
      return show(
        "Revisa los títulos y usa de 1 a 10 frases por lección, con dos palabras como mínimo y hasta 180 caracteres por frase.",
      );
    wait("Guardando…");
    show("");
    try {
      await api("lessons", { course, lessons });
      edit([]);
      setText("");
      name("");
      onSave();
    } catch (e) {
      show(e.message);
    } finally {
      wait("");
    }
  }
  return (
    <article>
      <h3>Crea a partir de un libro o de tus apuntes</h3>
      <fieldset disabled={!!busy} className="editor">
        <div className="between">
          <label>
            Idioma del texto{" "}
            <select
              value={course}
              onChange={(e) => {
                choose(Number(e.target.value));
                edit([]);
              }}
            >
              {courses.map((c, i) => (
                <option value={i} key={i}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Máximo de lecciones{" "}
            <select
              value={limit}
              onChange={(e) => count(Number(e.target.value))}
            >
              {[1, 5, 10, 20, 30].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          <input
            type="checkbox"
            checked={spanish}
            onChange={(e) => setSpanish(e.target.checked)}
          />{" "}
          Original escaneado en español
        </label>
        <label>
          <input
            type="checkbox"
            checked={force}
            onChange={(e) => scan(e.target.checked)}
          />{" "}
          Forzar OCR en todas las páginas del PDF
        </label>
        <label className="upload">
          <Upload /> Importar libro
          <input
            type="file"
            accept=".pdf,.epub,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
            onChange={importFile}
          />
          <span>
            PDF digital o escaneado, imagen, EPUB, DOCX, TXT o MD · hasta 25 MB
          </span>
        </label>
        <label>
          Título base
          <input
            value={title}
            maxLength="100"
            onChange={(e) => name(e.target.value)}
            placeholder="Mi cuaderno de viaje"
          />
        </label>
        <label>
          Texto de origen
          <textarea
            value={text}
            rows="5"
            onChange={(e) => {
              setText(e.target.value);
              select(-1);
            }}
            placeholder="Pega un fragmento o escribe una frase por línea en el idioma elegido."
          />
        </label>
        <div className="panel">
          <h3>Capítulos con IA</h3>
          <label>
            Texto para analizar
            <select
              value={part}
              onChange={(e) => select(Number(e.target.value))}
            >
              <option value="-1">Todo el texto de origen</option>
              {chapters.map((c, i) => (
                <option key={i} value={i}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <p>
            {chapter.length.toLocaleString("es")} caracteres · entre 50 y 60 000
            por análisis. Si falta un encabezado, pega el capítulo completo en
            el campo superior.
          </p>
          {features.ai ? (
            <button
              className="btn"
              disabled={chapter.length < 50 || chapter.length > 60000}
              onClick={interpret}
            >
              Generar con IA
            </button>
          ) : (
            <p>
              El servidor aún no tiene configurado OpenAI. Puedes generar
              actividades locales y añadir explicaciones a mano.
            </p>
          )}
        </div>
        <button
          className="btn soft"
          disabled={!text.trim()}
          onClick={() => generate()}
        >
          {drafts.length ? "Regenerar desde el texto" : "Generar lecciones"}
        </button>
        {drafts.length > 0 && (
          <>
            <h3>Vista previa · {drafts.length} lecciones</h3>
            <p>
              Revisa las primeras frases aptas del texto. Puedes editar los
              títulos y las frases, una por línea. Regenerar sustituye estos
              cambios.
            </p>
            {drafts.map((d, i) => (
              <details className="panel" key={i} open={i === 0}>
                <summary>
                  {d.title} · {d.sentences.filter(Boolean).length} frases
                </summary>
                <input
                  aria-label="Título de la lección"
                  maxLength="120"
                  value={d.title}
                  onChange={(e) => change(i, { title: e.target.value })}
                />
                <textarea
                  aria-label="Frases de la lección"
                  rows="7"
                  value={d.sentences.join("\n")}
                  onChange={(e) =>
                    change(i, { sentences: e.target.value.split("\n") })
                  }
                />
                <GrammarEditor
                  lesson={d}
                  change={(patch) => change(i, patch)}
                />
                <button onClick={() => edit(drafts.filter((_, j) => i !== j))}>
                  Quitar del borrador
                </button>
              </details>
            ))}
            <button className="btn coral" onClick={save}>
              Guardar en mi biblioteca
            </button>
          </>
        )}
      </fieldset>
      <p role="status">{busy || error}</p>
    </article>
  );
}
export function Library({ initialCourse, user, features }) {
  const [list, set] = useState([]),
    [message, notify] = useState("");
  const load = () =>
    api("lessons")
      .then(set)
      .catch((e) => notify(e.message));
  useEffect(() => {
    if (user) load();
  }, [user?.id]);
  return (
    <section className="wrap section school">
      <small>Mi espacio de estudio</small>
      <h1>Lecciones personalizadas</h1>
      <p>
        La extracción de texto y el OCR son locales. Con tu confirmación, la IA
        envía el capítulo seleccionado a OpenAI. Revisa los borradores antes de
        guardarlos.
      </p>
      {!user ? (
        <article>
          <h3>Accede para crear y compartir tus lecciones</h3>
          <a href="#acceso" className="btn">
            Iniciar sesión
          </a>{" "}
          <a href="#registro">Crear cuenta gratis</a>
        </article>
      ) : (
        <div className="columns">
          <Editor
            features={features}
            initialCourse={initialCourse}
            onSave={() => {
              notify("Lecciones guardadas");
              load();
              window.scrollTo(0, 0);
            }}
          />
          <aside id="biblioteca">
            <h3>
              <BookOpen /> Mi biblioteca · {list.length}
            </h3>
            <em role="status">{message}</em>
            {!list.length && (
              <p>Aquí aparecerán tus lecciones privadas y compartidas.</p>
            )}
            {list.map((d) => (
              <a key={d.id} className="card course" href={"#material/" + d.id}>
                <small>
                  {courses[d.course].name} · {d.post ? "Compartida" : "Privada"}
                </small>
                <h3>{d.title}</h3>
                {d.size} frases · Practicar o compartir →
              </a>
            ))}
          </aside>
        </div>
      )}
    </section>
  );
}
export function Material({ id, user }) {
  const [lesson, set] = useState(null),
    [error, show] = useState(""),
    [mode, select] = useState(null),
    [busy, wait] = useState(false);
  const load = () =>
    api("lessons/" + id)
      .then(set)
      .catch((e) => show(e.message));
  useEffect(() => {
    if (user) load();
  }, [id, user?.id]);
  async function manage(action, body) {
    if (busy) return;
    if (
      action !== "share" &&
      !confirm(
        "¿Continuar? Se eliminarán " +
          (action === "delete" ? "la lección y " : "") +
          "su publicación y comentarios si existen.",
      )
    )
      return;
    wait(true);
    show("");
    try {
      const result = await api("lessons/" + id + "/" + action, { body });
      if (action === "share") go("comunidad/" + result);
      else if (action === "delete") go("personalizadas");
      else await load();
    } catch (e) {
      show(e.message);
    } finally {
      wait(false);
    }
  }
  if (!user)
    return (
      <section className="narrow">
        <a href="#acceso" className="btn">
          Inicia sesión para practicar
        </a>
      </section>
    );
  if (!lesson)
    return (
      <section className="narrow">
        {error || "Cargando…"} <a href="#comunidad">Volver al foro</a>
      </section>
    );
  if (mode !== null)
    return (
      <>
        <button onClick={() => select(null)}>← Cambiar actividad</button>
        <Trainer
          {...lesson}
          mode={mode}
          back={lesson.mine ? "#personalizadas" : "#comunidad"}
        />
      </>
    );
  return (
    <section className="wrap section school">
      <a href={lesson.mine ? "#personalizadas" : "#comunidad"}>← Volver</a>
      <h1>{lesson.title}</h1>
      <small>
        {courses[lesson.course].name} · {lesson.sentences.length} frases
      </small>
      <Grammar lesson={lesson} />
      <div className="grid">
        {modes.map((m, i) => (
          <button className="card course" key={i} onClick={() => select(i)}>
            {m.name} →
          </button>
        ))}
      </div>
      <div className="columns">
        <article>
          <h3>Contenido de la lección</h3>
          <ol>
            {lesson.sentences.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </article>
        <aside>
          {lesson.post && (
            <a className="btn soft" href={"#comunidad/" + lesson.post}>
              Abrir debate
            </a>
          )}
          {lesson.mine && (
            <>
              {lesson.post ? (
                <button onClick={() => manage("hide")}>Retirar del foro</button>
              ) : (
                <form
                  className="card"
                  onSubmit={(e) => {
                    e.preventDefault();
                    manage("share", e.currentTarget.elements.body.value);
                  }}
                >
                  <h3>Compartir en el foro</h3>
                  <textarea
                    name="body"
                    placeholder="¿Qué aprenderán tus compañeros?"
                    maxLength="500"
                    required
                  />
                  <label>
                    <input type="checkbox" required /> Tengo permiso para
                    compartir estas frases. El título y el mensaje serán
                    públicos y los estudiantes registrados podrán ver las frases
                    y ejercicios. Administración conserva el mensaje del foro
                    aunque lo retires.
                  </label>
                  <button className="btn coral" disabled={busy}>
                    Publicar lección
                  </button>
                </form>
              )}
              <button onClick={() => manage("delete")}>Eliminar lección</button>
            </>
          )}
          <p role="alert">{error}</p>
        </aside>
      </div>
    </section>
  );
}
