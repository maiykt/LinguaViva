import { installAdmin } from "./backend/admin.js";
import { installChapters } from "./backend/chapters.js";
import { installOcr } from "./backend/ocr.js";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { production, origin, env, guard } from "./backend/config.js";
import { installIdentity } from "./backend/identity.js";
import { installServices, installBilling } from "./backend/services.js";
import { installLessons } from "./backend/lessons.js";
import { installProgress, grade } from "./backend/progress.js";
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync, createHash } from "node:crypto";
import { courses, categories } from "./src/catalog.js";
const db = new DatabaseSync(process.env.DB_FILE || "lingua.sqlite");
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,password TEXT,recovery TEXT,profile TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, data TEXT);
CREATE TABLE IF NOT EXISTS reports(uid INTEGER, data TEXT);
`);
const query = (sql) => db.prepare(sql);
const token = () => randomBytes(24).toString("hex");
const digest = (value) => createHash("sha256").update(value).digest("hex");
const hash = (password, salt = token()) =>
  salt + ":" + scryptSync(password, salt, 64).toString("hex");
const app = express();
app.disable("x-powered-by");
if (production) {
  guard(!process.argv.includes("--dev"), "Usa el build de producción");
  app.set("trust proxy", "loopback");
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          scriptSrc: ["'self'", "'wasm-unsafe-eval'"],
          workerSrc: ["'self'"],
          imgSrc: ["'self'", "data:"],
        },
      },
    }),
  );
}
installOcr(app);
const expiry = installBilling(app, query);
app.use(
  "/api",
  rateLimit({
    windowMs: 60000,
    limit: 160,
    message: { error: "Demasiadas solicitudes" },
  }),
);
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 600000,
    limit: 15,
    message: { error: "Espera unos minutos antes de reintentar." },
  }),
);
app.use(express.json({ limit: "256kb" }));
function check(valid, message = "Revisa los datos") {
  if (!valid) throw new Error(message);
}
function field(value, max = 100) {
  check(typeof value === "string" && value.trim() && value.length <= max);
  return value.trim();
}
const insertPost = (data) =>
  query("INSERT INTO posts(data) VALUES(?)").run(JSON.stringify(data));
if (!production && !query("SELECT id FROM posts LIMIT 1").get()) {
  for (const [author, course, category, title, body] of [
    [
      "Javier López",
      2,
      2,
      "¿Cómo mejorar la comprensión auditiva en alemán?",
      "Busco pódcasts para principiantes.",
    ],
    [
      "Marco Rossi",
      3,
      3,
      "Expresiones italianas que no salen en los libros",
      "In bocca al lupo significa buena suerte. ¿Cuáles conocéis?",
    ],
    [
      "Lucía Fernández",
      0,
      1,
      "¿Alguien para practicar conversación en inglés 15 min al día?",
      "Podemos empezar con presentaciones.",
    ],
    [
      "Carlos Mendoza",
      1,
      0,
      "¿Cómo diferenciar «en» y «dans» en francés?",
      "Siempre me confundo al decir «en Francia» o «en la caja». ¿Algún truco mental?",
    ],
  ])
    insertPost({
      author,
      course,
      category,
      title,
      body,
      time: Date.now(),
      votes: [],
      comments:
        course === 1
          ? [
              {
                author: "Elena R.",
                body: "Para Francia usamos en France. Para el interior de la caja, dans la boîte.",
              },
            ]
          : [],
    });
}
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (production && req.method === "POST" && req.headers.origin !== origin)
    return res.sendStatus(403);
  if (req.method === "POST" && !req.is("application/json"))
    return res.sendStatus(415);
  req.key = digest(
    req.headers.cookie?.match(/(?:^|; )sid=([a-f0-9]+)/)?.[1] || "",
  );
  req.user = query(
    "SELECT users.* FROM users JOIN sessions ON users.id=uid WHERE token=? AND expires>?",
  ).get(req.key, Date.now());
  next();
});
const view = (user) =>
  user
    ? {
        id: user.id,
        email: user.email,
        ...JSON.parse(user.profile),
        proUntil: expiry(user.id),
        admin: user.id === Number(env.ADMIN_USER_ID),
      }
    : null;
function session(res, uid, remember) {
  const sid = token(),
    ttl = remember ? 2592000000 : 86400000;
  query("DELETE FROM sessions WHERE expires<=?").run(Date.now());
  query("INSERT INTO sessions VALUES(?,?,?)").run(
    digest(sid),
    uid,
    Date.now() + ttl,
  );
  res.cookie("sid", sid, {
    httpOnly: true,
    secure: origin.startsWith("https:"),
    sameSite: "lax",
    maxAge: remember ? ttl : undefined,
  });
}
const verify = installIdentity({ app, query, token, digest, session });
installAdmin({ app, query, field });
installChapters(app, expiry);
installLessons({ app, query, insertPost, field });
installProgress({ app, query, token });
installServices(app, expiry);
app.get("/api/me", (req, res) => res.json(view(req.user)));
app.post("/api/logout", (req, res) => {
  query("DELETE FROM sessions WHERE token=?").run(req.key);
  res.clearCookie("sid").json(null);
});
app.post("/api/auth", (req, res) => {
  const { mode, password, remember, name, code } = req.body;
  const email = field(req.body.email, 254).toLowerCase();
  check(
    /^\S+@\S+\.\S+$/.test(email) &&
      typeof password === "string" &&
      password.length >= 8 &&
      password.length <= 128,
    "Usa un correo válido y una contraseña de 8 a 128 caracteres.",
  );
  let user = query("SELECT * FROM users WHERE email=?").get(email);
  let recovery;
  if (mode === "register") {
    check(!user, "Ya existe una cuenta con ese correo.");
    verify(email, req.body.pin);
    recovery = token();
    query(
      "INSERT INTO users(email,password,recovery,profile) VALUES(?,?,?,?)",
    ).run(
      email,
      hash(password),
      digest(recovery),
      JSON.stringify({
        name: field(name, 50),
        goal: 10,
        results: [],
        since: Date.now(),
      }),
    );
  } else if (mode === "reset") {
    check(
      user && digest(field(code)) === user.recovery,
      "Código o correo incorrecto",
    );
    recovery = token();
    query("UPDATE users SET password=?, recovery=? WHERE id=?").run(
      hash(password),
      digest(recovery),
      user.id,
    );
    query("DELETE FROM sessions WHERE uid=?").run(user.id);
  } else
    check(
      user?.password &&
        hash(password, user.password.split(":")[0]) === user.password,
      "Correo o contraseña incorrectos",
    );
  user = query("SELECT * FROM users WHERE email=?").get(email);
  session(res, user.id, remember);
  res.json({ user: view(user), recovery });
});
app.get("/api/posts", (req, res) =>
  res.json(
    query("SELECT * FROM posts ORDER BY id DESC")
      .all()
      .map(({ id, data }) => {
        const { votes, ...post } = JSON.parse(data);
        return {
          ...post,
          id,
          count: votes.length,
          voted: votes.includes(req.user?.id),
        };
      }),
  ),
);
app.post("/api/:action", (req, res) => {
  const user = req.user;
  check(user, "Inicia sesión para continuar");
  const profile = JSON.parse(user.profile);
  const { id, body, title, category, course, goal, name, location, result } =
    req.body;
  const author = profile.name;
  switch (req.params.action) {
    case "profile":
      check(Number.isInteger(goal) && goal > 0 && goal <= 180);
      Object.assign(profile, {
        name: field(name, 50),
        goal,
        location: String(location || "").slice(0, 80),
      });
      break;
    case "result":
      profile.results.push(grade(result));
      break;
    case "moderate": {
      guard(user.id === Number(env.ADMIN_USER_ID) && Number.isInteger(id));
      if (req.body.comment === undefined)
        query("DELETE FROM posts WHERE id=?").run(id);
      else {
        const post = JSON.parse(
          query("SELECT data FROM posts WHERE id=?").get(id).data,
        );
        guard(
          Number.isInteger(req.body.comment) && post.comments[req.body.comment],
        );
        post.comments.splice(req.body.comment, 1);
        query("UPDATE posts SET data=? WHERE id=?").run(
          JSON.stringify(post),
          id,
        );
      }
      return res.json(true);
    }
    case "post":
      check(
        Number.isInteger(course) &&
          courses[course] &&
          Number.isInteger(category) &&
          categories[category],
      );
      insertPost({
        author,
        category,
        course,
        title: field(title, 180),
        body: field(body, 2000),
        time: Date.now(),
        votes: [],
        comments: [],
      });
      return res.json(true);
    case "comment":
    case "vote": {
      const post = JSON.parse(
        query("SELECT data FROM posts WHERE id=?").get(id).data,
      );
      if (req.params.action === "comment")
        post.comments.push({ author, body: field(body, 1000) });
      else
        post.votes = post.votes.includes(user.id)
          ? post.votes.filter((i) => i !== user.id)
          : [...post.votes, user.id];
      query("UPDATE posts SET data=? WHERE id=?").run(JSON.stringify(post), id);
      return res.json(true);
    }
    case "report":
      query("INSERT INTO reports VALUES(?,?)").run(user.id, field(body, 1000));
      return res.json(true);
    default:
      return res.sendStatus(404);
  }
  query("UPDATE users SET profile=? WHERE id=?").run(
    JSON.stringify(profile),
    user.id,
  );
  res.json(view({ ...user, profile: JSON.stringify(profile) }));
});
app.use((err, req, res, next) => {
  const safe = err.constructor === Error && !err.code;
  res.status(safe ? 400 : 500).json({
    error: safe
      ? err.message
      : "No se pudo completar la operación. Inténtalo de nuevo.",
  });
});
if (process.argv.includes("--dev")) {
  const { createServer } = await import("vite");
  app.use(
    (await createServer({ server: { middlewareMode: true } })).middlewares,
  );
} else app.use(express.static("dist"));
app.listen(Number(process.env.PORT || 3000), "127.0.0.1", () =>
  console.log("LinguaViva lista"),
);
