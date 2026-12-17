import { courses, meanings, units, nextQuestion } from "../src/catalog.js";
import { accuracy, xp } from "../src/core.js";
import { guard, requireUser, origin } from "./config.js";
export function grade({ course, unit, test, history, seconds }) {
  guard(
    Number.isInteger(course) &&
      courses[course] &&
      Number.isInteger(unit) &&
      units[unit] &&
      typeof test === "boolean" &&
      (!test || unit === 0),
  );
  guard(
    Number.isInteger(seconds) &&
      seconds >= 0 &&
      seconds <= 86400 &&
      Array.isArray(history) &&
      history.length === (test ? 20 : 10),
  );
  const verified = [];
  for (const { id, answer } of history) {
    guard(
      nextQuestion(verified, test, unit).id === id &&
        typeof answer === "string" &&
        answer.length <= 256,
    );
    const expected =
      test && verified.length % 3 === 2
        ? courses[course].words[id]
        : meanings[id];
    verified.push({ id, answer, ok: answer === expected });
  }
  return {
    course,
    unit,
    test,
    seconds,
    history: verified,
    time: Date.now(),
    verified: true,
  };
}
export function week(time) {
  const date = new Date(time);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}
export function ranking(results) {
  const points = new Map();
  for (const r of results) {
    if (!r.verified || r.test || week(r.time) !== week(Date.now())) continue;
    const key = r.course + "-" + r.unit;
    points.set(key, Math.max(points.get(key) || 0, xp(r)));
  }
  return [...points.values()].reduce((a, b) => a + b, 0);
}
export function installProgress({ app, query, token }) {
  query(
    "CREATE TABLE IF NOT EXISTS certificates(code TEXT PRIMARY KEY,uid INTEGER,course INTEGER,name TEXT,issued INTEGER,UNIQUE(uid,course))",
  ).run();
  query(
    "CREATE TABLE IF NOT EXISTS friends(sender INTEGER,recipient INTEGER,accepted INTEGER DEFAULT 0,PRIMARY KEY(sender,recipient))",
  ).run();
  app.get("/api/league", requireUser, (req, res) => {
    const people = query("SELECT id,profile FROM users").all();
    const relationships = query(
      "SELECT * FROM friends WHERE sender=? OR recipient=?",
    ).all(req.user.id, req.user.id);
    const scores = people
      .map(({ id, profile: raw }) => {
        const profile = JSON.parse(raw);
        const name = profile.name;
        const points = ranking(profile.results);
        const link = relationships.find(
          (r) => id !== req.user.id && (r.sender === id || r.recipient === id),
        );
        return {
          id,
          name,
          points,
          status: link?.accepted
            ? "Amigos"
            : link?.sender === id
              ? "Aceptar"
              : link
                ? "Enviada"
                : "Añadir",
          tier: points >= 100 ? "Diamante" : points >= 50 ? "Oro" : "Bronce",
        };
      })
      .sort((a, b) => b.points - a.points);
    res.json(scores);
  });
  app.post("/api/friend", requireUser, (req, res) => {
    const from = req.user.id,
      to = req.body.id;
    guard(
      Number.isInteger(to) &&
        from !== to &&
        query("SELECT id FROM users WHERE id=?").get(to),
    );
    if (req.body.remove)
      query(
        "DELETE FROM friends WHERE (sender=? AND recipient=?) OR (sender=? AND recipient=?)",
      ).run(from, to, to, from);
    else if (
      !query(
        "UPDATE friends SET accepted=1 WHERE sender=? AND recipient=?",
      ).run(to, from).changes
    )
      query("INSERT OR IGNORE INTO friends(sender,recipient) VALUES(?,?)").run(
        from,
        to,
      );
    res.json(true);
  });
  app.post("/api/certificate", requireUser, (req, res) => {
    const { course } = req.body,
      { results, name } = JSON.parse(req.user.profile);
    guard(
      Number.isInteger(course) &&
        courses[course] &&
        units.every((_, unit) =>
          results.some(
            (r) =>
              r.verified &&
              r.course === course &&
              !r.test &&
              r.unit === unit &&
              accuracy(r) >= 70,
          ),
        ),
      "Supera las cuatro lecciones con al menos un 70 % en esta versión.",
    );
    query("INSERT OR IGNORE INTO certificates VALUES(?,?,?,?,?)").run(
      token(),
      req.user.id,
      course,
      name,
      Date.now(),
    );
    res.json(
      query("SELECT code FROM certificates WHERE uid=? AND course=?").get(
        req.user.id,
        course,
      ).code,
    );
  });
  app.get("/api/certificate/:code", (req, res) => {
    const row = query(
      "SELECT name,course,issued FROM certificates WHERE code=?",
    ).get(req.params.code);
    guard(row, "Constancia no encontrada");
    res.json({ ...row, url: origin + "/#constancia/" + req.params.code });
  });
}
