// A4 dimensions in Points (72 points per inch) and Millimeters
export const A4_POINTS = {
  portrait: { width: 595.28, height: 841.89 },
  landscape: { width: 841.89, height: 595.28 }
};

export const MM_TO_POINTS = 72 / 25.4; // ~2.83465 pt/mm

/**
 * Default grid configurations for sheets per page (2 to 8)
 */
export const GRID_PRESETS = {
  2: {
    recommendedOrientation: 'landscape',
    configs: [
      { id: '2x1', label: '2 Columns × 1 Row (Landscape)', cols: 2, rows: 1, orientation: 'landscape' },
      { id: '1x2', label: '1 Column × 2 Rows (Portrait)', cols: 1, rows: 2, orientation: 'portrait' },
    ]
  },
  3: {
    recommendedOrientation: 'portrait',
    configs: [
      { id: '1x3', label: '1 Column × 3 Rows (Portrait)', cols: 1, rows: 3, orientation: 'portrait' },
      { id: '3x1', label: '3 Columns × 1 Row (Landscape)', cols: 3, rows: 1, orientation: 'landscape' },
    ]
  },
  4: {
    recommendedOrientation: 'portrait',
    configs: [
      { id: '2x2', label: '2 Columns × 2 Rows (Portrait Standard)', cols: 2, rows: 2, orientation: 'portrait' },
      { id: '4x1', label: '4 Columns × 1 Row (Landscape Strip)', cols: 4, rows: 1, orientation: 'landscape' },
    ]
  },
  5: {
    recommendedOrientation: 'portrait',
    configs: [
      { id: '2x3-5', label: '2×3 Balanced (5 Cards on Portrait)', cols: 2, rows: 3, orientation: 'portrait', maxSlots: 5 },
      { id: '3x2-5', label: '3×2 Balanced (5 Cards on Landscape)', cols: 3, rows: 2, orientation: 'landscape', maxSlots: 5 },
    ]
  },
  6: {
    recommendedOrientation: 'landscape',
    configs: [
      { id: '3x2', label: '3 Columns × 2 Rows (Landscape)', cols: 3, rows: 2, orientation: 'landscape' },
      { id: '2x3', label: '2 Columns × 3 Rows (Portrait)', cols: 2, rows: 3, orientation: 'portrait' },
    ]
  },
  7: {
    recommendedOrientation: 'portrait',
    configs: [
      { id: '2x4-7', label: '2×4 Balanced (7 Cards on Portrait)', cols: 2, rows: 4, orientation: 'portrait', maxSlots: 7 },
      { id: '4x2-7', label: '4×2 Balanced (7 Cards on Landscape)', cols: 4, rows: 2, orientation: 'landscape', maxSlots: 7 },
    ]
  },
  8: {
    recommendedOrientation: 'portrait',
    configs: [
      { id: '2x4', label: '2 Columns × 4 Rows (Portrait Pocket Slips)', cols: 2, rows: 4, orientation: 'portrait' },
      { id: '4x2', label: '4 Columns × 2 Rows (Landscape)', cols: 4, rows: 2, orientation: 'landscape' },
    ]
  }
};

/**
 * Get grid setup for a given sheetsPerPage (2 to 8) and optional preferred orientation
 */
export function getGridSetup(sheetsPerPage, orientation = 'auto', configId = null) {
  const count = Math.max(2, Math.min(8, parseInt(sheetsPerPage, 10) || 4));
  const preset = GRID_PRESETS[count];
  
  let selectedConfig;
  if (configId) {
    selectedConfig = preset.configs.find(c => c.id === configId);
  }

  if (!selectedConfig) {
    if (orientation === 'portrait') {
      selectedConfig = preset.configs.find(c => c.orientation === 'portrait') || preset.configs[0];
    } else if (orientation === 'landscape') {
      selectedConfig = preset.configs.find(c => c.orientation === 'landscape') || preset.configs[0];
    } else {
      // Auto: pick the recommended one
      selectedConfig = preset.configs.find(c => c.orientation === preset.recommendedOrientation) || preset.configs[0];
    }
  }

  const resolvedOrientation = selectedConfig.orientation;
  const pageSize = A4_POINTS[resolvedOrientation];

  return {
    sheetsPerPage: count,
    orientation: resolvedOrientation,
    cols: selectedConfig.cols,
    rows: selectedConfig.rows,
    configId: selectedConfig.id,
    label: selectedConfig.label,
    pageSize,
    availableConfigs: preset.configs
  };
}

/**
 * Calculate slot coordinates for each item on a sheet
 */
export function calculateSheetSlots({
  cols,
  rows,
  pageSize,
  marginMm = 4,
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
