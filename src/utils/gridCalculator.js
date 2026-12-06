// A4 dimensions in Points (72 points per inch) and Millimeters
export const A4_POINTS = {
  portrait: { width: 595.28, height: 841.89 },
  landscape: { width: 841.89, height: 595.28 }
};

export const MM_TO_POINTS = 72 / 25.4; // ~2.83465 pt/mm

/**
 * Quick 1-click preset grids (Horizontal cols × Vertical rows)
 */
export const QUICK_GRID_PRESETS = [
  { id: '2x1', label: '2 Pages', sub: '2×1', cols: 2, rows: 1, orientation: 'landscape' },
  { id: '2x2', label: '4 Pages', sub: '2×2', cols: 2, rows: 2, orientation: 'portrait' },
  { id: '3x2', label: '6 Pages', sub: '3×2', cols: 3, rows: 2, orientation: 'landscape' },
  { id: '4x2', label: '8 Pages', sub: '4×2', cols: 4, rows: 2, orientation: 'landscape' },
  { id: '3x3', label: '9 Pages', sub: '3×3', cols: 3, rows: 3, orientation: 'portrait' },
  { id: '5x2', label: '10 Pages', sub: '5×2', cols: 5, rows: 2, orientation: 'landscape' },
  { id: '4x3', label: '12 Pages', sub: '4×3', cols: 4, rows: 3, orientation: 'landscape' },
];

/**
 * Legacy map helper for unitsCount -> best (cols, rows)
 */
export function getOptimalGridForCount(count) {
  const n = Math.max(1, Math.min(100, parseInt(count, 10) || 4));
  const map = {
    1: { cols: 1, rows: 1 },
    2: { cols: 2, rows: 1 },
    3: { cols: 3, rows: 1 },
    4: { cols: 2, rows: 2 },
    5: { cols: 3, rows: 2 },
    6: { cols: 3, rows: 2 },
    7: { cols: 4, rows: 2 },
    8: { cols: 4, rows: 2 },
    9: { cols: 3, rows: 3 },
    10: { cols: 5, rows: 2 },
    12: { cols: 4, rows: 3 },
  };
  if (map[n]) return map[n];
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  return { cols, rows };
}

/**
 * Compute custom grid setup from explicit Horizontal (cols) and Vertical (rows) counts.
 * Automatically picks best A4 sheet orientation when orientation === 'auto'.
 */
export function getCustomGridSetup({
  cols = 2,
  rows = 2,
  orientation = 'auto',
  marginMm = 2,
  gapMm = 1,
  sourceAspectRatio = A4_POINTS.portrait.width / A4_POINTS.portrait.height,
  autoRotate = false
}) {
  const safeCols = Math.max(1, Math.min(10, parseInt(cols, 10) || 2));
  const safeRows = Math.max(1, Math.min(10, parseInt(rows, 10) || 2));

  const calcStats = (orient) => {
    const pageSize = A4_POINTS[orient];
    const marginPt = marginMm * MM_TO_POINTS;
    const gapPt = gapMm * MM_TO_POINTS;
    const slotW = (pageSize.width - 2 * marginPt - (safeCols - 1) * gapPt) / safeCols;
    const slotH = (pageSize.height - 2 * marginPt - (safeRows - 1) * gapPt) / safeRows;
    const slotRatio = slotW / slotH;

    const uprightEff = Math.min(slotRatio / sourceAspectRatio, sourceAspectRatio / slotRatio);
    const rotatedRatio = 1 / sourceAspectRatio;
    const rotatedEff = Math.min(slotRatio / rotatedRatio, rotatedRatio / slotRatio);
    const eff = autoRotate ? Math.max(uprightEff, rotatedEff) : uprightEff;

    return {
      orient,
      pageSize,
      slotW,
      slotH,
      uprightEff,
      eff,
      fillPercent: Math.round(eff * 100),
      cardWidthMm: Math.round(slotW / MM_TO_POINTS),
      cardHeightMm: Math.round(slotH / MM_TO_POINTS)
    };
  };

  const portraitStats = calcStats('portrait');
  const landscapeStats = calcStats('landscape');

  let chosen;
  if (orientation === 'portrait') {
    chosen = portraitStats;
  } else if (orientation === 'landscape') {
    chosen = landscapeStats;
  } else {
    // Auto: pick whichever maximizes upright slot fill (prefers portrait on tie)
    chosen = portraitStats.uprightEff >= landscapeStats.uprightEff - 0.01 ? portraitStats : landscapeStats;
  }

  const sheetsPerPage = safeCols * safeRows;

  return {
    cols: safeCols,
    rows: safeRows,
    sheetsPerPage,
    maxSlots: sheetsPerPage,
    orientation: chosen.orient,
    pageSize: chosen.pageSize,
    fillPercent: chosen.fillPercent,
    cardWidthMm: chosen.cardWidthMm,
    cardHeightMm: chosen.cardHeightMm,
    betterOrientation: portraitStats.uprightEff >= landscapeStats.uprightEff ? 'portrait' : 'landscape',
    betterFillPercent: Math.max(portraitStats.fillPercent, landscapeStats.fillPercent),
    label: `${safeCols} Horizontal × ${safeRows} Vertical (${chosen.orient.toUpperCase()})`
  };
}

