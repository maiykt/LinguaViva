import { createRemoteJWKSet, jwtVerify } from "jose";
import { randomInt } from "node:crypto";
import nodemailer from "nodemailer";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { enabled, origin, env, guard } from "./config.js";
const providers = {
  google: {
    issuer: "https://accounts.google.com",
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    keys: "https://www.googleapis.com/oauth2/v3/certs",
  },
  apple: {
    issuer: "https://appleid.apple.com",
    authorize: "https://appleid.apple.com/auth/authorize",
    token: "https://appleid.apple.com/auth/token",
    keys: "https://appleid.apple.com/auth/keys",
  },
};
export function installIdentity({ app, query, token, digest, session }) {
  query(
    "CREATE TABLE IF NOT EXISTS identities(provider TEXT,subject TEXT,uid INTEGER,PRIMARY KEY(provider,subject))",
  ).run();
  const pending = new Map(),
    codes = new Map();
  setInterval(() => {
    for (const map of [pending, codes])
      for (const [key, value] of map)
        if (value.until < Date.now()) map.delete(key);
  }, 60000).unref();
  const limits = rateLimit({
    windowMs: 600000,
    limit: 8,
    message: { error: "Espera unos minutos antes de reintentar." },
  });
  app.post("/api/email-code", limits, async (req, res) => {
    const email = String(req.body.email).trim().toLowerCase();
    guard(
      enabled.mail &&
        /^[^\s<>,;@]+@[^\s<>,;@]+\.[^\s<>,;@]+$/.test(email) &&
        email.length <= 254,
      "Correo inválido",
    );
    const pin = String(randomInt(100000, 1000000));
    await nodemailer
      .createTransport(env.SMTP_URL)
      .sendMail({
        from: env.MAIL_FROM,
        to: email,
        subject: "Código de LinguaViva",
        text: "Tu código es " + pin + ". Caduca en diez minutos.",
      });
    codes.set(email, { pin, until: Date.now() + 600000, attempts: 0 });
    res.json(true);
  });
  for (const [name, p] of Object.entries(providers)) {
    if (!enabled[name]) continue;
    const apple = name === "apple",
      prefix = name.toUpperCase();
    const client_id = env[prefix + "_CLIENT_ID"],
      client_secret = env[prefix + "_CLIENT_SECRET"];
    const path = "/oauth/" + name,
      redirect_uri = origin + path + "/callback";
    const keys = createRemoteJWKSet(new URL(p.keys));
    app.get(path, limits, (req, res) => {
      const state = token(),
        nonce = token(),
        browser = token();
      pending.set(state, { name, nonce, browser, until: Date.now() + 600000 });
      res.cookie("oauth", browser, {
        httpOnly: true,
        sameSite: apple ? "none" : "lax",
        secure: origin.startsWith("https:"),
        maxAge: 600000,
        path,
      });
      const params = new URLSearchParams({
        client_id,
        redirect_uri,
        state,
        nonce,
        response_type: "code",
        scope: apple ? "name email" : "openid email profile",
        response_mode: apple ? "form_post" : "query",
      });
      res.redirect(p.authorize + "?" + params);
    });
    app[apple ? "post" : "get"](
      path + "/callback",
      express.urlencoded({ extended: false }),
      async (req, res) => {
        try {
          const { state, code } = apple ? req.body : req.query;
          const attempt = pending.get(state);
          guard(
            attempt &&
              attempt.name === name &&
              attempt.until > Date.now() &&
              attempt.browser ===
                req.headers.cookie?.match(/(?:^|; )oauth=([a-f0-9]+)/)?.[1] &&
              typeof code === "string",
          );
          pending.delete(state);
          const response = await fetch(p.token, {
            method: "POST",
            body: new URLSearchParams({
              code,
              client_id,
              client_secret,
              redirect_uri,
              grant_type: "authorization_code",
            }),
            signal: AbortSignal.timeout(12000),
          });
          guard(response.ok);
          const { payload } = await jwtVerify(
            (await response.json()).id_token,
            keys,
            {
              issuer: p.issuer,
              audience: client_id,
              algorithms: ["RS256"],
              requiredClaims: ["exp", "sub", "iat"],
            },
          );
          guard(payload.nonce === attempt.nonce);
          let uid = query(
            "SELECT uid FROM identities WHERE provider=? AND subject=?",
          ).get(name, payload.sub)?.uid;
          if (!uid) {
            // Never attach a provider to an existing password account solely by email.
            guard(
              payload.email && [true, "true"].includes(payload.email_verified),
            );
            const email = payload.email.toLowerCase();
            if (query("SELECT id FROM users WHERE email=?").get(email))
              return res.redirect("/?auth=existing#acceso");
            const profile = {
              name: (payload.name || "Estudiante").slice(0, 50),
              since: Date.now(),
              results: [],
              goal: 10,
            };
            uid = query("INSERT INTO users(email,profile) VALUES(?,?)").run(
              email,
              JSON.stringify(profile),
            ).lastInsertRowid;
            query("INSERT INTO identities VALUES(?,?,?)").run(
              name,
              payload.sub,
              uid,
            );
          }
          session(res, uid, false);
          res.redirect("/#perfil");
        } catch {
          return res.redirect("/?auth=failed#acceso");
        }
      },
    );
  }
  return (email, pin) => {
    if (!enabled.mail) return;
    const entry = codes.get(email);
    guard(
      entry &&
        entry.until > Date.now() &&
        ++entry.attempts <= 5 &&
        entry.pin === pin,
      "Código de correo incorrecto o caducado",
    );
    codes.delete(email);
  };
}
