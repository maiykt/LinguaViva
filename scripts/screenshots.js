import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";

// Only photograph an isolated instance with synthetic content.
const server = spawn(process.execPath, ["server.js"], {
  env: {
    ...process.env,
    NODE_ENV: "test",
    PORT: "3097",
    DB_FILE: ":memory:",
    ADMIN_USER_ID: "",
    SMTP_URL: "",
    OPENAI_API_KEY: "",
    GOOGLE_CLIENT_ID: "",
    APPLE_CLIENT_ID: "",
  },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("No se pudo iniciar el servidor de capturas.");
    }),
  ]);
  browser = await chromium.launch({ channel: "msedge" });
  const page = await browser.newPage({
    locale: "es-ES",
    viewport: { width: 1600, height: 900 },
  });
  const origin = "http://127.0.0.1:3097";
  async function capture(route, selector, name, height) {
    await page.setViewportSize({ width: 1600, height });
    await page.goto(origin + "/#" + route);
    await page.locator(selector).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (route === "inicio") {
      await page.waitForFunction(
        () => document.querySelector("video")?.currentTime > 0.5,
      );
      await page.locator("video").evaluate((video) => video.pause());
    }
    await page.screenshot({
      path: "docs/img/" + name + ".png",
      animations: "disabled",
    });
  }
  await capture("inicio", ".poster", "inicio", 880);
  await capture("idioma/0", ".school .three .course", "idiomas", 1160);
  async function post(path, data) {
    const response = await page.request.post(origin + "/api/" + path, { data });
    if (!response.ok()) throw Error("Error al preparar " + path);
  }
  await post("auth", {
    mode: "register",
    name: "Sofía",
    email: "demo@example.org",
    password: randomUUID(),
  });
  await post("lessons", {
    course: 0,
    lessons: [
      {
        title: "Una tarde en Londres",
        sentences: [
          "The train arrives at noon.",
          "We walk along the river.",
          "The museum closes at six.",
        ],
      },
      {
        title: "Pedir un café",
        sentences: [
          "Could I have a coffee?",
          "Would you like some milk?",
          "How much is it?",
          "Can I pay by card?",
        ],
      },
      {
        title: "En la estación",
        sentences: [
          "Where is platform three?",
          "When does the next train leave?",
          "I need a return ticket.",
        ],
      },
    ],
  });
  await page.reload();
  await capture("personalizadas/0", "#biblioteca a", "personalizadas", 1160);
} finally {
  await browser?.close();
  server.kill();
}
