export async function api(path, data) {
  const res = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const value = await res.json();
  if (!res.ok) throw Error(value.error);
  return value;
}
export const go = (route) => {
  location.hash = route;
};
export const correct = (r) => r.history.filter((h) => h.ok).length;
export const accuracy = (r) =>
  Math.round((100 * correct(r)) / r.history.length);
export const xp = (r) =>
  r.test ? 0 : correct(r) * 2 + (correct(r) >= 9 ? 15 : 0);
export const day = (time) => new Date(time).toLocaleDateString("sv-SE");
export const seconds = (results) =>
  results.reduce((sum, r) => sum + r.seconds, 0);
export function streak(results) {
  const dates = new Set(
    results.filter((r) => correct(r)).map((r) => day(r.time)),
  );
  const d = new Date();
  if (!dates.has(day(d))) d.setDate(d.getDate() - 1);
  let count = 0;
  while (dates.has(day(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}
export function speak(text, lang, rate = 1) {
  if (!window.speechSynthesis)
    return alert("Este navegador no admite lectura en voz alta.");
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;
  utterance.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      alert("Comprueba las voces instaladas para " + lang);
  };
  speechSynthesis.speak(utterance);
}