/**
 * Legacy compatibility wrapper
 */
export function getGridSetup(sheetsPerPage, orientation = 'auto', configId = null) {
  const { cols, rows } = getOptimalGridForCount(sheetsPerPage);
  return getCustomGridSetup({ cols, rows, orientation });
}

/**
 * Calculate slot coordinates for each item on a sheet
 */
export function calculateSheetSlots({
  cols,
  rows,
  pageSize,
  marginMm = 2,
  gapMm = 1,
  sheetIndex = 0,
  isDuplexMirror = false,
  flow = 'horizontal' // 'horizontal' (Z-order) or 'vertical' (N-order)
}) {
  const marginPt = marginMm * MM_TO_POINTS;
  const gapPt = gapMm * MM_TO_POINTS;

  const totalGapWidth = (cols - 1) * gapPt;
  const totalGapHeight = (rows - 1) * gapPt;

  const availableWidth = pageSize.width - (2 * marginPt) - totalGapWidth;
  const availableHeight = pageSize.height - (2 * marginPt) - totalGapHeight;

  const slotWidth = availableWidth / cols;
  const slotHeight = availableHeight / rows;

  const slots = [];
  const totalSlots = cols * rows;

  // On back pages (odd sheetIndex: 1, 3, 5...), if duplex mirroring is enabled,
  // columns should be flipped (col -> cols - 1 - col) so cut lines align when flipped horizontally!
  const isBackPage = sheetIndex % 2 === 1;
  const shouldMirror = isDuplexMirror && isBackPage;

  for (let i = 0; i < totalSlots; i++) {
    let col, row;
    if (flow === 'horizontal') {
      col = i % cols;
      row = Math.floor(i / cols);
    } else {
      row = i % rows;
      col = Math.floor(i / rows);
    }

    const actualCol = shouldMirror ? (cols - 1 - col) : col;

    // In PDF coordinates, (0, 0) is bottom-left, so invert row for Y
    const x = marginPt + (actualCol * (slotWidth + gapPt));
    // row 0 is top
    const yTop = pageSize.height - marginPt - (row * (slotHeight + gapPt));
    const y = yTop - slotHeight;

    slots.push({
      slotIndex: i,
      col: actualCol,
      row,
      x,
      y,
      width: slotWidth,
      height: slotHeight,
      // CSS screen coordinates (top-left is 0,0)
      cssLeft: x,
      cssTop: marginPt + (row * (slotHeight + gapPt)),
      cssWidth: slotWidth,
      cssHeight: slotHeight,
    });
  }

  // Calculate cut line coordinates
  const cutLines = {
    vertical: [],
    horizontal: []
  };

  for (let c = 1; c < cols; c++) {
    const xLine = marginPt + (c * slotWidth) + ((c - 0.5) * gapPt);
    cutLines.vertical.push({
      x: xLine,
      y1: marginPt / 2,
      y2: pageSize.height - (marginPt / 2),
      cssLeft: xLine,
      cssTop1: marginPt / 2,
      cssTop2: pageSize.height - (marginPt / 2)
    });
  }

  for (let r = 1; r < rows; r++) {
    const yLineFromTop = marginPt + (r * slotHeight) + ((r - 0.5) * gapPt);
    const yLinePdf = pageSize.height - yLineFromTop;
    cutLines.horizontal.push({
      y: yLinePdf,
      x1: marginPt / 2,
      x2: pageSize.width - (marginPt / 2),
      cssTop: yLineFromTop,
      cssLeft1: marginPt / 2,
      cssLeft2: pageSize.width - (marginPt / 2)
    });
  }

  return {
    slots,
    cutLines,
    slotWidth,
    slotHeight,
    pageSize,
    marginPt,
    gapPt
  };
}
