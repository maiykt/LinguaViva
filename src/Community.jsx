import React, { useEffect, useState } from "react";
import { api, go, day } from "./core";
import { courses } from "./catalog";
export function League({ user }) {
  const [people, set] = useState([]),
    [friends, filter] = useState(false);
  const load = () =>
    api("league")
      .then(set)
      .catch((e) => alert(e.message));
  useEffect(() => {
    load();
  }, []);
  async function change(id, remove) {
    try {
      await api("friend", { id, remove });
      load();
    } catch (e) {
      alert(e.message);
    }
  }
  return (
    <section className="narrow">
      <small>De lunes a domingo · UTC</small>
      <h1>Liga semanal</h1>
      <p>
        Solo cuenta el mejor intento de cada lección. Con 50 EXP llegas a Oro y
        con 100 a Diamante.
      </p>
      <button className="soft" onClick={() => filter(!friends)}>
        {friends ? "Clasificación general" : "Amigos y solicitudes"}
      </button>
      {people.map(({ id, name, points, status, tier }, i) =>
        friends && status === "Añadir" && id !== user.id ? null : (
          <article key={id} className="between panel">
            <div>
              <b>
                #{i + 1} {name}
              </b>
              <br />
              {tier} · {points} EXP
            </div>
            {id === user.id ? (
              "Tú"
            ) : (
              <div>
                {status !== "Amigos" && (
                  <button
                    className="btn"
                    disabled={status === "Enviada"}
                    onClick={() => change(id, false)}
                  >
                    {status}
                  </button>
                )}
                {status !== "Añadir" && (
                  <button onClick={() => change(id, true)}>
                    {status === "Amigos"
                      ? "Eliminar amistad"
                      : status === "Enviada"
                        ? "Cancelar"
                        : "Rechazar"}
                  </button>
                )}
              </div>
            )}
          </article>
        ),
      )}
    </section>
  );
}
export function Issue({ course }) {
  async function issue() {
    try {
      go("constancia/" + (await api("certificate", { course })));
    } catch (e) {
      alert(e.message);
    }
  }
  return (
    <button className="btn" onClick={issue}>
      Ver constancia verificable
    </button>
  );
}
export function Certificate({ code }) {
  const [doc, set] = useState(null),
    [error, show] = useState("");
  useEffect(() => {
    api("certificate/" + encodeURIComponent(code))
      .then(set)
      .catch((e) => show(e.message));
  }, [code]);
  if (!doc) return <p>{error || "Comprobando registro…"}</p>;
  return (
    <section className="narrow center">
      <article className="gradient center">
        <small>LinguaViva · Registro verificado</small>
        <h1>Constancia de finalización</h1>
        <h2>{doc.name}</h2>Ha superado las cuatro lecciones de{" "}
        {courses[doc.course].name} inicial.<p>Emitida el {day(doc.issued)}</p>
        <em>{doc.url}</em>
        <p>Documento interno sin acreditación oficial del MCER.</p>
      </article>
      <p>Quien tenga este enlace podrá ver tu nombre y curso.</p>
      <button className="btn" onClick={() => window.print()}>
        Imprimir o guardar PDF
      </button>
    </section>
  );
}
export function Pass({ user, features }) {
  const active = user?.proUntil > Date.now();
  async function buy() {
    try {
      location.assign((await api("checkout", {})).url);
    } catch (e) {
      alert(e.message);
    }
  }
  return (
    <article>
      <h2>Pro · Tutor con IA</h2>
      {active ? (
        "Activo hasta " + day(user.proUntil)
      ) : !features.checkout ? (
        features.ai ? (
          "Incluido en tu cuenta"
        ) : (
          "Próximamente"
        )
      ) : !user ? (
        <a href="#acceso">Inicia sesión para continuar</a>
      ) : (
        <>
          <p>
            Pase de 30 días sin renovación automática. Hasta 30 mensajes por
            hora. Consulta el precio en Stripe antes de pagar.
          </p>
          {location.search.includes("checkout=return") ? (
            <p>
              Esperando confirmación del pago.{" "}
              <a href="/#planes">Actualizar estado</a>
            </p>
          ) : (
            <button className="btn" onClick={buy}>
              Consultar precio en Stripe
            </button>
          )}
        </>
      )}
    </article>
  );
}
