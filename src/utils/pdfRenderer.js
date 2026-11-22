import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
}

/**
 * Loads a PDF from Uint8Array or ArrayBuffer and returns the PDFDocumentProxy
 */
export async function loadPdfDocument(pdfData) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  // IMPORTANT: pdfjs-dist web worker detaches the ArrayBuffer when transferred via postMessage.
  // Passing a sliced copy prevents neutering the original Uint8Array in the caller state!
  const dataCopy = pdfData instanceof Uint8Array ? pdfData.slice() : new Uint8Array(pdfData).slice();
  const loadingTask = pdfjsLib.getDocument({
    data: dataCopy,
    cMapUrl: origin + '/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: origin + '/standard_fonts/',
  });
  return await loadingTask.promise;
}

/**
 * Renders a specific page of a PDF document to a canvas element
 */
export async function renderPageToCanvas({
  pdfDoc,
  pageNumber = 1,
  canvas,
  scale = 1.4,
  filterMode = 'normal',
  contrastThreshold = 180
}) {
  if (!canvas || !pdfDoc) return;

  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Fill canvas with white background before rendering PDF
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const renderContext = {
    canvasContext: ctx,
    viewport: viewport,
  };

  await page.render(renderContext).promise;

  // Apply filters if requested
  if (filterMode !== 'normal') {
    applyCanvasFilters(ctx, canvas.width, canvas.height, filterMode, contrastThreshold);
  }
}

/**
 * Image processing filters for micro printing legibility
 */
function applyCanvasFilters(ctx, width, height, mode, threshold = 180) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;

    if (mode === 'high-contrast') {
      const val = gray < threshold ? 0 : 255;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    } else if (mode === 'grayscale') {
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
    } else if (mode === 'invert') {
      data[i] = 255 - r;
      data[i + 1] = 255 - g;
      data[i + 2] = 255 - b;
    }
  }

  ctx.putImageData(imgData, 0, 0);
}
