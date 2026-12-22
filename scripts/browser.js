import { zipSync, strToU8 } from "fflate";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { meanings } from "../src/catalog.js";
const server = spawn(process.execPath, ["server.js"], {
  env: {
    ...process.env,
    NODE_ENV: "test",
    ADMIN_USER_ID: "1",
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
  const checkVideo = async () => {
    await page.waitForFunction(
      () => document.querySelector(".picture video")?.currentTime > 0,
    );
    assert.ok(
      await page
        .locator(".picture video")
        .evaluate(
          (video) =>
            video.muted &&
            video.loop &&
            video.playsInline &&
            video.videoWidth > 0 &&
            video.offsetWidth === video.parentElement.offsetWidth &&
            video.offsetHeight === video.parentElement.offsetHeight,
        ),
      "El vídeo debe reproducirse en silencio dentro del marco",
    );
  };
  await checkVideo();
  await page.screenshot({ path: "home.png" });
  await route("registro");
  await field("email", "test@example.com");
  await field("name", "Test");
  await field("password", "prueba123");
  await page.locator("form button.btn").click();
  await click("Ir al perfil");
  await route("idiomas");
  await page.locator('a[href="#idioma/0"]').click();
  await page.getByText("Tipos de lección").waitFor();
  await page.locator('a[href="#practicar/0/0/0"]').click();
  await page.getByLabel("Respuesta", { exact: true }).fill("Good morning");
  await click("Comprobar");
  await page.getByText("¡Correcto!").waitFor();
  await route("personalizadas/0");
  const sample = await browser.newPage();
  await sample.setContent(
    "<p>Books open new worlds. Reading helps us learn.</p>",
  );
  const pdf = await sample.pdf();
  await sample.setContent(
    '<p style="font:44px Arial">Books open new worlds.</p>',
  );
  const image = await sample.locator("p").screenshot();
  await sample.setContent(
    '<img width="600" src="data:image/png;base64,' +
      image.toString("base64") +
      '">',
  );
  const scan = await sample.pdf();
  await sample.close();
  const files = [
    ["scan.pdf", scan],
    ["test.pdf", pdf],
    [
      "test.docx",
      zipSync({
        "word/document.xml": strToU8(
          "<document><p>Books open new worlds.</p></document>",
        ),
      }),
    ],
    [
      "test.epub",
      zipSync({
        "book.xhtml": strToU8(
          "<html><body><p>Books open new worlds.</p></body></html>",
        ),
      }),
    ],
    ["test.txt", Buffer.from("Books open new worlds. Reading helps us learn.")],
  ];
  for (const [name, buffer] of files) {
    await page.locator("input[type=file]").setInputFiles({
      name,
      mimeType: "application/octet-stream",
      buffer: Buffer.from(buffer),
    });
    await page.getByText("Guardar en mi biblioteca").waitFor();
    assert.match(
      await page.getByLabel("Frases de la lección").inputValue(),
      /Books open new worlds/,
    );
  }
  await page
    .getByLabel("Explicación gramatical", { exact: true })
    .fill("El verbo concuerda con el sujeto plural.");
  await click("+ Añadir ejercicio gramatical");
  await page
    .getByLabel("Ejercicio", { exact: true })
    .fill("Books ___ new worlds.");
  await page.getByLabel("Solución", { exact: true }).fill("open");
  await page
    .getByLabel("Explicación de la respuesta", { exact: true })
    .fill("El sujeto es plural.");
  await click("Guardar en mi biblioteca");
  await page.locator('a[href="#material/1"]').click();
  await page.locator("textarea[name=body]").fill("Practiquemos juntos");
  await page.locator("input[type=checkbox]").check();
  await click("Publicar lección");
  await click("Practicar lección →");
  await page.getByLabel("Books ___ new worlds.").fill("open");
  await click("Comprobar ejercicio");
  await page.getByText("El sujeto es plural.").waitFor();
  await click("Completar huecos →");
  await page.getByLabel("Respuesta", { exact: true }).fill("Books");
  await click("Comprobar");
  await page.getByText("¡Correcto!").waitFor();
  await route("admin");
  await field("title", "Viaje de prueba");
  await field("sentences", "We travel together.");
  await click("Publicar");
  await click("Editar");
  await field("title", "Nuestro viaje");
  await click("Guardar cambios");
  await page.getByText("Nuestro viaje").waitFor();
  await click("Traducción");
  await field("title", "Traducción de prueba");
  await field("sentences", "Good morning");
  await field("translations", "Buenos días");
  await click("Publicar");
  await page.getByText("Traducción de prueba", { exact: true }).waitFor();
  await click("Prueba de nivel");
  await field("title", "Evaluación de prueba");
  await page.getByLabel("Ejercicio", { exact: true }).fill("They ___ ready.");
  await page.getByLabel("Solución", { exact: true }).fill("are");
  await page
    .getByLabel("Explicación de la respuesta", { exact: true })
    .fill("They usa are.");
  await click("Publicar");
  await page.getByText("Evaluación de prueba", { exact: true }).waitFor();
  await route("idioma/0");
  await click("Traducción de prueba");
  await page.getByLabel("Tu traducción al español").fill("Buenos días");
  await click("Ver resultados");
  await page.getByText("1 de 1 aciertos").waitFor();
  await route("idioma/0");
  await click("Evaluación de prueba");
  await page.getByLabel("Tu respuesta").fill("are");
  await click("Ver resultados");
  await page.getByText("1 de 1 aciertos").waitFor();
  await route("admin");
  await click("Noticias y eventos");
  await field("title", "Día de lectura");
  await field("body", "Prueba del boletín");
  await click("Publicar");
  await page.getByText("Día de lectura").waitFor();
  await route("noticias");
  await page.getByText("Prueba del boletín").waitFor();
  await route("idioma/0");
  await click("Nuestro viaje");
  await page.getByText("Dictado →").waitFor();
  await route("leccion/1");
  await page.locator('a[href="#leccion/1/0"]').click();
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
    "admin",
    "noticias",
    "idioma/0",
    "personalizadas",
    "material/1",
    "practicar/1/1/2",
  ]) {
    await route(hash);
    if (hash === "inicio") await checkVideo();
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
