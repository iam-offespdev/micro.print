import React, { useState } from 'react';
import { Scissors, Hash, Contrast, Compass, Lock, Eye, EyeOff } from 'lucide-react';

function ToggleSwitch({ checked, onChange, label, badge, description }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      className="flex items-start justify-between gap-3 cursor-pointer select-none"
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
          <span>{label}</span>
          {badge && (
            <span className="font-mono text-[9px] font-semibold px-1.5 py-0.2 rounded-full bg-[#fef3c6] text-[#b75000] uppercase">
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
            {description}
          </p>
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
          checked ? 'bg-zinc-900 dark:bg-zinc-100' : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      >
        <span
          className={`block w-3.5 h-3.5 rounded-full bg-white dark:bg-zinc-900 shadow transition-transform ${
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
  autoCropMargins,
  setAutoCropMargins,
  showPageNumbers,
  setShowPageNumbers,
  pageOrder,
  setPageOrder,
  filterMode,
  setFilterMode,
  protectEnabled = false,
  setProtectEnabled,
  pdfPassword = '',
  setPdfPassword,
  allowPrintingWhenProtected = true,
  setAllowPrintingWhenProtected
}) {
  const [showPass, setShowPass] = useState(false);
  return (
    <div className="paper-card rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          04 · Cut &amp; Finishing
        </span>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5">
          Margins, Scissor Guides &amp; Contrast
        </h3>
      </div>

      {/* Cut Lines Style */}
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 mb-2">
          <Scissors className="w-3.5 h-3.5 text-zinc-500" />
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
              className={`py-1.5 px-2 text-xs rounded-xl font-medium border text-center transition cursor-pointer ${
                cutLinesStyle === item.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-zinc-50 dark:text-zinc-900'
                  : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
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
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block mb-1.5">
            Outer Margin: <span className="font-mono text-zinc-900 dark:text-zinc-100">{marginMm}mm</span>
          </label>
          <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
            {[0, 1, 2, 4].map((mm) => (
              <button
                key={mm}
                type="button"
                onClick={() => setMarginMm(mm)}
                className={`flex-1 py-1 text-xs rounded-lg font-mono font-medium transition cursor-pointer ${
                  marginMm === mm
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {mm}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block mb-1.5">
            Card Gap: <span className="font-mono text-zinc-900 dark:text-zinc-100">{gapMm}mm</span>
          </label>
          <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
            {[0, 0.5, 1, 2].map((mm) => (
              <button
                key={mm}
                type="button"
                onClick={() => setGapMm(mm)}
                className={`flex-1 py-1 text-xs rounded-lg font-mono font-medium transition cursor-pointer ${
                  gapMm === mm
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {mm}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Toggles Box */}
      <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-3">
        <ToggleSwitch
          checked={autoRotate}
          onChange={setAutoRotate}
          label="Rotate Cards 90° to Fill Slot"
          badge="SIDEWAYS"
          description="Turns cards sideways only when slot shape differs."
        />
        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3">
          <ToggleSwitch
            checked={autoCropMargins}
            onChange={setAutoCropMargins}
            label="Auto-Trim White Margins"
            badge="VECTOR CROP"
            description="Trims blank PDF margins in vector space so text prints bigger."
          />
        </div>
        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3">
          <ToggleSwitch
            checked={isDuplexMirror}
            onChange={setIsDuplexMirror}
            label="Duplex Cut Mirroring"
            badge="2-SIDED"
            description="Mirrors back-page columns so double-sided cutouts align."
          />
        </div>
      </div>

      {/* Reading Flow & Badges */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 mb-1.5">
            <Compass className="w-3.5 h-3.5 text-zinc-500" />
            <span>Reading Flow</span>
          </label>
          <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <button
              type="button"
              onClick={() => setPageOrder('horizontal')}
              className={`flex-1 py-1.5 text-[11px] rounded-lg font-medium transition cursor-pointer ${
                pageOrder === 'horizontal'
                  ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              Left→Right
            </button>
            <button
              type="button"
              onClick={() => setPageOrder('vertical')}
              className={`flex-1 py-1.5 text-[11px] rounded-lg font-medium transition cursor-pointer ${
                pageOrder === 'vertical'
                  ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              Top→Down
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 mb-1.5">
            <Hash className="w-3.5 h-3.5 text-zinc-500" />
            <span>Page Badges</span>
          </label>
          <button
            type="button"
            onClick={() => setShowPageNumbers(!showPageNumbers)}
            className={`w-full py-1.5 px-3 rounded-xl text-xs font-medium border text-center transition cursor-pointer ${
              showPageNumbers
                ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-zinc-50 dark:text-zinc-900'
                : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500'
            }`}
          >
            {showPageNumbers ? '✓ Badges Shown' : 'Hidden'}
          </button>
        </div>
      </div>

      {/* Preview Filter */}
      <div>
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 mb-1.5">
          <Contrast className="w-3.5 h-3.5 text-zinc-500" />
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
              className={`py-1.5 px-1.5 text-xs rounded-xl font-medium border text-center transition cursor-pointer ${
                filterMode === mode.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-zinc-50 dark:text-zinc-900'
                  : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* PDF Password Protection */}
      {setProtectEnabled && (
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-3">
          <ToggleSwitch
            checked={protectEnabled}
            onChange={setProtectEnabled}
            label="Protect Downloadable PDF"
            badge="PASSWORD"
            description="Lock exported PDF with a password (Preview & Print remain ready)."
          />

          {protectEnabled && (
            <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>Set Open Password</span>
                  </label>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                      pdfPassword.trim()
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                        : 'bg-[#fef3c6] text-[#b75000]'
                    }`}
                  >
                    {pdfPassword.trim() ? 'Locked on Export' : 'Enter Password'}
                  </span>
                </div>

                <div className="relative flex items-center">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={pdfPassword}
                    onChange={(e) => setPdfPassword(e.target.value)}
                    placeholder="Type password for downloadable PDF..."
                    className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg pl-3 pr-9 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    title={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {setAllowPrintingWhenProtected && (
                <label className="flex items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allowPrintingWhenProtected}
                    onChange={(e) => setAllowPrintingWhenProtected(e.target.checked)}
                    className="rounded border-zinc-300 dark:border-zinc-700 accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                  />
                  <span>Allow printing after unlocking PDF</span>
                </label>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
