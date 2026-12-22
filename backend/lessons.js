import { validateContent } from "./chapters.js";
import { courses, categories } from "../src/catalog.js";
import { guard, requireUser } from "./config.js";

export function installLessons({ app, query, insertPost, field }) {
  query(`CREATE TABLE IF NOT EXISTS lessons(
id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER NOT NULL, course INTEGER NOT NULL,
title TEXT NOT NULL, sentences TEXT NOT NULL, post INTEGER UNIQUE)`).run();
  if (
    !query("PRAGMA table_info(lessons)")
      .all()
      .some((col) => col.name === "detail")
  )
    query(
      "ALTER TABLE lessons ADD COLUMN detail TEXT NOT NULL DEFAULT '{}'",
    ).run();
  query(`CREATE TRIGGER IF NOT EXISTS hide_lesson AFTER DELETE ON posts
BEGIN UPDATE lessons SET post=NULL WHERE post=OLD.id; END`).run();

  app.use("/api/lessons", requireUser);
  app.get("/api/lessons", (req, res) => {
    res.json(
      query(
        "SELECT id,course,title,post,json_array_length(sentences) AS size FROM lessons WHERE owner=? ORDER BY id DESC",
      ).all(req.user.id),
    );
  });
  app.get("/api/lessons/:id", (req, res) => {
    const row = query(
      "SELECT * FROM lessons WHERE id=? AND (owner=? OR post IS NOT NULL)",
    ).get(req.params.id, req.user.id);
    guard(row, "Esta lección es privada o ya no está disponible.");
    res.json({
      id: row.id,
      title: row.title,
      course: row.course,
      sentences: JSON.parse(row.sentences),
      ...JSON.parse(row.detail),
      mine: row.owner === req.user.id,
      post: row.post,
    });
  });
  app.post("/api/lessons", (req, res) => {
    const { course, lessons } = req.body;
    guard(
      Number.isInteger(course) &&
        courses[course] &&
        Array.isArray(lessons) &&
        lessons.length > 0 &&
        lessons.length <= 30,
    );
    const rows = lessons.map((d) => {
      const { title, sentences, grammar, questions } = validateContent(
        course,
        d,
      );
      return [
        req.user.id,
        course,
        title,
        JSON.stringify(sentences),
        JSON.stringify({ grammar, questions }),
      ];
    });
    const insert = query(
      "INSERT INTO lessons(owner,course,title,sentences,detail) VALUES(?,?,?,?,?)",
    );
    query("BEGIN").run();
    try {
      const ids = rows.map((row) => insert.run(...row).lastInsertRowid);
      query("COMMIT").run();
      res.json(ids);
    } catch (error) {
      query("ROLLBACK").run();
      throw error;
    }
  });
  app.post("/api/lessons/:id/:action", (req, res) => {
    const row = query("SELECT * FROM lessons WHERE id=? AND owner=?").get(
      req.params.id,
      req.user.id,
    );
    guard(row, "Solo el autor puede gestionar la lección.");
    const { action } = req.params;
    if (action === "share") {
      if (row.post) return res.json(row.post);
      const post = insertPost({
        author: JSON.parse(req.user.profile).name,
        course: row.course,
        category: categories.indexOf("Recursos y libros"),
        title: row.title,
        body: field(req.body.body, 500),
        lessonId: row.id,
        time: Date.now(),
        votes: [],
        comments: [],
      }).lastInsertRowid;
      query("UPDATE lessons SET post=? WHERE id=?").run(post, row.id);
      return res.json(post);
    }
    guard(action === "hide" || action === "delete");
    if (row.post) query("DELETE FROM posts WHERE id=?").run(row.post);
    if (action === "delete")
      query("DELETE FROM lessons WHERE id=?").run(row.id);
    res.json(true);
  });
}
