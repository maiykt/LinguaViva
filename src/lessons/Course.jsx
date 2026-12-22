import { CourseExtras } from "../Editorial";
import React, { useState } from "react";
import {
  BookOpen,
  Headphones,
  Blocks,
  PenLine,
  MessagesSquare,
  GraduationCap,
  Layers,
  ArrowRight,
} from "lucide-react";
import { courses, units, meanings } from "../catalog";
import { accuracy } from "../core";
import { Trainer, modes } from "./Trainer";

export function Course({ course, user }) {
  const c = courses[course];
  const [unit, choose] = useState(0);
  const options = [
    [
      BookOpen,
      "Traducción",
      "Elige la expresión equivalente en español.",
      "#leccion/" + course + "/" + unit,
    ],
    ...[Headphones, PenLine, Blocks, Layers].map((icon, i) => [
      icon,
      modes[i].name,
      modes[i].description,
      "#practicar/" + course + "/" + unit + "/" + i,
    ]),
    [
      MessagesSquare,
      "Conversación",
      "Entrena tu pronunciación y dialoga con el tutor.",
      "#tutor/" + course,
    ],
    [
      GraduationCap,
      "Prueba de nivel",
      "Evalúa tu comprensión en 20 preguntas.",
      "#prueba/" + course,
    ],
  ];
  return (
    <section className="wrap section school">
      <a href="#idiomas">← Todos los idiomas</a>
      <div className="between">
        <div>
          <h1>
            {c.name} <small className="mint">Nivel inicial</small>
          </h1>
          <p>Elige una unidad y decide cómo quieres practicar hoy.</p>
        </div>
        <a className="btn coral" href={"#personalizadas/" + course}>
          + Crear lecciones personalizadas
        </a>
      </div>
      <div className="unit-tabs">
        {units.map((name, i) => {
          const passed = user?.results.some(
            (r) =>
              r.course === course &&
              !r.test &&
              r.unit === i &&
              accuracy(r) >= 70,
          );
          return (
            <button
              key={name}
              aria-pressed={unit === i}
              onClick={() => choose(i)}
            >
              <small>
                Unidad {i + 1} {passed ? "✓" : ""}
              </small>
              {name}
            </button>
          );
        })}
      </div>
      <CourseExtras course={course} />
      <h2>Tipos de lección</h2>
      <div className="three">
        {options.map(([Icon, title, desc, url]) => (
          <a key={title} className="card course" href={url}>
            <Icon className="code" />
            <h3>{title}</h3>
            {desc}
            <strong className="between">
              Empezar <ArrowRight size={18} />
            </strong>
          </a>
        ))}
      </div>
    </section>
  );
}
export function UnitTrainer({ course, unit, mode }) {
  const c = courses[course];
  return (
    <Trainer
      title={units[unit]}
      course={course}
      mode={mode}
      back={"#idioma/" + course}
      sentences={c.words.slice(unit * 10, unit * 10 + 10)}
      translations={meanings.slice(unit * 10, unit * 10 + 10)}
    />
  );
}
