import { loadPdfDocument } from './pdfRenderer.js';

/**
 * Scan each page of a source PDF at low scale to detect non-white ink bounding boxes
 * mapped back into exact PDF user-space points ({ left, bottom, right, top }).
 * Returns a Map<pageNumber1Based, { left, bottom, right, top } | null>.
 */
export async function detectPdfCropBoxes(pdfBytes, pageNumbers = null, paddingPt = 6) {
  const result = new Map();
  if (!pdfBytes || typeof document === 'undefined') return result;

  const pdfDoc = await loadPdfDocument(pdfBytes);
  const totalPages = pdfDoc.numPages;
  const targets =
    Array.isArray(pageNumbers) && pageNumbers.length > 0
      ? [...new Set(pageNumbers.filter((p) => p >= 1 && p <= totalPages))]
      : Array.from({ length: totalPages }, (_, i) => i + 1);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const SCAN_SCALE = 0.45;

  try {
    for (const pageNum of targets) {
      const page = await pdfDoc.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: SCAN_SCALE });

      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport }).promise;

      const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let minX = width;
      let minY = height;
      let maxX = -1;
      let maxY = -1;

      for (let y = 0; y < height; y++) {
        const rowOffset = y * width * 4;
        for (let x = 0; x < width; x++) {
          const idx = rowOffset + x * 4;
          if (data[idx] < 246 || data[idx + 1] < 246 || data[idx + 2] < 246) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        // Blank page: keep uncropped
        result.set(pageNum, null);
        continue;
      }

      const scaleBackX = baseViewport.width / width;
      const scaleBackY = baseViewport.height / height;

      const left = Math.max(0, minX * scaleBackX - paddingPt);
      const right = Math.min(baseViewport.width, (maxX + 1) * scaleBackX + paddingPt);
      // PDF Y runs bottom-to-top whereas canvas Y runs top-to-bottom
      const top = Math.min(baseViewport.height, baseViewport.height - minY * scaleBackY + paddingPt);
      const bottom = Math.max(0, baseViewport.height - (maxY + 1) * scaleBackY - paddingPt);

      if (right - left >= 20 && top - bottom >= 20) {
        result.set(pageNum, { left, bottom, right, top });
      } else {
        result.set(pageNum, null);
      }
    }
  } finally {
    if (typeof pdfDoc.destroy === 'function') {
      await pdfDoc.destroy();
    }
  }

  return result;
}
