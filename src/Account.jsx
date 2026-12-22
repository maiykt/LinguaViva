import { Issue } from "./Community";
import React, { useState } from "react";
import { Clock, MessagesSquare, Award, Eye, Share2 } from "lucide-react";
import { courses, units } from "./catalog";
import { api, go, day, xp, seconds, accuracy, streak } from "./core";
export function Auth({ page, setUser, features }) {
  const register = page === "registro",
    reset = page === "recuperar";
  const [visible, show] = useState(false),
    [error, setError] = useState(""),
    [code, setCode] = useState("");
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      const response = await api("auth", {
        ...data,
        mode: register ? "register" : reset ? "reset" : "login",
      });
      setUser(response.user);
      if (response.recovery) setCode(response.recovery);
      else go("perfil");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <div className="wrap auth">
      <article className="gradient">
        {code ? (
          <>
            <h2>Guarda tu código de recuperación</h2>
            <p>
              Necesitarás este código para cambiar la contraseña si la olvidas.
              Guárdalo en un lugar seguro antes de continuar.
            </p>
            <pre>{code}</pre>
            <a className="btn" href="#perfil">
              Ir al perfil
            </a>
          </>
        ) : (
          <>
            <div className="tabs">
              <a className={!register ? "current" : ""} href="#acceso">
                Iniciar sesión
              </a>
              <a className={register ? "current" : ""} href="#registro">
                Crear cuenta gratis
              </a>
            </div>
            <h2>
              {register
                ? "Únete a "
                : reset
                  ? "Recupera tu acceso a "
                  : "¡Bienvenido de nuevo a "}
              <strong>LinguaViva</strong>
              {!register && !reset ? "!" : ""}
            </h2>
            <p>Aprende a tu ritmo y mantén tu racha activa hoy mismo.</p>
            {location.search.includes("auth=") && (
              <p>
                Acceso social fallido o correo ya registrado. Usa tu método de
                acceso original.
              </p>
            )}
            {!reset && (
              <div className="row">
                {features.google && (
                  <a className="btn soft" href="/oauth/google">
                    Google
                  </a>
                )}
                {features.apple && (
                  <a className="btn soft" href="/oauth/apple">
                    Apple
                  </a>
                )}
              </div>
            )}
            <form onSubmit={submit}>
              {register && features.mail && (
                <label>
                  Verificación del correo
                  <input name="pin" required pattern="[0-9]{6}" />
                  <button
                    type="button"
                    onClick={async (e) => {
                      try {
                        await api("email-code", {
                          email: e.currentTarget.form.elements.email.value,
                        });
                        setError("Código enviado. Revisa tu correo.");
                      } catch (e) {
                        setError(e.message);
                      }
                    }}
                  >
                    Enviar código al correo indicado
                  </button>
                </label>
              )}
              {register && (
                <label>
                  Nombre
                  <input name="name" required maxLength="50" />
                </label>
              )}
              <label>
                Correo electrónico
                <input
                  type="email"
                  required
                  name="email"
                  placeholder="tu@email.com"
                />
              </label>
              {reset && (
                <label>
                  Código de recuperación
                  <input required name="code" />
                </label>
              )}
              <label>
                {reset ? "Nueva contraseña" : "Contraseña"}
                <span className="row">
                  <input
                    required
                    type={visible ? "text" : "password"}
                    minLength="8"
                    name="password"
                    placeholder="Mínimo 8 caracteres"
                  />
                  <button
                    aria-label="Mostrar contraseña"
                    type="button"
                    onClick={() => show(!visible)}
                  >
                    <Eye />
                  </button>
                </span>
              </label>
              {!register && !reset && (
                <a href="#recuperar">¿Olvidaste tu contraseña?</a>
              )}
              <label>
                <input type="checkbox" name="remember" /> Recordarme durante 30
                días
              </label>
              {error && <strong role="alert">{error}</strong>}
              <button className="btn coral">
                {register
                  ? "Crear cuenta gratis"
                  : reset
                    ? "Cambiar contraseña"
                    : "Iniciar sesión"}{" "}
                →
              </button>
            </form>
            <p>
              Tu nombre será visible en la liga y cuando publiques en la
              comunidad.
            </p>
          </>
        )}
      </article>
      <aside>
        <article className="panel">
          <small className="mint">Comunidad LinguaViva</small>
          <h3>¿Por qué aprender con LinguaViva?</h3>
          {[
            [
              MessagesSquare,
              "Práctica de conversación",
              "Comparte dudas y encuentra compañeros de estudio.",
            ],
            [
              Clock,
              "Microlecciones de 10 minutos",
              "Incorpora una sesión corta a tu rutina diaria.",
            ],
            [
              Award,
              "Progreso personal",
              "Sigue tu racha y consulta tus resultados por idioma.",
            ],
          ].map(([Icon, title, text]) => (
            <div className="row benefit" key={title}>
              <Icon />
              <div>
                <b>{title}</b>
                <br />
                {text}
              </div>
            </div>
          ))}
        </article>
      </aside>
    </div>
  );
}
function StudyWeek({ results }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + i);
    return {
      label: date.toLocaleDateString("es", { weekday: "short" }),
      value: seconds(results.filter((r) => day(r.time) === day(date))),
    };
  });
  const peak = Math.max(1, ...days.map((d) => d.value));
  return (
    <article>
      <h3>Hábito de estudio</h3>Últimos siete días
      <div className="week">
        {days.map(({ label, value }) => (
          <div key={label} title={value + " segundos"}>
            <span>
              {value < 60 ? value + "s" : Math.floor(value / 60) + "m"}
            </span>
            <div
              style={{
                height: Math.max(2, (90 * value) / peak),
                background: value === peak ? "var(--green)" : "var(--coral)",
              }}
            />
            {label}
          </div>
        ))}
      </div>
    </article>
  );
}
export function Profile({ user, setUser }) {
  const [edit, toggle] = useState(false);
  const { results, name, goal } = user,
    total = seconds(results),
    run = streak(results),
    points = results.reduce((sum, r) => sum + xp(r), 0);
  const today = seconds(results.filter((r) => day(r.time) === day(Date.now())));
  const active = courses
    .map((c, i) => ({ ...c, i, list: results.filter((r) => r.course === i) }))
    .filter((c) => c.list.length);
  async function save(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      setUser(await api("profile", { ...data, goal: Number(data.goal) }));
      toggle(false);
    } catch (e) {
      alert(e.message);
    }
  }
  return (
    <section className="wrap section">
      <article className="gradient between">
        <div>
          <small>
            {user.proUntil > Date.now() ? "Plan Pro" : "Plan gratuito"} ·{" "}
            {points} EXP
          </small>
          <h2>{name}</h2>
          {user.location} · Miembro desde {day(user.since)}
        </div>
        <div className="row">
          {user.admin && (
            <a className="btn" href="#admin">
              Crear lecciones
            </a>
          )}
          <button className="soft" onClick={() => toggle(!edit)}>
            Editar perfil
          </button>
          <button
            aria-label="Compartir"
            onClick={() =>
              navigator.clipboard
                .writeText(
                  "Mi racha en LinguaViva es de " +
                    run +
                    " días · " +
                    points +
                    " EXP",
                )
                .then(() => alert("Progreso copiado"))
            }
          >
            <Share2 />
          </button>
          <button
            onClick={async () => {
              await api("logout", {});
              setUser(null);
              go("inicio");
            }}
          >
            Salir
          </button>
        </div>
      </article>
      {edit && (
        <form className="card" onSubmit={save}>
          <label>
            Nombre
            <input name="name" defaultValue={name} required maxLength="50" />
          </label>
          <label>
            Ciudad
            <input name="location" defaultValue={user.location} />
          </label>
          <label>
            Meta diaria en minutos
            <input
              type="number"
              min="1"
              max="180"
              name="goal"
              defaultValue={goal}
            />
          </label>
          <button className="btn">Guardar</button>
        </form>
      )}
      <div className="grid">
        {[
          ["Racha activa", run + " días"],
          ["Tiempo invertido", Math.floor(total / 60) + " min"],
          [
            "Lecciones superadas",
            results.filter((r) => !r.test && accuracy(r) >= 70).length,
          ],
          ["Idiomas activos", active.length],
        ].map(([label, value]) => (
          <article key={label}>
            <small>{label}</small>
            <h2>{value}</h2>
          </article>
        ))}
      </div>
      <div className="columns">
        <aside>
          <a className="btn soft" href="#liga">
            Liga semanal y amigos →
          </a>
          <h3>Progreso por idioma</h3>
          {active.map((c) => {
            const passed = units.map((_, u) =>
              c.list.some((r) => !r.test && r.unit === u && accuracy(r) >= 70),
            );
            const score = (passed.filter(Boolean).length * 100) / units.length;
            return (
              <article key={c.code}>
                <h3 className="between">
                  {c.name} <strong>{score}%</strong>
                </h3>
                <progress max="100" value={score} />
                <p>Última precisión · {accuracy(c.list.at(-1))}%</p>
                {units.map((title, u) => (
                  <a
                    className="between panel"
                    key={u}
                    href={"#leccion/" + c.i + "/" + u}
                  >
                    {title}
                    <em>{passed[u] ? "Repasar" : "Practicar"} →</em>
                  </a>
                ))}
                {score === 100 && <Issue course={c.i} />}
              </article>
            );
          })}
          <a className="btn soft" href="#idiomas">
            + Explorar catálogo
          </a>
        </aside>
        <aside>
          <article>
            <h3>Distribución de estudio</h3>
            {active.map((c) => (
              <div key={c.code}>
                {c.name} · {seconds(c.list)} s
                <progress value={seconds(c.list)} max={total || 1} />
              </div>
            ))}
            {!active.length &&
              "Completa una práctica para ver tus estadísticas."}
          </article>
          <StudyWeek results={results} />
          <article>
            <h3>Meta diaria</h3>
            {Math.floor(today / 60)} / {goal} min
            <progress value={today} max={goal * 60} />
          </article>
          <article>
            <h3>Insignias</h3>
            {[
              [points > 0, "Primeros pasos"],
              [run >= 7, "Semana perfecta"],
              [active.length >= 3, "Políglota curioso"],
            ].map(([won, label]) => (
              <p key={label}>
                {won ? "★" : "☆"} {label}
              </p>
            ))}
          </article>
        </aside>
      </div>
    </section>
  );
}
