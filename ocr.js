/* Browser-side OCR fallback for scanned PDFs. Uses Tesseract.js and Hindi+English trained data. */
window.readPdfWithOcr = async function(file, onProgress) {
  if (!window.pdfjsLib) throw new Error("PDF reader load nahi hua.");
  if (!window.Tesseract) throw new Error("OCR engine load nahi hua. Internet connection check karein.");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf = await pdfjsLib.getDocument({data: await file.arrayBuffer()}).promise;
  const worker = await Tesseract.createWorker("hin+eng", 1, {
    logger: m => { if (m.status === "recognizing text" && onProgress) onProgress(Math.round((m.progress || 0) * 100)); }
  });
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
        const result = await worker.recognize(canvas);
        text = result.data.text || "";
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