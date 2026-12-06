import React from 'react';
import { Scissors, Hash, Contrast, Compass } from 'lucide-react';

function ToggleSwitch({ checked, onChange, label, badge, description }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      className="flex items-start justify-between gap-3 cursor-pointer select-none group"
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
          <span>{label}</span>
          {badge && (
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-violet-500/15 text-violet-300 border border-violet-500/25">
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{description}</p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={(e) => {
          e.stopPropagation();
          onChange(!checked);
        }}
        className={`relative shrink-0 w-9 h-5 rounded-full transition-colors cursor-pointer mt-0.5 ${
          checked ? 'bg-violet-600' : 'bg-slate-700'
        }`}
      >
        <span
          className={`block w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );
}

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
    <div className="studio-card rounded-2xl p-4 sm:p-5 space-y-4">
      
      {/* Header */}
      <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.06]">
        <span className="w-6 h-6 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-extrabold flex items-center justify-center">
          3
        </span>
        <div>
          <h3 className="text-sm font-bold text-white leading-tight">Cut &amp; Print Finishing</h3>
          <p className="text-[11px] text-slate-400">Scissor guides, margins, duplex &amp; preview boost</p>
        </div>
      </div>

      {/* Cut Lines Style */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
          <Scissors className="w-3.5 h-3.5 text-violet-400" />
          <span>Cut Line Guides</span>
        </label>
        <div className="grid grid-cols-4 gap-1.5">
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
              className={`py-1.5 px-2 text-xs rounded-xl font-semibold border text-center transition cursor-pointer ${
                cutLinesStyle === item.id
                  ? 'bg-violet-600 border-violet-500 text-white shadow-sm'
                  : 'bg-slate-800/55 border-white/[0.06] text-slate-400 hover:text-slate-200'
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
            Outer Margin: <span className="text-violet-300 font-mono">{marginMm}mm</span>
          </label>
          <div className="flex bg-[#070b14] p-0.5 rounded-xl border border-white/[0.06]">
            {[0, 1, 2, 4].map((mm) => (
              <button
                key={mm}
                type="button"
                onClick={() => setMarginMm(mm)}
                className={`flex-1 py-1 text-xs rounded-lg font-semibold transition cursor-pointer ${
                  marginMm === mm ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mm}mm
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
            Card Gap: <span className="text-violet-300 font-mono">{gapMm}mm</span>
          </label>
          <div className="flex bg-[#070b14] p-0.5 rounded-xl border border-white/[0.06]">
            {[0, 0.5, 1, 2].map((mm) => (
              <button
                key={mm}
                type="button"
                onClick={() => setGapMm(mm)}
                className={`flex-1 py-1 text-xs rounded-lg font-semibold transition cursor-pointer ${
                  gapMm === mm ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mm}mm
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Toggles Box */}
      <div className="p-3.5 rounded-xl bg-[#070b14]/75 border border-white/[0.06] space-y-3">
        <ToggleSwitch
          checked={autoRotate}
          onChange={setAutoRotate}
          label="Rotate Cards 90° to Fill Slot"
          badge="SIDEWAYS"
          description="Turns cards sideways only when slot shape differs significantly."
        />
        <div className="border-t border-white/[0.06] pt-3">
          <ToggleSwitch
            checked={isDuplexMirror}
            onChange={setIsDuplexMirror}
            label="Duplex Cut Mirroring (2-Sided)"
            badge="PRO TIP"
            description="Mirrors columns on back pages so double-sided cutouts line up."
          />
        </div>
      </div>

      {/* Page Numbers & Flow Order */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-violet-400" />
            <span>Reading Flow</span>
          </label>
          <div className="flex bg-[#070b14] p-0.5 rounded-xl border border-white/[0.06]">
            <button
              type="button"
              onClick={() => setPageOrder('horizontal')}
              className={`flex-1 py-1.5 text-xs rounded-lg font-semibold transition cursor-pointer ${
                pageOrder === 'horizontal' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Left→Right
            </button>
            <button
              type="button"
              onClick={() => setPageOrder('vertical')}
              className={`flex-1 py-1.5 text-xs rounded-lg font-semibold transition cursor-pointer ${
                pageOrder === 'vertical' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Top→Down
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
            <Hash className="w-3.5 h-3.5 text-violet-400" />
            <span>Page Badges</span>
          </label>
          <button
            type="button"
            onClick={() => setShowPageNumbers(!showPageNumbers)}
            className={`w-full py-1.5 px-3 rounded-xl text-xs font-semibold border text-center transition cursor-pointer ${
              showPageNumbers
                ? 'bg-violet-950/70 border-violet-500/60 text-violet-200'
                : 'bg-slate-800/60 border-white/[0.06] text-slate-400'
            }`}
          >
            {showPageNumbers ? '✓ Badges Shown' : 'Hidden'}
          </button>
        </div>
      </div>

      {/* Preview & PNG Filter */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
          <Contrast className="w-3.5 h-3.5 text-violet-400" />
          <span>Preview &amp; PNG Filter</span>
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
              className={`py-1.5 px-1.5 text-xs rounded-xl font-semibold border text-center transition cursor-pointer ${
                filterMode === mode.id
                  ? 'bg-violet-600 border-violet-500 text-white shadow-sm'
                  : 'bg-slate-800/55 border-white/[0.06] text-slate-400 hover:text-slate-200'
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
