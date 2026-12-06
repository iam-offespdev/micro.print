import React from 'react';
import { GRID_PRESETS } from '../utils/gridCalculator.js';
import { LayoutGrid, Check, Sparkles } from 'lucide-react';

export default function SheetsPerPageSelector({
  sheetsPerPage,
  setSheetsPerPage,
  orientation,
  setOrientation,
  selectedConfigId,
  setSelectedConfigId
}) {
  const currentCount = Math.max(2, Math.min(10, Number(sheetsPerPage) || 4));
  const preset = GRID_PRESETS[currentCount];

  const sheetDescriptions = {
    2: { name: '2 Sheets / Page', badge: '50% Scale (A5)', note: 'Easy to read, great for 2-column lecture slides or half-sheet study booklets.' },
    3: { name: '3 Sheets / Page', badge: '33% Scale', note: 'Tri-fold strip layout, ideal for quick summary formula cards.' },
    4: { name: '4 Sheets / Page', badge: 'Popular Choice', note: 'Standard 2×2 grid (A6 size). The most popular format for exam revision sheets!' },
    5: { name: '5 Sheets / Page', badge: '5-Card Grid', note: 'Balanced 5-slot arrangement for chapters with 5 main units.' },
    6: { name: '6 Sheets / Page', badge: 'High Density', note: 'Compact 3×2 or 2×3 cards. Fits 6 full slides onto a single sheet of paper.' },
    7: { name: '7 Sheets / Page', badge: 'Dense 7-Up', note: '7 micro-cards balanced on an A4 sheet for maximum topic packing.' },
    8: { name: '8 Sheets / Page', badge: 'Pocket Cheat Slips', note: 'Ultra-dense 4×2 or 2×4 micro cards. Perfect for wallet slips and formula cheats!' },
    9: { name: '9 Sheets / Page', badge: '3×3 Compact Grid', note: 'Exact 3×3 square-balanced grid on Portrait A4 for crisp 9-card study sheets.' },
    10: { name: '10 Sheets / Page', badge: 'Max Density 10-Up', note: 'Maximum 5×2 or 2×5 micro packing — fits 10 full pages onto a single A4 sheet!' },
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      {/* Title */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Sheets Per Page
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Min 2 • Max 10
              </span>
            </h3>
            <p className="text-xs text-slate-400">Choose how many A4 pages are packed onto 1 printed sheet</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-2xl font-black text-purple-400 tracking-tight">{currentCount}</span>
          <span className="text-xs text-slate-400 ml-1">per A4</span>
        </div>
      </div>

      {/* Button Row (2 to 10) */}
      <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5 mb-4">
        {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
          const isSelected = currentCount === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => {
                setSheetsPerPage(num);
                setSelectedConfigId(null); // reset to auto config for that count
              }}
              className={`relative flex flex-col items-center justify-center py-2 px-0.5 rounded-xl font-bold transition-all ${
                isSelected
                  ? 'bg-gradient-to-b from-purple-600 to-indigo-700 text-white shadow-lg shadow-purple-600/30 border border-purple-400 scale-[1.03]'
                  : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60 hover:border-slate-600'
              }`}
            >
              {num === 4 && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-wider bg-amber-400 text-black px-1.5 py-0.2 rounded-full font-black shadow">
                  ★
                </span>
              )}
              <span className="text-sm sm:text-base">{num}</span>
              <span className="text-[9px] font-normal opacity-75">sheets</span>
            </button>
          );
        })}
      </div>

      {/* Slider Control */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>Min: 2 per page</span>
          <span>Max: 10 per page</span>
        </div>
        <input
          type="range"
          min="2"
          max="10"
          step="1"
          value={currentCount}
          onChange={(e) => {
            setSheetsPerPage(parseInt(e.target.value, 10));
            setSelectedConfigId(null);
          }}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:accent-purple-400"
        />
      </div>

      {/* Description & Preset Info */}
      <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-bold text-slate-200">
            {sheetDescriptions[currentCount].name}
          </span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-900/60 text-purple-300 border border-purple-700/50">
            {sheetDescriptions[currentCount].badge}
          </span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          {sheetDescriptions[currentCount].note}
        </p>
      </div>

      {/* Layout Configurations (Orientation & Grid Arrangements) */}
      <div className="space-y-3 pt-2 border-t border-slate-800/80">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-300">A4 Sheet Orientation</label>
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            {[
              { id: 'auto', label: 'Auto' },
              { id: 'portrait', label: 'Portrait' },
              { id: 'landscape', label: 'Landscape' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setOrientation(opt.id);
                  setSelectedConfigId(null);
                }}
                className={`px-2.5 py-1 text-xs rounded font-medium transition ${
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

        {/* Grid sub-presets if count has multiple arrangements */}
        {preset?.configs?.length > 1 && (
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">
              Available Grid Arrangements:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {preset.configs.map((cfg) => {
                const isSelected = selectedConfigId === cfg.id || (!selectedConfigId && cfg.orientation === (orientation === 'auto' ? preset.recommendedOrientation : orientation));
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => setSelectedConfigId(cfg.id)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border text-left transition ${
                      isSelected
                        ? 'bg-purple-950/50 border-purple-500 text-purple-200'
                        : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:bg-slate-800/80 hover:text-slate-300'
                    }`}
                  >
                    <span>{cfg.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-purple-400 flex-shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
