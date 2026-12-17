import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { grade, ranking, week } from "../backend/progress.js";
import { meanings, range } from "../src/catalog.js";
function lesson(unit = 0) {
  return {
    course: 0,
    unit,
    test: false,
    seconds: 60,
    history: range(10).map((i) => ({
      id: 10 * unit + i,
      answer: meanings[10 * unit + i],
      ok: true,
    })),
  };
}
test("Recalcula aciertos, comprueba el orden y limita repeticiones en la liga", () => {
  const result = lesson();
  result.history[0].answer = "incorrecto";
  assert.equal(grade(result).history[0].ok, false);
  assert.equal(ranking([grade(result), grade(lesson()), grade(lesson())]), 35);
  result.history[0].id = 2;
  assert.throws(() => grade(result));
  assert.equal(week("2026-01-04T23:59:59Z"), "2025-12-29");
  assert.equal(week("2026-01-05T00:00:00Z"), "2026-01-05");
});
test(
  "Cuentas separadas, amistades, permisos, emisión y consulta pública",
  { timeout: 30000 },
  async (t) => {
    const child = spawn(process.execPath, ["server.js"], {
      env: {
        ...process.env,
        PORT: "3096",
        NODE_ENV: "test",
        DB_FILE: ":memory:",
        SMTP_URL: "",
        OPENAI_API_KEY: "",
        ADMIN_USER_ID: "1",
      },
    });
    t.after(() => child.kill());
    await Promise.race([
      once(child.stdout, "data"),
      once(child, "exit").then(() => {
        throw Error("Servidor no disponible");
      }),
    ]);
    const call = async (path, data, cookie = "", status = 200) => {
      const response = await fetch("http://127.0.0.1:3096/api/" + path, {
        headers: { cookie, "content-type": "application/json" },
        method: data ? "POST" : "GET",
        body: JSON.stringify(data),
      });
      assert.equal(response.status, status, path);
      return {
        cookie: response.headers.get("set-cookie")?.split(";")[0],
        data: await response.json(),
      };
    };
    const register = (name) =>
      call("auth", {
        name,
        email: name + "@example.org",
        password: "test-password",
        mode: "register",
      });
    const a = await register("Ana"),
      b = await register("Luis");
    await call("tutor", {}, "", 401);
    await call("checkout", {}, a.cookie, 400);
    await call("moderate", { id: 1 }, b.cookie, 400);
    await call("friend", { id: 2 }, a.cookie);
    await call("friend", { id: 1 }, b.cookie);
    const league = await call("league", undefined, a.cookie);
    assert.equal(league.data.find((p) => p.id === 2).status, "Amigos");
    await call("certificate", { course: 0 }, a.cookie, 400);
    for (let i = 0; i < 4; i++)
      await call("result", { result: lesson(i) }, a.cookie);
    const issued = await call("certificate", { course: 0 }, a.cookie);
    assert.equal(
      issued.data,
      (await call("certificate", { course: 0 }, a.cookie)).data,
    );
    assert.equal((await call("certificate/" + issued.data)).data.name, "Ana");
    await call("certificate", { course: 0 }, b.cookie, 400);
    await call("logout", {}, a.cookie);
    assert.equal((await call("me", undefined, a.cookie)).data, null);
  },
);
