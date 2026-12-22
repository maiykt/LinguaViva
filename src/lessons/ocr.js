const languages = {
  en: "eng",
  fr: "fra",
  de: "deu",
  pt: "por",
  it: "ita",
  ja: "jpn",
  ko: "kor",
  zh: "chi_sim",
  es: "spa",
};
export function scanner(lang, onProgress) {
  let worker;
  return {
    async read(source, page) {
      onProgress("Reconociendo texto · " + page);
      if (!worker) {
        const { createWorker } = await import("tesseract.js");
        const base = location.origin + "/ocr";
        worker = await createWorker(languages[lang.slice(0, 2)] || "eng", 1, {
          workerPath: base + "/worker.min.js",
          workerBlobURL: false,
          corePath: base,
          langPath: base,
        });
      }
      const { data } = await worker.recognize(source);
      return data.text;
    },
    async close() {
      await worker?.terminate();
    },
  };
}
export async function pageImage(page) {
  const bounds = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: Math.min(3, 2600 / Math.max(bounds.width, bounds.height)),
  });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvasContext: canvas.getContext("2d"), viewport })
    .promise;
  return canvas;
}
