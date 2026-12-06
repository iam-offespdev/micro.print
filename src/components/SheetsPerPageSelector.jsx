import React, { useState } from 'react';
import { QUICK_GRID_PRESETS, getCustomGridSetup } from '../utils/gridCalculator.js';
import { ArrowLeftRight, ArrowUpDown, Minus, Plus, Bookmark, BookmarkPlus, X } from 'lucide-react';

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
  sourceAspectRatio,
  savedPresets = [],
  onSavePreset,
  onApplyPreset,
  onDeletePreset
}) {
  const [isAddingPreset, setIsAddingPreset] = useState(false);
  const [presetName, setPresetName] = useState('');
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
    <div className="paper-card rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              02 · Page Grid
            </span>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#fef3c6] text-[#b75000] uppercase">
              {safeCols}×{safeRows}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5">
            Horizontal × Vertical Layout
          </h3>
        </div>

        <div className="text-right">
          <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight font-mono">
            {totalPerSheet}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 ml-1">pages/sheet</span>
        </div>
      </div>

      {/* Horizontal (Columns) & Vertical (Rows) Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Horizontal */}
        <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-500" />
              <span>Horizontal</span>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCols(Math.max(1, safeCols - 1))}
                disabled={safeCols <= 1}
                className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-sm font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                {safeCols}
              </span>
              <button
                type="button"
                onClick={() => setCols(Math.min(10, safeCols + 1))}
                disabled={safeCols >= 10}
                className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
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
                className={`py-2 sm:py-1.5 rounded-lg text-xs font-semibold font-mono transition cursor-pointer ${
                  safeCols === n
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900'
                    : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical */}
        <div className="bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500" />
              <span>Vertical</span>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRows(Math.max(1, safeRows - 1))}
                disabled={safeRows <= 1}
                className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-sm font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                {safeRows}
              </span>
              <button
                type="button"
                onClick={() => setRows(Math.min(10, safeRows + 1))}
                disabled={safeRows >= 10}
                className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center justify-center disabled:opacity-30 transition cursor-pointer"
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
                className={`py-2 sm:py-1.5 rounded-lg text-xs font-semibold font-mono transition cursor-pointer ${
                  safeRows === n
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900'
                    : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Mini Grid Preview + Fill Indicator */}
      <div className="bg-zinc-50 dark:bg-zinc-900/70 rounded-xl p-3 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3.5">
        <div
          className={`shrink-0 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded p-1 grid gap-[2px] ${
            liveGrid.orientation === 'landscape' ? 'w-16 h-11' : 'w-11 h-16'
          }`}
          style={{
            gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${safeRows}, minmax(0, 1fr))`
          }}
        >
          {Array.from({ length: Math.min(36, totalPerSheet) }).map((_, idx) => (
            <div
              key={idx}
              className="bg-amber-200/80 dark:bg-amber-500/30 border border-amber-400/70 dark:border-amber-500/50 rounded-[1px]"
            />
          ))}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {safeCols} Horizontal × {safeRows} Vertical ({liveGrid.orientation.toUpperCase()})
            </span>
            <span
              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                liveGrid.fillPercent >= 75
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                  : 'bg-[#fef3c6] text-[#b75000]'
              }`}
            >
              Fill: {liveGrid.fillPercent}%
            </span>
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
            Card: {liveGrid.cardWidthMm}×{liveGrid.cardHeightMm} mm · {totalPerSheet} pages/A4
          </p>

          {isLowFill && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[10px] text-amber-700 dark:text-amber-300">
                Side space left upright —
              </span>
              {liveGrid.betterOrientation !== liveGrid.orientation ? (
                <button
                  type="button"
                  onClick={() => setOrientation(liveGrid.betterOrientation)}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#fef3c6] text-[#b75000] hover:opacity-90 transition cursor-pointer"
                >
                  Use {liveGrid.betterOrientation} ({liveGrid.betterFillPercent}%)
                </button>
              ) : setAutoRotate ? (
                <button
                  type="button"
                  onClick={() => setAutoRotate(true)}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#fef3c6] text-[#b75000] hover:opacity-90 transition cursor-pointer"
                >
                  Rotate 90° to Fill
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Quick Presets */}
      <div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-1.5">
          Quick Presets
        </span>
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
                className={`py-1.5 px-1 rounded-xl text-center border transition cursor-pointer ${
                  isActive
                    ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-zinc-50 dark:text-zinc-900'
                    : 'bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="text-xs font-bold font-mono">{p.sub}</div>
                <div className="text-[9px] opacity-75">{p.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Saved Custom Profiles */}
      {onSavePreset && (
        <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <Bookmark className="w-3 h-3" /> Saved Layouts
            </span>
            {!isAddingPreset && (
              <button
                type="button"
                onClick={() => {
                  setPresetName(`${safeCols}×${safeRows} Profile`);
                  setIsAddingPreset(true);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                <BookmarkPlus className="w-3 h-3" /> Save Current
              </button>
            )}
          </div>

          {isAddingPreset && (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && presetName.trim()) {
                    onSavePreset(presetName.trim());
                    setPresetName('');
                    setIsAddingPreset(false);
                  } else if (e.key === 'Escape') {
                    setIsAddingPreset(false);
                  }
                }}
                placeholder="Preset name..."
                maxLength={28}
                className="flex-1 min-w-0 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  if (!presetName.trim()) return;
                  onSavePreset(presetName.trim());
                  setPresetName('');
                  setIsAddingPreset(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 text-xs font-medium cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsAddingPreset(false)}
                className="p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {savedPresets.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {savedPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="inline-flex items-center gap-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 pl-2.5 pr-1 py-1 text-[11px]"
                >
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="font-medium text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                  >
                    {preset.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePreset(preset.id)}
                    title="Delete preset"
                    className="p-0.5 rounded-full text-zinc-400 hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sheet Orientation */}
      <div className="flex items-center justify-between pt-2.5 border-t border-zinc-200 dark:border-zinc-800">
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Sheet Orientation
        </label>
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-full border border-zinc-200 dark:border-zinc-700">
          {[
            { id: 'auto', label: 'Auto' },
            { id: 'portrait', label: 'Portrait' },
            { id: 'landscape', label: 'Landscape' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setOrientation(opt.id)}
              className={`px-3 py-1 text-xs rounded-full font-medium transition cursor-pointer ${
                orientation === opt.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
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
