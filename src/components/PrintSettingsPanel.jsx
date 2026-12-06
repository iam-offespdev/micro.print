import React from 'react';
import { Sliders, Scissors, Copy, Hash, Contrast, Compass, ShieldCheck } from 'lucide-react';

export default function PrintSettingsPanel({
  marginMm,
  setMarginMm,
  gapMm,
  setGapMm,
  cutLinesStyle,
  setCutLinesStyle,
  isDuplexMirror,
  setIsDuplexMirror,
  autoRotate,
  setAutoRotate,
  showPageNumbers,
  setShowPageNumbers,
  pageOrder,
  setPageOrder,
  filterMode,
  setFilterMode
}) {
  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm space-y-5">
      
      {/* Header */}
      <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
        <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <Sliders className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">Cut & Print Finishing</h3>
          <p className="text-xs text-slate-400">Scissors guides, margins, duplex mirroring & contrast</p>
        </div>
      </div>

      {/* Cut Lines Style */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
          <Scissors className="w-3.5 h-3.5 text-purple-400" />
          <span>Cut Line Guides</span>
        </label>
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: 'dashed', label: 'Dashed' },
            { id: 'dotted', label: 'Dotted' },
            { id: 'solid', label: 'Solid' },
            { id: 'none', label: 'None' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCutLinesStyle(item.id)}
              className={`py-1.5 px-2 text-xs rounded-lg font-medium border text-center transition ${
                cutLinesStyle === item.id
                  ? 'bg-purple-600 border-purple-500 text-white shadow-sm'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Margins & Gap */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
            Outer Margin: <span className="text-purple-400 font-mono">{marginMm}mm</span>
          </label>
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            {[0, 1, 2, 4].map((mm) => (
              <button
                key={mm}
                type="button"
                onClick={() => setMarginMm(mm)}
                className={`flex-1 py-1 text-xs rounded font-medium transition ${
                  marginMm === mm ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mm}mm
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
            Card Gap: <span className="text-purple-400 font-mono">{gapMm}mm</span>
          </label>
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            {[0, 0.5, 1, 2].map((mm) => (
              <button
                key={mm}
                type="button"
                onClick={() => setGapMm(mm)}
                className={`flex-1 py-1 text-xs rounded font-medium transition ${
                  gapMm === mm ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mm}mm
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Smart Auto-Rotate to Minimize Empty Side Space */}
      <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={autoRotate}
            onChange={(e) => setAutoRotate(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded text-purple-600 bg-slate-800 border-slate-700 focus:ring-purple-500 accent-purple-600"
          />
          <div>
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <span>Smart Auto-Rotate (Zero Side Waste)</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                AUTO FIT
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
              Rotates cards 90° automatically when slot proportions differ so empty side margins are eliminated.
            </p>
          </div>
        </label>

        <div className="border-t border-slate-800/80 pt-2.5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isDuplexMirror}
              onChange={(e) => setIsDuplexMirror(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-purple-600 bg-slate-800 border-slate-700 focus:ring-purple-500 accent-purple-600"
            />
            <div>
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <span>Duplex Cut Mirroring (2-Sided Print)</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  PRO TIP
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                Horizontally mirrors columns on back pages so cards align back-to-back when cut through with scissors.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Page Numbers & Flow Order */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            <span>Reading Flow</span>
          </label>
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setPageOrder('horizontal')}
              className={`flex-1 py-1 text-xs rounded font-medium transition ${
                pageOrder === 'horizontal' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Left→Right
            </button>
            <button
              type="button"
              onClick={() => setPageOrder('vertical')}
              className={`flex-1 py-1 text-xs rounded font-medium transition ${
                pageOrder === 'vertical' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Top→Down
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
            <Hash className="w-3.5 h-3.5 text-purple-400" />
            <span>Page Labels</span>
          </label>
          <button
            type="button"
            onClick={() => setShowPageNumbers(!showPageNumbers)}
            className={`w-full py-1.5 px-3 rounded-lg text-xs font-medium border text-center transition ${
              showPageNumbers
                ? 'bg-purple-950/60 border-purple-500 text-purple-200'
                : 'bg-slate-800/60 border-slate-700 text-slate-400'
            }`}
          >
            {showPageNumbers ? '✓ Badges Shown' : 'Hidden'}
          </button>
        </div>
      </div>

      {/* Micro-Print Legibility & Contrast Filters */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
          <Contrast className="w-3.5 h-3.5 text-purple-400" />
          <span>Micro-Print Legibility Boost</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {[
            { id: 'normal', label: 'Original' },
            { id: 'high-contrast', label: 'Laser B&W' },
            { id: 'grayscale', label: 'Grayscale' },
            { id: 'invert', label: 'Invert Dark' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setFilterMode(mode.id)}
              className={`py-1.5 px-1.5 text-xs rounded-lg font-medium border text-center transition ${
                filterMode === mode.id
                  ? 'bg-purple-600 border-purple-500 text-white shadow-sm'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
