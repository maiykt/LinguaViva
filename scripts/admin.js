import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { env, production } from "../backend/config.js";
if (production)
  throw Error(
    "En producción, configura ADMIN_USER_ID en el gestor de secretos.",
  );
const email = process.argv[2]?.trim().toLowerCase();
if (!email) throw Error("Uso: npm run admin -- correo-de-la-cuenta");
const db = new DatabaseSync(env.DB_FILE || "lingua.sqlite", { readOnly: true });
const account = db.prepare("SELECT id FROM users WHERE email=?").get(email);
db.close();
if (!account) throw Error("Registra primero la cuenta en esta instalación.");
const source = existsSync(".env") ? readFileSync(".env", "utf8") : "";
const variable = "ADMIN_USER_ID=" + account.id;
const pattern = /^\s*ADMIN_USER_ID\s*=.*$/m;
writeFileSync(
  ".env",
  pattern.test(source)
    ? source.replace(pattern, variable)
    : source + "\n" + variable + "\n",
  { mode: 0o600 },
);
console.log(
  "Administrador local configurado. Reinicia el servidor y vuelve a entrar en tu cuenta.",
);
