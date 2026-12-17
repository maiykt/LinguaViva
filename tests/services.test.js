import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { DatabaseSync } from "node:sqlite";
import Stripe from "stripe";
import { once } from "node:events";
test("Pago firmado, duplicados, tutor y devolución sin contactar proveedores", async (t) => {
  Object.assign(process.env, {
    NODE_ENV: "test",
    OPENAI_MODEL: "fixture",
    OPENAI_API_KEY: "fixture",
    STRIPE_PRICE_ID: "price_fixture",
    STRIPE_SECRET_KEY: "sk_test_fixture",
    STRIPE_WEBHOOK_SECRET: "whsec_fixture",
  });
  const { installBilling, installServices } =
    await import("../backend/services.js");
  const { origin } = await import("../backend/config.js");
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE users(id INTEGER); INSERT INTO users VALUES(1)");
  const app = express(),
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  stripe.checkout.sessions.listLineItems = async () => ({
    data: [{ price: { id: "price_fixture" } }],
  });
  const expiry = installBilling(app, (sql) => db.prepare(sql), stripe);
  app.use(express.json(), (req, res, next) => {
    req.user = { id: 1 };
    next();
  });
  installServices(app, expiry, {
    responses: {
      create: async (options) => {
        assert.equal(options.store, false);
        assert.equal(options.input[0].role, "user");
        return { output_text: "Bonjour !" };
      },
    },
  });
  app.use((error, req, res, next) =>
    res.status(400).json({ error: error.message }),
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(() => {
    server.close();
    db.close();
  });
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port;
  const post = (path, body, headers = {}) =>
    fetch(url + path, {
      method: "POST",
      body,
      headers: { "content-type": "application/json", ...headers },
    });
  const tutor = () =>
    post("/api/tutor", JSON.stringify({ course: 1, messages: ["Bonjour"] }));
  assert.equal((await tutor()).status, 400);
  const event = {
    type: "checkout.session.completed",
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: "cs_fixture",
        client_reference_id: "1",
        payment_intent: "pi_fixture",
        metadata: { app: origin },
        payment_status: "paid",
      },
    },
  };
  async function deliver() {
    const payload = JSON.stringify(event);
    const signature = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: process.env.STRIPE_WEBHOOK_SECRET,
    });
    assert.equal(
      (
        await post("/stripe/webhook", payload, {
          "stripe-signature": signature,
        })
      ).status,
      200,
    );
  }
  assert.equal(
    (await post("/stripe/webhook", JSON.stringify(event))).status,
    400,
  );
  await deliver();
  await deliver();
  assert.equal(expiry(1), event.created * 1000 + 30 * 86400000);
  assert.equal(await (await tutor()).json(), "Bonjour !");
  event.type = "charge.refunded";
  event.data.object.refunded = true;
  await deliver();
  assert.equal(expiry(1), 0);
});
