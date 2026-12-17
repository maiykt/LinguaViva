import { existsSync } from "node:fs";
if (process.env.NODE_ENV !== "test" && existsSync(".env"))
  process.loadEnvFile();
export const env = process.env;
export const production = env.NODE_ENV === "production";
export const origin = new URL(
  env.PUBLIC_URL || "http://127.0.0.1:" + (env.PORT || 3000),
).origin;
export const enabled = {
  google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  apple: Boolean(
    env.APPLE_CLIENT_ID &&
    env.APPLE_CLIENT_SECRET &&
    origin.startsWith("https:"),
  ),
  mail: Boolean(env.SMTP_URL && env.MAIL_FROM),
  ai: Boolean(env.OPENAI_API_KEY && env.OPENAI_MODEL),
};
enabled.checkout = Boolean(
  enabled.ai &&
  env.STRIPE_SECRET_KEY &&
  env.STRIPE_PRICE_ID &&
  env.STRIPE_WEBHOOK_SECRET,
);
if (production && (!origin.startsWith("https:") || !enabled.mail))
  throw Error("Configura PUBLIC_URL con HTTPS y SMTP para producción.");
if (
  production &&
  [env.STRIPE_SECRET_KEY, env.STRIPE_PRICE_ID, env.STRIPE_WEBHOOK_SECRET].some(
    Boolean,
  ) &&
  !enabled.checkout
)
  throw Error("Configuración incompleta de Stripe o del tutor");
export function requireUser(req, res, next) {
  if (!req.user)
    return res.status(401).json({ error: "Inicia sesión para continuar" });
  next();
}
export function guard(valid, message = "Datos inválidos") {
  if (!valid) throw new Error(message);
}
