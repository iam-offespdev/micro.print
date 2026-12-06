import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN_X = 18;
const MARGIN_Y = 20;
const COL_GAP = 14;

/**
 * Normalize typographic punctuation that easily maps to clean WinAnsi equivalents.
 */
function normalizeTypography(str) {
  if (!str) return '';
  return str
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, '--')
    .replace(/\u2026/g, '...')
    .replace(/[\u2022\u25CF\u25E6]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, '  ');
}

/**
 * Detect characters outside printable WinAnsi range after basic punctuation normalization.
 */
function hasNonWinAnsi(str) {
  const normalized = normalizeTypography(str);
  return /[^\x0A\x0D\x20-\x7E\xA1-\xFF]/.test(normalized);
}

/**
 * Sanitize text so pdf-lib WinAnsi StandardFonts never throw on non-Latin1 glyphs.
 */
function sanitizeWinAnsi(str) {
  return normalizeTypography(str)
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, '');
}

/**
 * Wrap a single paragraph line cleanly using any width measurer callback.
 */
function wrapLineWithMeasurer(text, measureWidth, maxWidth) {
  if (!text) return [''];
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];

  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureWidth(candidate) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (measureWidth(word) > maxWidth) {
        let chunk = '';
        for (const ch of Array.from(word)) {
          if (measureWidth(chunk + ch) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Browser Unicode/Hindi/Indic shaped A4 PDF generator via high-DPI HTML5 Canvas.
 * Uses Chrome/HarfBuzz shaping so Devanagari matras, conjuncts, and mixed Latin+Unicode render faithfully.
 */
async function generateUnicodeCanvasPdf({ text, title, fontSizePt, columns }) {
  const doc = await PDFDocument.create();
  const SCALE = 2.5; // ~1488x2105px per A4 page: sharp at micro sizes, memory-friendly
  const usableWidth = A4_WIDTH - 2 * MARGIN_X;
  const colWidth = (usableWidth - (columns - 1) * COL_GAP) / columns;

  const cleanTitle = title.trim();
  const rawLines = text.replace(/\r\n/g, '\n').split('\n');

  const fontStack = '"Noto Sans Devanagari", "Noto Sans", "Instrument Sans", "Segoe UI", system-ui, sans-serif';
  const pages = [];

  function createCanvasPage(pageNumber) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(A4_WIDTH * SCALE);
    canvas.height = Math.round(A4_HEIGHT * SCALE);
    const ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, A4_WIDTH, A4_HEIGHT);
    ctx.textBaseline = 'alphabetic';

    let topOffset = MARGIN_Y;
    if (pageNumber === 1 && cleanTitle) {
      const titleSize = Math.min(16, Math.max(12, fontSizePt + 3));
      ctx.font = `700 ${titleSize}px ${fontStack}`;
      ctx.fillStyle = '#191933';
      ctx.fillText(cleanTitle, MARGIN_X, topOffset + titleSize);
      topOffset += titleSize + 6;
      ctx.strokeStyle = '#bfc7d9';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, topOffset);
      ctx.lineTo(A4_WIDTH - MARGIN_X, topOffset);
      ctx.stroke();
      topOffset += 10;
    }

    ctx.font = `400 7.5px ${fontStack}`;
    ctx.fillStyle = '#8c8c9e';
    const footer = `Page ${pageNumber}`;
    const footerW = ctx.measureText(footer).width;
    ctx.fillText(footer, A4_WIDTH - MARGIN_X - footerW, A4_HEIGHT - 8);

    return { canvas, ctx, topOffset };
  }

  let pageNumber = 0;
  let active = null;
  let currentCol = 0;
  let cursorFromTop = 0; // Measured downward from top of page (canvas Y)

  function startNewPage() {
    pageNumber++;
    active = createCanvasPage(pageNumber);
    pages.push(active);
    currentCol = 0;
    cursorFromTop = active.topOffset;
  }

  function advanceColumnOrPage() {
    currentCol++;
    if (currentCol >= columns) {
      startNewPage();
    } else {
      cursorFromTop = MARGIN_Y;
    }
  }

  startNewPage();

  const lineHeight = fontSizePt * 1.42;
  const headingSize = fontSizePt + 2.5;
  const headingLineHeight = headingSize * 1.48;
  const bottomLimitY = A4_HEIGHT - MARGIN_Y - 8;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();

    if (trimmed === '---page---' || trimmed === '===' || trimmed === '---') {
      startNewPage();
      continue;
    }

    if (!trimmed) {
      cursorFromTop += lineHeight * 0.55;
      if (cursorFromTop > bottomLimitY) advanceColumnOrPage();
      continue;
    }

    const isHeading = /^#{1,3}\s+/.test(trimmed);
    const lineContent = (isHeading ? trimmed.replace(/^#{1,3}\s+/, '') : rawLine.trimEnd()).replace(/\t/g, '  ');
    if (!lineContent) continue;

    const activeSize = isHeading ? headingSize : fontSizePt;
    const activeLH = isHeading ? headingLineHeight : lineHeight;
    const fontWeight = isHeading ? '700' : '400';

    if (isHeading && cursorFromTop > MARGIN_Y + 12) {
      cursorFromTop += 4;
    }

    active.ctx.font = `${fontWeight} ${activeSize}px ${fontStack}`;
    const wrapped = wrapLineWithMeasurer(
      lineContent,
      (str) => active.ctx.measureText(str).width,
      colWidth
    );

    for (const wLine of wrapped) {
      if (cursorFromTop + activeSize > bottomLimitY) {
        advanceColumnOrPage();
      }
      active.ctx.font = `${fontWeight} ${activeSize}px ${fontStack}`;
      active.ctx.fillStyle = isHeading ? '#1f1f59' : '#1f1f26';
      const colX = MARGIN_X + currentCol * (colWidth + COL_GAP);
      active.ctx.fillText(wLine, colX, cursorFromTop + activeSize);
      cursorFromTop += activeLH;
    }
  }

  for (const p of pages) {
    const blob = await new Promise((resolve) => p.canvas.toBlob(resolve, 'image/png'));
    const pngBytes = new Uint8Array(await blob.arrayBuffer());
    const embeddedImg = await doc.embedPng(pngBytes);
    const pdfPage = doc.addPage([A4_WIDTH, A4_HEIGHT]);
    pdfPage.drawImage(embeddedImg, { x: 0, y: 0, width: A4_WIDTH, height: A4_HEIGHT });
  }

  if (doc.getPageCount() === 0) {
    doc.addPage([A4_WIDTH, A4_HEIGHT]);
  }

  return await doc.save({ useObjectStreams: false });
}

/**
 * Convert uploaded/pasted plain text directly into multi-page A4 PDF pages.
 * Pure WinAnsi inputs produce 100% vector PDF pages; Hindi/Unicode inputs automatically
 * use shaped high-DPI Canvas pages so complex scripts render cleanly.
 */
export async function generateVectorPdfFromText({
  text = '',
  title = '',
  fontSizePt = 10,
  columns = 1
}) {
  if (typeof document !== 'undefined' && hasNonWinAnsi(`${title}\n${text}`)) {
    return generateUnicodeCanvasPdf({ text, title, fontSizePt, columns });
  }

  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const usableWidth = A4_WIDTH - 2 * MARGIN_X;
  const colWidth = (usableWidth - (columns - 1) * COL_GAP) / columns;

  const cleanTitle = sanitizeWinAnsi(title.trim());
  const rawLines = text.replace(/\r\n/g, '\n').split('\n');

  let pageNumber = 0;
  let currentPage = null;
  let currentCol = 0;
  let cursorY = 0;

  function startNewPage() {
    pageNumber++;
    currentPage = doc.addPage([A4_WIDTH, A4_HEIGHT]);
    currentCol = 0;

    let topOffset = A4_HEIGHT - MARGIN_Y;

    if (pageNumber === 1 && cleanTitle) {
      const titleSize = Math.min(16, Math.max(12, fontSizePt + 3));
      currentPage.drawText(cleanTitle, {
        x: MARGIN_X,
        y: topOffset - titleSize,
        size: titleSize,
        font: fontBold,
        color: rgb(0.1, 0.1, 0.2)
      });
      topOffset -= titleSize + 6;
      currentPage.drawLine({
        start: { x: MARGIN_X, y: topOffset },
        end: { x: A4_WIDTH - MARGIN_X, y: topOffset },
        thickness: 0.75,
        color: rgb(0.75, 0.78, 0.85)
      });
      topOffset -= 10;
    }

    currentPage.drawText(`Page ${pageNumber}`, {
      x: A4_WIDTH - MARGIN_X - fontRegular.widthOfTextAtSize(`Page ${pageNumber}`, 7.5),
      y: 8,
      size: 7.5,
      font: fontRegular,
      color: rgb(0.55, 0.55, 0.62)
    });

    cursorY = topOffset;
  }

  function advanceColumnOrPage() {
    currentCol++;
    if (currentCol >= columns) {
      startNewPage();
    } else {
      cursorY = A4_HEIGHT - MARGIN_Y;
    }
  }

  startNewPage();

  const lineHeight = fontSizePt * 1.38;
  const headingSize = fontSizePt + 2.5;
  const headingLineHeight = headingSize * 1.45;
  const bottomLimit = MARGIN_Y + 8;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();

    if (trimmed === '---page---' || trimmed === '===' || trimmed === '---') {
      startNewPage();
      continue;
    }

    if (!trimmed) {
      cursorY -= lineHeight * 0.55;
      if (cursorY < bottomLimit) advanceColumnOrPage();
      continue;
    }

    const isHeading = /^#{1,3}\s+/.test(trimmed);
    const cleanText = sanitizeWinAnsi(isHeading ? trimmed.replace(/^#{1,3}\s+/, '') : rawLine.trimEnd());
    if (!cleanText) continue;

    const activeFont = isHeading ? fontBold : fontRegular;
    const activeSize = isHeading ? headingSize : fontSizePt;
    const activeLH = isHeading ? headingLineHeight : lineHeight;
    const textColor = isHeading ? rgb(0.12, 0.12, 0.35) : rgb(0.12, 0.12, 0.15);

    if (isHeading && cursorY < A4_HEIGHT - MARGIN_Y - 12) {
      cursorY -= 4;
    }

    const wrapped = wrapLineWithMeasurer(
      cleanText,
      (str) => activeFont.widthOfTextAtSize(str, activeSize),
      colWidth
    );

    for (const wLine of wrapped) {
      if (cursorY - activeSize < bottomLimit) {
        advanceColumnOrPage();
      }
      const colX = MARGIN_X + currentCol * (colWidth + COL_GAP);
      currentPage.drawText(wLine, {
        x: colX,
        y: cursorY - activeSize,
        size: activeSize,
        font: activeFont,
        color: textColor
      });
      cursorY -= activeLH;
    }
  }

  if (doc.getPageCount() === 0) {
    doc.addPage([A4_WIDTH, A4_HEIGHT]);
  }

  return await doc.save({ useObjectStreams: false });
}
