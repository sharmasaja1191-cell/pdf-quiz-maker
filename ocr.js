/* Browser-side OCR fallback for scanned PDFs. Uses Tesseract.js and Hindi+English trained data. */
window.readPdfWithOcr = async function(file, onProgress) {
  if (!window.pdfjsLib) throw new Error("PDF reader load nahi hua.");
  if (!window.Tesseract) throw new Error("OCR engine load nahi hua. Internet connection check karein.");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf = await pdfjsLib.getDocument({data: await file.arrayBuffer()}).promise;
  const worker = await Tesseract.createWorker("hin+eng", 1, {
    logger: m => { if (m.status === "recognizing text" && onProgress) onProgress(Math.round((m.progress || 0) * 100)); }
  });
  // Each crop is a single column; this mode avoids auto-layout reordering.
  await worker.setParameters({ tessedit_pageseg_mode: "11" });
  const pages = [];
  try {
    for (let i = 1; i <= Math.min(pdf.numPages, 200); i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let text = content.items.map(x => x.str).join(" ").trim();
      if (text.length < 45) {
        const viewport = page.getViewport({scale: 2});
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d", {willReadFrequently: true});
        await page.render({canvasContext: ctx, viewport}).promise;
        // Detect a likely two-column page by finding a continuous low-ink
        // gutter near the centre. OCR each column separately to avoid mixing
        // question numbers/options across columns on textbook scans.
        const w = canvas.width, h = canvas.height;
        const pixels = ctx.getImageData(0, 0, w, h).data;
        const x0 = Math.floor(w * 0.32), x1 = Math.ceil(w * 0.68);
        const ink = new Uint32Array(w);
        const stride = Math.max(1, Math.floor(h / 900));
        for (let y = 0; y < h; y += stride) {
          for (let x = x0; x < x1; x++) {
            const k = (y * w + x) * 4;
            if (pixels[k] < 175 && pixels[k + 1] < 175 && pixels[k + 2] < 175) ink[x]++;
          }
        }
        let bestX = -1, best = Infinity;
        const radius = Math.max(2, Math.floor(w * 0.006));
        for (let x = Math.floor(w * 0.38); x <= Math.floor(w * 0.62); x++) {
          let score = 0;
          for (let z = x - radius; z <= x + radius; z++) score += ink[z] || 0;
          if (score < best) { best = score; bestX = x; }
        }
        const sideAvg = (Array.from(ink.slice(x0, x1)).reduce((a, b) => a + b, 0) / Math.max(1, x1 - x0));
        const gutterAvg = best / (radius * 2 + 1);
        let chunks = [];
        // A landscape scan is usually a single wide question block (often two option columns), not two page columns.
        if (h > w * 1.05 && bestX > 0 && gutterAvg < Math.max(2, sideAvg * 0.22)) {
          const gap = Math.max(2, Math.floor(w * 0.012));
          for (const [left, right] of [[0, Math.max(1, bestX - gap)], [Math.min(w - 1, bestX + gap), w]]) {
            const part = document.createElement("canvas");
            part.width = right - left; part.height = h;
            part.getContext("2d").drawImage(canvas, left, 0, part.width, h, 0, 0, part.width, h);
            const result = await worker.recognize(part);
            chunks.push(result.data.text || "");
            part.width = 1; part.height = 1;
          }
        } else {
          const result = await worker.recognize(canvas);
          chunks.push(result.data.text || "");
        }
        text = chunks.join("\n");
        canvas.width = 1; canvas.height = 1;
      }
      pages.push("===== PAGE " + i + " =====\n" + text);
      if (onProgress) onProgress(Math.round(i / Math.min(pdf.numPages, 200) * 100));
    }
  } finally {
    await worker.terminate();
  }
  return pages.join("\n\n").slice(0, 180000);
};