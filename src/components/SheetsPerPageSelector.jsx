import React from 'react';
import { QUICK_GRID_PRESETS, getCustomGridSetup } from '../utils/gridCalculator.js';
import { LayoutGrid, ArrowLeftRight, ArrowUpDown, Minus, Plus, Sparkles } from 'lucide-react';

export default function SheetsPerPageSelector({
  cols,
  setCols,
  rows,
  setRows,
  orientation,
  setOrientation,
  marginMm = 2,
  gapMm = 1,
  autoRotate = false,
  setAutoRotate,
  sourceAspectRatio
}) {
  const safeCols = Math.max(1, Math.min(10, Number(cols) || 2));
  const safeRows = Math.max(1, Math.min(10, Number(rows) || 2));
  const totalPerSheet = safeCols * safeRows;

  const liveGrid = getCustomGridSetup({
    cols: safeCols,
    rows: safeRows,
    orientation,
    marginMm,
    gapMm,
    sourceAspectRatio,
    autoRotate
  });

  const isLowFill = liveGrid.fillPercent < 70;

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Custom Page Grid
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Horizontal × Vertical
              </span>
            </h3>
            <p className="text-xs text-slate-400">Decide exact pages across &amp; down per A4 sheet</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-2xl font-black text-purple-400 tracking-tight">{totalPerSheet}</span>
          <span className="text-xs text-slate-400 ml-1">pages/sheet</span>
        </div>
      </div>

      {/* Horizontal (Columns) & Vertical (Rows) Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Horizontal Pages (Columns) */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-purple-400" />
              <span>Horizontal (Cols)</span>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCols(Math.max(1, safeCols - 1))}
                disabled={safeCols <= 1}
                className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-7 text-center text-sm font-black text-purple-300 font-mono">
                {safeCols}
              </span>
              <button
                type="button"
                onClick={() => setCols(Math.min(10, safeCols + 1))}
                disabled={safeCols >= 10}
                className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCols(n)}
                className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  safeCols === n
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical Pages (Rows) */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
              <span>Vertical (Rows)</span>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRows(Math.max(1, safeRows - 1))}
                disabled={safeRows <= 1}
                className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-7 text-center text-sm font-black text-indigo-300 font-mono">
                {safeRows}
              </span>
              <button
                type="button"
                onClick={() => setRows(Math.min(10, safeRows + 1))}
                disabled={safeRows >= 10}
                className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRows(n)}
                className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  safeRows === n
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Visual Grid Diagram & Space Utilization Meter */}
      <div className="bg-slate-950/70 rounded-xl p-3 border border-slate-800/80 flex items-center gap-3.5">
        {/* Tiny visual representation of the A4 grid */}
        <div
          className={`shrink-0 bg-slate-900 border border-slate-700 rounded p-1 grid gap-0.5 ${
            liveGrid.orientation === 'landscape' ? 'w-16 h-11' : 'w-11 h-16'
          }`}
          style={{
            gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${safeRows}, minmax(0, 1fr))`
          }}
        >
          {Array.from({ length: Math.min(36, totalPerSheet) }).map((_, idx) => (
            <div key={idx} className="bg-purple-500/40 border border-purple-400/50 rounded-[1px]" />
          ))}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-bold text-slate-200">
              {safeCols} Horizontal × {safeRows} Vertical ({liveGrid.orientation.toUpperCase()})
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                liveGrid.fillPercent >= 75
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60'
                  : 'bg-amber-950/70 text-amber-300 border-amber-700/60'
              }`}
            >
              Space Fill: {liveGrid.fillPercent}%
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            Card size: <span className="text-slate-200 font-mono">{liveGrid.cardWidthMm}×{liveGrid.cardHeightMm} mm</span> • Total <span className="text-purple-300 font-semibold">{totalPerSheet} pages</span> per A4
          </p>

          {isLowFill && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[10px] text-amber-300">
                Side space left when upright —
              </span>
              {liveGrid.betterOrientation !== liveGrid.orientation ? (
                <button
                  type="button"
                  onClick={() => setOrientation(liveGrid.betterOrientation)}
                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-400/40 transition cursor-pointer"
                >
                  Switch to {liveGrid.betterOrientation} ({liveGrid.betterFillPercent}%)
                </button>
              ) : setAutoRotate ? (
                <button
                  type="button"
                  onClick={() => setAutoRotate(true)}
                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-400/40 transition cursor-pointer"
                >
                  Rotate 90° to Fill Slot
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Quick 1-Click Presets */}
      <div>
        <label className="text-[11px] font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-300" />
          <span>Quick Presets:</span>
        </label>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
          {QUICK_GRID_PRESETS.map((p) => {
            const isActive = safeCols === p.cols && safeRows === p.rows;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setCols(p.cols);
                  setRows(p.rows);
                  setOrientation('auto');
                }}
                className={`py-1.5 px-1 rounded-lg text-center border transition cursor-pointer ${
                  isActive
                    ? 'bg-purple-600/90 border-purple-400 text-white shadow-sm'
                    : 'bg-slate-800/60 hover:bg-slate-700/80 border-slate-700/70 text-slate-300'
                }`}
              >
                <div className="text-xs font-extrabold">{p.sub}</div>
                <div className="text-[9px] opacity-75">{p.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* A4 Sheet Orientation */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
        <label className="text-xs font-medium text-slate-300">A4 Sheet Orientation</label>
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
          {[
            { id: 'auto', label: 'Auto (Best Fit)' },
            { id: 'portrait', label: 'Portrait' },
            { id: 'landscape', label: 'Landscape' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setOrientation(opt.id)}
              className={`px-2.5 py-1 text-xs rounded font-medium transition cursor-pointer ${
                orientation === opt.id
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
