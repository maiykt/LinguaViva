import { guard, env, requireUser } from "./config.js";
import { lessonTypes } from "../src/lessons/types.js";
import { validateContent } from "./chapters.js";

export function installAdmin({ app, query, field }) {
  query(
    "CREATE TABLE IF NOT EXISTS editorial(id INTEGER PRIMARY KEY AUTOINCREMENT,course INTEGER,content TEXT)",
  ).run();
  query(
    "CREATE TABLE IF NOT EXISTS news(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,body TEXT,date INTEGER,created INTEGER)",
  ).run();
  query(
    "CREATE TABLE IF NOT EXISTS forum_log(id INTEGER PRIMARY KEY AUTOINCREMENT,thread INTEGER,kind TEXT,author TEXT,title TEXT,body TEXT,time INTEGER)",
  ).run();
  // Capture the existing forum once. Database triggers cover moderation and cascading removal of shared lessons.
  if (
    !query(
      "SELECT name FROM sqlite_master WHERE type='trigger' AND name='log_post'",
    ).get()
  ) {
    query("BEGIN").run();
    try {
      query(
        `INSERT INTO forum_log(thread,kind,author,title,body,time) SELECT id,'Tema previo',data->>'author',data->>'title',data->>'body',data->>'time' FROM posts`,
      ).run();
      query(
        `INSERT INTO forum_log(thread,kind,author,title,body,time) SELECT p.id,'Comentario previo',j.value->>'author',p.data->>'title',j.value->>'body',NULL FROM posts p,json_each(p.data,'$.comments') j`,
      ).run();
      query(`CREATE TRIGGER log_post AFTER INSERT ON posts BEGIN
INSERT INTO forum_log(thread,kind,author,title,body,time) VALUES(NEW.id,'Tema',NEW.data->>'author',NEW.data->>'title',NEW.data->>'body',NEW.data->>'time'); END`).run();
      query(`CREATE TRIGGER log_reply AFTER UPDATE ON posts WHEN json_array_length(NEW.data,'$.comments')>json_array_length(OLD.data,'$.comments') BEGIN
INSERT INTO forum_log(thread,kind,author,title,body,time) VALUES(NEW.id,'Comentario',NEW.data->>'$.comments[#-1].author',NEW.data->>'title',NEW.data->>'$.comments[#-1].body',unixepoch('subsec')*1000); END`).run();
      query(`CREATE TRIGGER log_removed AFTER DELETE ON posts BEGIN
INSERT INTO forum_log(thread,kind,author,title,body,time) VALUES(OLD.id,'Tema retirado',OLD.data->>'author',OLD.data->>'title',OLD.data->>'body',unixepoch('subsec')*1000); END`).run();
      query(`CREATE TRIGGER log_reply_removed AFTER UPDATE ON posts WHEN json_array_length(NEW.data,'$.comments')<json_array_length(OLD.data,'$.comments') BEGIN
INSERT INTO forum_log(thread,kind,author,title,body,time)
SELECT OLD.id,'Comentario retirado',j.value->>'author',OLD.data->>'title',j.value->>'body',unixepoch('subsec')*1000 FROM json_each(OLD.data,'$.comments') j
WHERE (SELECT count(*) FROM json_each(NEW.data,'$.comments') n WHERE n.value=j.value)<(SELECT count(*) FROM json_each(OLD.data,'$.comments') o WHERE o.value=j.value) LIMIT 1; END`).run();
      query("COMMIT").run();
    } catch (e) {
      query("ROLLBACK").run();
      throw e;
    }
  }
  app.get("/api/news", (req, res) =>
    res.json(query("SELECT * FROM news ORDER BY created DESC,id DESC").all()),
  );
  app.get("/api/editorial", (req, res) =>
    res.json(
      query("SELECT * FROM editorial ORDER BY id DESC")
        .all()
        .map(({ id, course, content }) => ({
          id,
          course,
          ...JSON.parse(content),
        })),
    ),
  );
  app.use("/api/admin", requireUser, (req, res, next) => {
    if (req.user.id !== Number(env.ADMIN_USER_ID))
      return res
        .status(403)
        .json({ error: "Acceso reservado a administración." });
    next();
  });
  app.get("/api/admin/log", (req, res) => {
    const term = String(req.query.q || "").slice(0, 120);
    res.json(
      query(
        `SELECT * FROM forum_log WHERE id<? AND instr(lower(author||' '||title||' '||body),lower(?))>0 ORDER BY id DESC LIMIT 50`,
      ).all(Number(req.query.before) || Number.MAX_SAFE_INTEGER, term),
    );
  });
  app.post("/api/admin/:section", (req, res) => {
    const { section } = req.params;
    guard(["news", "editorial"].includes(section));
    const { id, remove, title, body, date, course } = req.body;
    if (id != null)
      guard(
        Number.isInteger(id) &&
          query("SELECT id FROM " + section + " WHERE id=?").get(id),
        "El contenido ya no existe.",
      );
    if (remove) {
      guard(id);
      query("DELETE FROM " + section + " WHERE id=?").run(id);
    } else if (section === "news") {
      guard(
        date === null ||
          (Number.isSafeInteger(date) &&
            Number.isFinite(new Date(date).getTime())),
      );
      const values = [field(title, 120), field(body, 4000), date];
      if (id)
        query("UPDATE news SET title=?,body=?,date=? WHERE id=?").run(
          ...values,
          id,
        );
      else
        query("INSERT INTO news(title,body,date,created) VALUES(?,?,?,?)").run(
          ...values,
          Date.now(),
        );
    } else {
      const { type = "mixed", translations = [] } = req.body;
      guard(Object.hasOwn(lessonTypes, type) && typeof type === "string");
      const { quiz, pairs } = lessonTypes[type];
      const data = validateContent(
        course,
        quiz
          ? { ...req.body, sentences: [] }
          : ["translation", "conversation"].includes(type)
            ? { ...req.body, questions: [], grammar: "" }
            : req.body,
        { quiz, allowWords: pairs },
      );
      if (quiz) guard(data.questions.length, "Añade al menos una pregunta.");
      if (pairs) {
        guard(
          Array.isArray(translations) &&
            translations.length === data.sentences.length,
          "Escribe una respuesta por cada línea.",
        );
        data.translations = translations.map((line) => field(line, 180));
      }
      const content = JSON.stringify({ ...data, type });
      if (id)
        query("UPDATE editorial SET course=?,content=? WHERE id=?").run(
          course,
          content,
          id,
        );
      else
        query("INSERT INTO editorial(course,content) VALUES(?,?)").run(
          course,
          content,
        );
    }
    res.json(true);
  });
}
