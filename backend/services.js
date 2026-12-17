import Stripe from "stripe";
import OpenAI from "openai";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { enabled, env, origin, requireUser, guard } from "./config.js";
import { courses } from "../src/catalog.js";
export function installBilling(app, query, client) {
  query(
    "CREATE TABLE IF NOT EXISTS passes(payment TEXT PRIMARY KEY,uid INTEGER,expires INTEGER,revoked INTEGER DEFAULT 0)",
  ).run();
  const expiry = (uid) =>
    query(
      "SELECT max(expires) AS until FROM passes WHERE uid=? AND revoked=0",
    ).get(uid).until || 0;
  if (!enabled.checkout) return expiry;
  const stripe = client ?? new Stripe(env.STRIPE_SECRET_KEY);
  app.post(
    "/stripe/webhook",
    express.raw({ type: "application/json" }),
    async (req, res) => {
      let event;
      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          req.get("stripe-signature"),
          env.STRIPE_WEBHOOK_SECRET,
        );
      } catch {
        return res.sendStatus(400);
      }
      const data = event.data.object;
      if (
        event.type === "charge.refunded" &&
        data.refunded &&
        data.payment_intent
      ) {
        query(
          "INSERT INTO passes(payment,revoked) VALUES(?,1) ON CONFLICT(payment) DO UPDATE SET revoked=1",
        ).run(data.payment_intent);
      }
      if (
        [
          "checkout.session.completed",
          "checkout.session.async_payment_succeeded",
        ].includes(event.type) &&
        data.payment_status === "paid" &&
        data.metadata?.app === origin
      ) {
        const uid = Number(data.client_reference_id);
        const { data: items } = await stripe.checkout.sessions.listLineItems(
          data.id,
        );
        guard(
          items.length === 1 &&
            items[0].price.id === env.STRIPE_PRICE_ID &&
            data.payment_intent &&
            query("SELECT id FROM users WHERE id=?").get(uid),
        );
        query(
          "INSERT OR IGNORE INTO passes(payment,uid,expires) VALUES(?,?,?)",
        ).run(
          data.payment_intent,
          uid,
          Math.max(expiry(uid), event.created * 1000) + 30 * 86400000,
        );
      }
      res.sendStatus(200);
    },
  );
  return expiry;
}
export function installServices(app, expiry, aiClient) {
  const openai = enabled.ai
    ? (aiClient ?? new OpenAI({ timeout: 25000, maxRetries: 1 }))
    : null;
  app.get("/api/features", (req, res) => res.json(enabled));
  app.post("/api/checkout", requireUser, async (req, res) => {
    guard(
      enabled.checkout && expiry(req.user.id) <= Date.now(),
      "El pase no está disponible",
    );
    const stripe = new Stripe(env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: String(req.user.id),
      metadata: { app: origin },
      line_items: [{ price: env.STRIPE_PRICE_ID, quantity: 1 }],
      success_url: origin + "/?checkout=return#planes",
      cancel_url: origin + "/#planes",
    });
    res.json({ url: session.url });
  });
  app.post(
    "/api/tutor",
    requireUser,
    rateLimit({
      windowMs: 3600000,
      limit: 30,
      keyGenerator: (req) => String(req.user.id),
      message: { error: "Límite de 30 mensajes por hora alcanzado." },
    }),
    async (req, res) => {
      guard(
        openai && (!enabled.checkout || expiry(req.user.id) > Date.now()),
        "El tutor no está disponible para tu cuenta.",
      );
      const { course, messages } = req.body;
      guard(
        Number.isInteger(course) &&
          courses[course] &&
          Array.isArray(messages) &&
          messages.length <= 9 &&
          messages.length % 2 === 1,
      );
      const input = messages.map((content, i) => {
        guard(
          typeof content === "string" &&
            content.trim() &&
            content.length <= (i % 2 ? 4000 : 600),
        );
        return { role: i % 2 ? "assistant" : "user", content };
      });
      const response = await openai.responses.create({
        model: env.OPENAI_MODEL,
        store: false,
        max_output_tokens: 600,
        instructions:
          "Eres tutor de " +
          courses[course].name +
          " para hispanohablantes principiantes. Practica diálogos cotidianos, corrige un error en español y pregunta en el idioma objetivo. Máximo 70 palabras. Mantén la conversación en el ámbito educativo.",
        input,
      });
      guard(response.output_text, "Vuelve a intentar con una frase más breve.");
      res.json(response.output_text);
    },
  );
}
