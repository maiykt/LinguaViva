export function splitChapters(text) {
  const marker =
    /^(?:#{1,3}[ \t]+[^\n]+|(?:cap[ií]tulo|chapter|unit|unidad|chapitre|kapitel|capitolo|lesson|lecci[oó]n)[ \t]+(?:\d+|[ivxlcdm]+)\b[^\n]{0,100}|第[一二三四五六七八九十百\d]+[章課][^\n]{0,100})/gimu;
  const starts = Array.from(text.matchAll(marker));
  return starts.map((match, i) => ({
    label: match[0].slice(0, 92),
    text: text.slice(match.index, starts[i + 1]?.index).trim(),
  }));
}
