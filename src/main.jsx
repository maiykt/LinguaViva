import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Languages,
  User,
  Menu,
  ArrowRight,
  Flame,
  MessagesSquare,
  Zap,
  ChartColumn,
  AudioLines,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./style.css";
import { courses } from "./catalog";
import { api, day, seconds, streak } from "./core";
import { Auth, Profile } from "./Account";
import Forum from "./Forum";
import { Practice } from "./Practice";
import { League, Certificate, Pass } from "./Community";
import { Course, UnitTrainer } from "./lessons/Course";
import { Library, Material } from "./lessons/Library";
import "./lessons/style.css";
import { Admin, News, ClassPage } from "./Editorial";
import Study from "./Study";
const links = {
  inicio: "Inicio",
  idiomas: "Idiomas",
  prueba: "Prueba tu nivel",
  metodo: "Metodología",
  planes: "Planes",
  personalizadas: "Lecciones personalizadas",
  tutor: "Conversación",
  noticias: "Noticias / Eventos",
  comunidad: "Comunidad",
};
function Home({ user }) {
  return (
    <>
      <section className="hero wrap">
        <div>
          <small className="mint">
            <Zap size={16} /> Método interactivo
          </small>
          <h1>Domina un nuevo idioma a tu ritmo y sin aburrirte</h1>
          <p className="lead">
            Lecciones diarias interactivas de 10 minutos y práctica de
            conversación real diseñadas para que hables con confianza desde el
            primer día.
          </p>
          <div className="row actions">
            <a className="btn coral" href={user ? "#perfil" : "#registro"}>
              {user ? "Mi progreso" : "Empieza gratis"} <ArrowRight />
            </a>
            <a className="btn soft" href="#idiomas">
              Explorar idiomas
            </a>
          </div>
          <a href="#comunidad" className="row community">
            {[0, 1, 2].map((i) => (
              <img key={i} src={"/" + i + ".jpg"} alt="" />
            ))}
            <div>
              <strong>Comunidad LinguaViva</strong>
              <br />
              Practica con otros estudiantes
            </div>
          </a>
        </div>
        <div className="poster">
          <div className="picture">
              <video
                src="/study.mp4"
                poster="/3.jpg"
                aria-label="Video de estudio"
                autoPlay
                muted
                loop
                playsInline
              />
            <b>Hello!</b>
            <b>
              <AudioLines /> Bonjour!
            </b>
            <b>
              Ciao! <em>✓ Practica tu pronunciación</em>
            </b>
          </div>
          <div className="row status">
            <Flame color="#ae3115" />
            <div>
              <b>Racha diaria de {streak(user?.results || [])} días</b>
              <br />
              Meta de hoy · {user?.goal || 10} min
            </div>
            <progress
              value={
                seconds(
                  (user?.results || []).filter(
                    (r) => day(r.time) === day(Date.now()),
                  ),
                ) /
                ((user?.goal || 10) * 60)
              }
              max="1"
            />
          </div>
        </div>
      </section>
      <section className="tint" id="idiomas">
        <div className="wrap section">
          <small>Catálogo de idiomas</small>
          <h2>¿Qué idioma quieres aprender hoy?</h2>
          <div className="grid">
            {courses.map((c, i) => (
              <a className="card course" href={"#idioma/" + i} key={c.code}>
                <b className="code">{c.code}</b>
                <h3>{c.name}</h3>4 unidades · Nivel inicial
                <strong className="between">
                  Ver actividades <ArrowRight />
                </strong>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section center" id="metodo">
        <small>Metodología LinguaViva</small>
        <h2>Aprende de verdad en 10 minutos al día</h2>
        <div className="three">
          {[
            [
              Zap,
              "Lecciones prácticas",
              "Aprende a saludar, pedir un café y encontrar la estación.",
            ],
            [
              MessagesSquare,
              "Práctica de conversación",
              "Escucha cada frase, repítela y encuentra compañeros en los foros.",
            ],
            [
              ChartColumn,
              "Seguimiento inteligente",
              "Consulta tus aciertos y repasa las expresiones que te costaron más.",
            ],
          ].map(([Icon, title, text]) => (
            <article key={title}>
              <Icon className="code" />
              <h3>{title}</h3>
              {text}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
function App() {
  const [features, configure] = useState({});
  useEffect(() => {
    api("features").then(configure);
  }, []);
  const [user, setUser] = useState(undefined),
    [route, setRoute] = useState(location.hash.slice(1) || "inicio"),
    [open, toggle] = useState(false);
  useEffect(() => {
    api("me")
      .then(setUser)
      .catch((e) => alert(e.message));
    const change = () => {
      setRoute(location.hash.slice(1) || "inicio");
      toggle(false);
      window.speechSynthesis?.cancel();
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (user !== undefined) {
      const el = document.getElementById(route);
      if (el) el.scrollIntoView();
      else window.scrollTo(0, 0);
    }
  }, [route, user?.id]);
  if (user === undefined) return <p>Cargando LinguaViva…</p>;
  const [page, index, unit, mode] = route.split("/");
  const selected = courses[Number(index)] ? Number(index) : 1;
  const nav = Object.entries(
    user?.admin ? { ...links, admin: "Administración" } : links,
  ).map(([key, label]) => (
    <a key={key} href={"#" + key} className={page === key ? "active" : ""}>
      {label}
    </a>
  ));
  const props = { user, setUser, features };
  let content = <Home user={user} />;
  if (
    ["registro", "acceso", "recuperar"].includes(page) ||
    (page === "perfil" && !user)
  )
    content = <Auth key={page} page={page} {...props} />;
  if (page === "noticias") content = <News />;
  if (page === "admin") content = <Admin user={user} />;
  if (page === "clase") content = <ClassPage key={index} id={index} />;
  if (page === "perfil" && user) content = <Profile {...props} />;
  if (page === "idioma" || (page === "leccion" && unit === undefined))
    content = <Course key={selected} course={selected} user={user} />;
  if (page === "practicar")
    content = (
      <UnitTrainer
        key={route}
        course={selected}
        unit={/^[0-3]$/.test(unit) ? Number(unit) : 0}
        mode={/^[0-3]$/.test(mode) ? Number(mode) : 0}
      />
    );
  if (page === "personalizadas")
    content = (
      <Library
        features={features}
        key={route}
        user={user}
        initialCourse={index ? selected : 0}
      />
    );
  if (page === "material" && /^\d+$/.test(index))
    content = <Material user={user} id={index} key={route} />;
  if (page === "tutor")
    content = <Practice key={selected} initialCourse={selected} {...props} />;
  if (page === "liga")
    content = user ? <League user={user} /> : <Auth page="acceso" {...props} />;
  if (page === "constancia") content = <Certificate key={index} code={index} />;
  if (page === "comunidad")
    content = <Forum key={route} focus={Number(index)} user={user} />;
  if (page === "prueba" || (page === "leccion" && unit !== undefined))
    content = (
      <Study
        key={route}
        {...props}
        course={courses[Number(index)] ? Number(index) : 1}
        unit={page === "leccion" && /^[1-3]$/.test(unit) ? Number(unit) : 0}
        test={page === "prueba"}
      />
    );
  if (page === "planes")
    content = (
      <section className="narrow center">
        <small>Planes LinguaViva</small>
        <h1>Aprende gratis</h1>
        <article>
          <h2>0 € al mes</h2>
          <p>
            Ocho idiomas, pruebas de nivel, audio, seguimiento y acceso a la
            comunidad.
          </p>
          <a className="btn coral" href={user ? "#idiomas" : "#registro"}>
            Empezar ahora →
          </a>
        </article>
        <Pass {...props} />
      </section>
    );
  return (
    <>
      <header>
        <div className="wrap between">
          <a className="logo" href="#inicio">
            <Languages /> LinguaViva
          </a>
          <nav className={open ? "open" : ""}>{nav}</nav>
          <div className="row">
            <a className="login" href={user ? "#perfil" : "#acceso"}>
              {user ? user.name : "Iniciar sesión"}
            </a>
            <a className="btn" href={user ? "#idiomas" : "#registro"}>
              {user ? "Practicar" : "Empieza gratis"}
            </a>
            <a className="btn round" aria-label="Perfil" href="#perfil">
              <User size={18} />
            </a>
            <button
              className="menu"
              aria-label="Menú"
              onClick={() => toggle(!open)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main>{content}</main>
      <footer>
        <div className="wrap between">
          © 2026 LinguaViva. Todos los derechos reservados.<nav>{nav}</nav>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
