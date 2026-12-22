import React, { useEffect, useState } from "react";
import { ThumbsUp, MessageSquare } from "lucide-react";
import { courses, categories } from "./catalog";
import { api, go } from "./core";
export default function Forum({ user, focus }) {
  const [posts, set] = useState([]),
    [course, filter] = useState(-1),
    [query, search] = useState(""),
    [category, choose] = useState(-1),
    [popular, sort] = useState(false),
    [newPost, open] = useState(false),
    [expanded, expand] = useState(focus || 4);
  const [onlyLessons, filterLessons] = useState(false);
  useEffect(() => {
    if (focus && posts.length)
      document.getElementById("post-" + focus)?.scrollIntoView();
  }, [focus, posts.length]);
  const load = () => api("posts").then(set);
  useEffect(() => {
    load();
  }, []);
  async function mutate(action, data) {
    if (!user) return go("acceso");
    try {
      await api(action, data);
      await load();
      return true;
    } catch (e) {
      alert(e.message);
    }
  }
  async function publish(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (
      await mutate("post", {
        ...data,
        course: Number(data.course),
        category: Number(data.category),
      })
    ) {
      open(false);
      filter(-1);
      choose(-1);
      search("");
      sort(false);
      filterLessons(false);
    }
  }
  const visible = posts.filter(
    (p) =>
      (!onlyLessons || p.lessonId) &&
      (course === -1 || course === p.course) &&
      (category === -1 || category === p.category) &&
      [p.title, p.author, p.body, ...p.comments.map((c) => c.body)]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  if (popular) visible.sort((a, b) => b.count - a.count);
  const members = new Map();
  posts.forEach((p) =>
    p.comments.forEach((c) =>
      members.set(c.author, (members.get(c.author) || 0) + 1),
    ),
  );
  return (
    <div className="wrap section">
      <small>01 / Foro de estudiantes</small>
      <h1>Comunidad LinguaViva</h1>
      <p className="lead">
        Conecta con estudiantes de todo el mundo, resuelve dudas y abre nuevos
        foros de debate.
      </p>
      <p className="panel">
        Los temas y comentarios son públicos. Administración conserva un
        registro de lo escrito incluso después de eliminarlo. Evita publicar
        información privada.
      </p>
      <div className="between filters">
        <input
          type="search"
          aria-label="Buscar"
          placeholder="Buscar foros, temas o palabras clave…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button
          className="btn coral"
          onClick={() => (user ? open(!newPost) : go("acceso"))}
        >
          {newPost ? "Cancelar" : "+ Abrir nuevo foro"}
        </button>
      </div>
      {newPost && (
        <form className="card" onSubmit={publish}>
          <input required name="title" maxLength="180" placeholder="Título" />
          <textarea
            required
            name="body"
            maxLength="2000"
            placeholder="Comparte tu duda"
          />
          <select name="course" defaultValue={Math.max(0, course)}>
            {courses.map((c, i) => (
              <option key={i} value={i}>
                {c.name}
              </option>
            ))}
          </select>
          <select name="category">
            {categories.map((c, i) => (
              <option key={i} value={i}>
                {c}
              </option>
            ))}
          </select>
          <button className="btn">Publicar foro</button>
        </form>
      )}
      <div className="row chips">
        {["Todos los idiomas", ...courses.map((c) => c.name)].map(
          (label, i) => (
            <button
              key={label}
              className={course === i - 1 ? "btn" : ""}
              onClick={() => filter(i - 1)}
            >
              {label}
            </button>
          ),
        )}
        <select
          value={Number(popular)}
          onChange={(e) => sort(e.target.value === "1")}
        >
          <option value="0">Más recientes</option>
          <option value="1">Más votados</option>
        </select>
      </div>
      <button
        className={onlyLessons ? "btn" : "soft"}
        aria-pressed={onlyLessons}
        onClick={() => filterLessons(!onlyLessons)}
      >
        Solo lecciones compartidas
      </button>
      <div className="columns">
        <aside>
          {!visible.length && "Sin resultados"}
          {visible.map((p) => (
            <article id={"post-" + p.id} key={p.id}>
              <div className="between">
                <div className="row">
                  <b className="code">{p.author[0]}</b>
                  <div>
                    {p.author}
                    <br />
                    <time>{new Date(p.time).toLocaleString("es")}</time>
                  </div>
                </div>
                <small className="mint">
                  {courses[p.course].name} · {categories[p.category]}
                </small>
              </div>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              {p.lessonId && (
                <p>
                  <a className="btn soft" href={"#material/" + p.lessonId}>
                    Practicar lección →
                  </a>
                </p>
              )}
              {user?.admin && (
                <button
                  onClick={() =>
                    confirm("¿Eliminar debate?") &&
                    mutate("moderate", { id: p.id })
                  }
                >
                  Eliminar debate
                </button>
              )}
              <button
                className={p.voted ? "active" : "soft"}
                onClick={() => mutate("vote", { id: p.id })}
              >
                <ThumbsUp size={16} /> {p.count} votos
              </button>
              <button onClick={() => expand(expanded === p.id ? null : p.id)}>
                <MessageSquare size={16} /> {p.comments.length} comentarios
              </button>
              {expanded === p.id && (
                <div className="panel">
                  {p.comments.map((c, i) => (
                    <article key={i}>
                      <b>{c.author}</b>
                      <br />
                      {c.body}
                      {user?.admin && (
                        <button
                          onClick={() =>
                            confirm("¿Eliminar comentario?") &&
                            mutate("moderate", { id: p.id, comment: i })
                          }
                        >
                          Eliminar comentario
                        </button>
                      )}
                    </article>
                  ))}
                  <form
                    className="row"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const f = e.currentTarget;
                      if (
                        await mutate("comment", {
                          id: p.id,
                          body: f.elements.body.value,
                        })
                      )
                        f.reset();
                    }}
                  >
                    <input
                      name="body"
                      required
                      maxLength="1000"
                      placeholder="Escribe un comentario…"
                    />
                    <button className="btn">Publicar comentario</button>
                  </form>
                </div>
              )}
            </article>
          ))}
        </aside>
        <aside>
          <article>
            <h3>Categorías populares</h3>
            {categories.map((label, i) => (
              <button
                key={label}
                className={"between panel " + (category === i ? "active" : "")}
                onClick={() => choose(category === i ? -1 : i)}
              >
                {label}
                <b>{posts.filter((p) => p.category === i).length}</b>
              </button>
            ))}
          </article>
          <article>
            <h3>Miembros más colaboradores</h3>
            {[...members]
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([name, count]) => (
                <p className="between" key={name}>
                  {name}
                  <em>{count}</em>
                </p>
              ))}
          </article>
          <article className="mint">
            Espacio abierto y respetuoso. Anima a los demás y disfruta
            practicando.
          </article>
        </aside>
      </div>
    </div>
  );
}
