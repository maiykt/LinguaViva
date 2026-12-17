import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { meanings } from "../src/catalog.js";
const server = spawn(process.execPath, ["server.js"], {
  env: {
    ...process.env,
    NODE_ENV: "test",
    SMTP_URL: "",
    OPENAI_API_KEY: "",
    PORT: "3094",
    DB_FILE: ":memory:",
  },
});
let browser;
try {
  await once(server.stdout, "data");
  browser = await chromium.launch({ channel: "msedge" });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 860 },
  });
  page.setDefaultTimeout(15000);
  page.on("pageerror", console.error);
  const route = async (hash) => {
    await page.goto("http://127.0.0.1:3094/#" + hash);
    await page.waitForTimeout(250);
  };
  const click = (text) => page.getByText(text, { exact: true }).first().click();
  const field = (name, value) =>
    page.locator("[name=" + name + "]").fill(value);
  await route("inicio");
  await page.waitForSelector(".poster");
  await page.screenshot({ path: "home.png" });
  await route("registro");
  await field("email", "test@example.com");
  await field("name", "Test");
  await field("password", "prueba123");
  await page.locator("form button.btn").click();
  await click("Ir al perfil");
  await route("leccion/1");
  for (const meaning of meanings.slice(0, 10)) {
    await page.locator(".option").filter({ hasText: meaning }).first().click();
    await click("Comprobar respuesta →");
    await click("Continuar →");
  }
  await page.getByText("+35 EXP").waitFor();
  await route("liga");
  await page.getByText("Bronce · 35 EXP").waitFor();
  await route("tutor");
  await click("Siguiente frase →");
  await page.getByText("Merci beaucoup").waitFor();
  await route("comunidad");
  await click("+ Abrir nuevo foro");
  await field("title", "Tema nuevo");
  await page.locator("textarea").fill("Mensaje de prueba");
  await click("Publicar foro");
  await page.getByText("Tema nuevo").waitFor();
  await page.locator("article button.soft").first().click();
  await page.getByText("1 votos").waitFor();
  await route("prueba");
  await click("Saltar");
  await click("Pausar y guardar");
  await route("prueba");
  await page.getByText("2 / 20", { exact: false }).first().waitFor();
  for (let i = 1; i < 20; i++) await click("Saltar");
  await page.locator(".medal").waitFor();
  await page.setViewportSize({ width: 375, height: 800 });
  for (const hash of [
    "inicio",
    "perfil",
    "prueba",
    "leccion/1",
    "comunidad",
    "planes",
    "liga",
    "tutor",
    "leccion/1/3",
    "acceso",
  ]) {
    await route(hash);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      hash,
    );
  }
  console.log("Edge OK");
} finally {
  await browser?.close();
  server.kill();
}
