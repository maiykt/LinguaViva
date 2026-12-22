import { resolve } from "node:path";
export function installOcr(app) {
  const serve = (url, path) =>
    app.get(url, (req, res) => res.sendFile(resolve("node_modules", path)));
  serve("/ocr/worker.min.js", "tesseract.js/dist/worker.min.js");
  for (const variant of ["", "-simd", "-relaxedsimd"]) {
    const file = "tesseract-core" + variant + "-lstm.wasm.js";
    serve("/ocr/" + file, "tesseract.js-core/" + file);
  }
  for (const language of [
    "eng",
    "spa",
    "fra",
    "ita",
    "por",
    "deu",
    "chi_sim",
    "jpn",
    "kor",
  ]) {
    const file = language + ".traineddata.gz";
    serve(
      "/ocr/" + file,
      "@tesseract.js-data/" + language + "/4.0.0_best_int/" + file,
    );
  }
}
