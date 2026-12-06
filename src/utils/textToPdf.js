import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

/**
 * Sanitize text so pdf-lib WinAnsi StandardFonts never throw on curly quotes, dashes, bullets, or non-Latin1 glyphs.
 */
function sanitizeWinAnsi(str) {
  if (!str) return '';
  return str
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, '--')
    .replace(/\u2026/g, '...')
    .replace(/[\u2022\u25CF\u25E6]/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, '  ')
    // Replace any character outside printable WinAnsi range (0x20-0xFF except control chars)
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, '');
}

/**
 * Wrap a single paragraph line cleanly using exact PDF font metrics.
 */
function wrapLineExact(text, font, fontSize, maxWidth) {
  if (!text) return [''];
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];

  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Handle ultra-long unbreakable words (URLs, code tokens)
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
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
 * Convert uploaded/pasted plain text directly into multi-page 100% vector A4 PDF pages.
 * Automatically paginates page-by-page using exact font widths and compact margins.
 */
export async function generateVectorPdfFromText({
  text = '',
  title = '',
  fontSizePt = 10,
  columns = 1
}) {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const A4_WIDTH = 595.28;
  const A4_HEIGHT = 841.89;
  const MARGIN_X = 18;
  const MARGIN_Y = 20;
  const COL_GAP = 14;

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

    // Optional clean title header on Page 1 (or compact page header bar)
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

    // Subtle page footer inside A4 sheet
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

    // Explicit manual page break markers: ---page--- or ===
    if (trimmed === '---page---' || trimmed === '===' || trimmed === '---') {
      startNewPage();
      continue;
    }

    // Preserve empty lines as paragraph spacing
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

    const wrapped = wrapLineExact(cleanText, activeFont, activeSize, colWidth);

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

  // Ensure non-empty valid PDF even if input had only special glyphs
  if (doc.getPageCount() === 0) {
    doc.addPage([A4_WIDTH, A4_HEIGHT]);
  }

  return await doc.save({ useObjectStreams: false });
}
