import { PDFDocument, rgb, degrees, LineCapStyle, StandardFonts } from 'pdf-lib';
import { getCustomGridSetup, getGridSetup, calculateSheetSlots } from './gridCalculator.js';

/**
 * Main Vector N-Up PDF Converter
 * Converts an input PDF into a custom Horizontal × Vertical micro-printing layout
 * Preserves 100% vector quality of uploaded PDFs.
 */
export async function generateNUpPdf({
  sourcePdfBytes,
  cols = null,
  rows = null,
  sheetsPerPage = 4,
  orientation = 'auto',
  configId = null,
  marginMm = 2,
  gapMm = 1,
  cutLinesStyle = 'dashed', // 'dashed', 'dotted', 'solid', 'none'
  isDuplexMirror = false,
  showPageNumbers = true,
  autoRotate = false,
  pageOrder = 'horizontal', // 'horizontal' or 'vertical'
  selectedPages = null // null means all pages
}) {
  const sourceDoc = await PDFDocument.load(sourcePdfBytes);
  const totalSrcPages = sourceDoc.getPageCount();

  // Determine active pages
  let pagesToProcess = [];
  if (Array.isArray(selectedPages) && selectedPages.length > 0) {
    pagesToProcess = selectedPages.filter(p => p >= 1 && p <= totalSrcPages).map(p => p - 1);
  } else {
    pagesToProcess = Array.from({ length: totalSrcPages }, (_, i) => i);
  }

  if (pagesToProcess.length === 0) {
    throw new Error("No pages selected to convert.");
  }

  const targetDoc = await PDFDocument.create();
  const fontBadge = await targetDoc.embedFont(StandardFonts.Helvetica);
  const fontBadgeBold = await targetDoc.embedFont(StandardFonts.HelveticaBold);

  // Embed source pages into target doc first so we know exact source aspect ratio
  const embeddedPages = await targetDoc.embedPdf(sourceDoc, pagesToProcess);
  const firstPage = embeddedPages[0];
  const sourceAspectRatio = firstPage ? (firstPage.width / firstPage.height) : (595.28 / 841.89);

  // Get grid configuration from explicit cols × rows or legacy sheetsPerPage
  const gridSetup = (cols && rows)
    ? getCustomGridSetup({ cols, rows, orientation, marginMm, gapMm, sourceAspectRatio, autoRotate })
    : getGridSetup(sheetsPerPage, orientation, configId);

  const effectiveSheetsPerPage = gridSetup.cols * gridSetup.rows;
  const slotsPerSheet = effectiveSheetsPerPage;
  const totalSheets = Math.ceil(embeddedPages.length / slotsPerSheet);

  for (let sheetIdx = 0; sheetIdx < totalSheets; sheetIdx++) {
    // Add new A4 sheet
    const targetPage = targetDoc.addPage([gridSetup.pageSize.width, gridSetup.pageSize.height]);

    // Calculate slot coordinates for this sheet
    const slotInfo = calculateSheetSlots({
      cols: gridSetup.cols,
      rows: gridSetup.rows,
      pageSize: gridSetup.pageSize,
      marginMm,
      gapMm,
      sheetIndex: sheetIdx,
      isDuplexMirror,
      flow: pageOrder
    });

    const startIdx = sheetIdx * slotsPerSheet;
    const endIdx = Math.min(startIdx + slotsPerSheet, embeddedPages.length);

    // Place each page into its slot
    for (let slotPos = 0; slotPos < (endIdx - startIdx); slotPos++) {
      const pageIndexInProcess = startIdx + slotPos;
      const embedded = embeddedPages[pageIndexInProcess];
      const origPageNum = pagesToProcess[pageIndexInProcess] + 1;
      const slot = slotInfo.slots[slotPos];

      const embWidth = embedded.width;
      const embHeight = embedded.height;

      // Compute upright scale vs 90-deg rotated scale
      const scaleNormal = Math.min(slot.width / embWidth, slot.height / embHeight);
      const areaNormal = (embWidth * scaleNormal) * (embHeight * scaleNormal);

      const scaleRot = Math.min(slot.width / embHeight, slot.height / embWidth);
      const areaRot = (embHeight * scaleRot) * (embWidth * scaleRot);

      const shouldRotate = autoRotate && (areaRot > areaNormal * 1.15);

      const scaledW = shouldRotate ? (embHeight * scaleRot) : (embWidth * scaleNormal);
      const scaledH = shouldRotate ? (embWidth * scaleRot) : (embHeight * scaleNormal);

      // Center within slot
      const posX = slot.x + (slot.width - scaledW) / 2;
      const posY = slot.y + (slot.height - scaledH) / 2;

      // Draw background card outline / white background
      targetPage.drawRectangle({
        x: posX,
        y: posY,
        width: scaledW,
        height: scaledH,
        color: rgb(1, 1, 1),
        borderColor: rgb(0.85, 0.85, 0.88),
        borderWidth: 0.5
      });

      // Draw embedded source page (upright or rotated -90 deg cleanly inside box)
      if (shouldRotate) {
        targetPage.drawPage(embedded, {
          x: posX,
          y: posY + scaledH,
          width: scaledH,
          height: scaledW,
          rotate: degrees(-90),
        });
      } else {
        targetPage.drawPage(embedded, {
          x: posX,
          y: posY,
          width: scaledW,
          height: scaledH,
        });
      }

      // Optional compact page index badge in top-right corner
      if (showPageNumbers) {
        const badgeLabel = `P.${origPageNum}`;
        const badgeW = origPageNum >= 100 ? 27 : origPageNum >= 10 ? 23 : 19;
        const badgeH = 9;
        targetPage.drawRectangle({
          x: posX + scaledW - badgeW - 2,
          y: posY + scaledH - badgeH - 2,
          width: badgeW,
          height: badgeH,
          color: rgb(0.92, 0.92, 0.97),
          borderColor: rgb(0.7, 0.7, 0.82),
          borderWidth: 0.4
        });
        targetPage.drawText(badgeLabel, {
          x: posX + scaledW - badgeW,
          y: posY + scaledH - badgeH + 0.5,
          size: 5.5,
          font: fontBadgeBold,
          color: rgb(0.2, 0.2, 0.45)
        });
      }
    }

    // Draw vector cut lines
    if (cutLinesStyle !== 'none') {
      const isDashed = cutLinesStyle === 'dashed';
      const isDotted = cutLinesStyle === 'dotted';
      const dashArray = isDashed ? [6, 4] : isDotted ? [2, 3] : undefined;
      const lineColor = rgb(0.65, 0.65, 0.7);

      slotInfo.cutLines.vertical.forEach(vl => {
        targetPage.drawLine({
          start: { x: vl.x, y: vl.y1 },
          end: { x: vl.x, y: vl.y2 },
          thickness: 0.75,
          color: lineColor,
          dashArray,
          lineCap: LineCapStyle.Round
        });
      });

      slotInfo.cutLines.horizontal.forEach(hl => {
        targetPage.drawLine({
          start: { x: hl.x1, y: hl.y },
          end: { x: hl.x2, y: hl.y },
          thickness: 0.75,
          color: lineColor,
          dashArray,
          lineCap: LineCapStyle.Round
        });
      });
    }

    // Sheet footer indicator
    targetPage.drawText(
      `MicroPrint Sheet ${sheetIdx + 1} of ${totalSheets}  •  ${gridSetup.cols}×${gridSetup.rows} (${effectiveSheetsPerPage} Pages/Sheet)  •  Created by Abhishek`,
      {
        x: slotInfo.marginPt,
        y: Math.max(4, slotInfo.marginPt / 2),
        size: 5.5,
        font: fontBadge,
        color: rgb(0.55, 0.55, 0.6)
      }
    );
  }

  const outputBytes = await targetDoc.save({ useObjectStreams: false });
  const blob = typeof Blob !== 'undefined' ? new Blob([outputBytes], { type: 'application/pdf' }) : null;
  const blobUrl = blob && typeof URL !== 'undefined' ? URL.createObjectURL(blob) : null;

  return {
    pdfBytes: outputBytes,
    blob,
    blobUrl,
    totalSheets,
    totalSrcPages: embeddedPages.length,
    sheetsPerPage: effectiveSheetsPerPage,
    gridSetup
  };
}
