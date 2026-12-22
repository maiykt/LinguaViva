import { scanner, pageImage } from "./ocr";
import { unzipSync, strFromU8 } from "fflate";
const MB = 1024 * 1024;
async function pdfText(bytes, onProgress, reader, force) {
  const [pdf, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  const job = pdf.getDocument({ data: bytes, isEvalSupported: false });
  try {
    const doc = await job.promise;
    let text = "";
    for (let i = 1; i <= doc.numPages; i++) {
      onProgress("Leyendo página " + i + " de " + doc.numPages);
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      let line = content.items
        .map((item) => (item.str || "") + (item.hasEOL ? "\n" : " "))
        .join("");
      if (force || line.replace(/[^\p{L}]/gu, "").length < 10) {
        const recognized = await reader.read(
          await pageImage(page),
          i + " / " + doc.numPages,
        );
        if (recognized.trim()) line = recognized;
      }
      text += line + "\n";
      if (text.length > 2000000)
        throw Error(
          "Divide el libro en archivos de menos de dos millones de caracteres.",
        );
      page.cleanup();
    }
    return text;
  } finally {
    await job.destroy();
  }
}
function archiveText(bytes, docx) {
  let size = 0;
  const files = unzipSync(bytes, {
    filter(entry) {
      const keep = docx
        ? entry.name === "word/document.xml"
        : /\.(x?html?|opf)$/i.test(entry.name);
      if (keep && (size += entry.originalSize) > 24 * MB)
        throw Error("El texto descomprimido supera 24 MB.");
      return keep;
    },
  });
  const xml = (key) =>
    new DOMParser().parseFromString(strFromU8(files[key]), "application/xml");
  const elements = (doc, tag) =>
    Array.from(doc.getElementsByTagNameNS("*", tag));
  if (docx) {
    if (!files["word/document.xml"])
      throw Error("No se reconoce el documento Word.");
    return elements(xml("word/document.xml"), "p")
      .map((p) => p.textContent)
      .join("\n");
  }
  // Use the EPUB spine to keep chapter order. Never render imported markup.
  const manifest = Object.keys(files).find((key) => key.endsWith(".opf"));
  let paths = Object.keys(files).filter((key) => /\.x?html?$/i.test(key));
  if (manifest) {
    const doc = xml(manifest);
    const byId = new Map(
      elements(doc, "item").map((el) => [
        el.getAttribute("id"),
        el.getAttribute("href"),
      ]),
    );
    const spine = elements(doc, "itemref")
      .map((el) => byId.get(el.getAttribute("idref")))
      .filter(Boolean)
      .map((href) =>
        decodeURIComponent(
          new URL(href, "https://book.invalid/" + manifest).pathname.slice(1),
        ),
      )
      .filter((path) => paths.includes(path));
    if (spine.length) paths = spine;
  }
  return paths
    .map((path) => {
      const doc = xml(path);
      return elements(doc, "p")
        .map((p) => p.textContent)
        .join("\n");
    })
    .join("\n");
}
export async function readBook(file, onProgress, lang = "en", force = false) {
  if (file.size > 25 * MB)
    throw Error("El archivo supera 25 MB. Prueba con un capítulo.");
  const ext = file.name.split(".").pop().toLowerCase();
  if (["txt", "md"].includes(ext)) return file.text();
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (["pdf", "png", "jpg", "jpeg", "webp"].includes(ext)) {
    const reader = scanner(lang, onProgress);
    try {
      return ext === "pdf"
        ? await pdfText(bytes, onProgress, reader, force)
        : await reader.read(file, 1);
    } finally {
      await reader.close();
    }
  }
  if (["docx", "epub"].includes(ext)) return archiveText(bytes, ext === "docx");
  throw Error("Elige un PDF, EPUB, DOCX, TXT, MD o una imagen.");
}
