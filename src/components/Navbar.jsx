import React from 'react';
import { Printer, Download, Layers, ExternalLink, Sparkles } from 'lucide-react';

export default function Navbar({
  onPrint,
  onDownload,
  onOpenInTab,
  isProcessing,
  hasDocument,
  totalSrcPages = 0,
  totalSheets = 0
}) {
  const paperSavedPct =
    totalSrcPages > 0 && totalSheets > 0
      ? Math.max(0, Math.round((1 - totalSheets / totalSrcPages) * 100))
      : 0;

  return (
    <header className="border-b border-white/[0.07] bg-[#080c17]/85 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-3">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-500 to-fuchsia-500 p-[1.5px] shadow-lg shadow-violet-600/25 flex items-center justify-center">
            <div className="w-full h-full bg-[#070b15] rounded-[10px] flex items-center justify-center">
              <Layers className="w-5 h-5 text-violet-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-violet-300 bg-clip-text text-transparent">
                MicroPrint<span className="text-violet-400">.Studio</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-full bg-violet-950/90 text-violet-200 border border-violet-700/50">
                Created by Abhishek.
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Pure Vector A4 Micro-Printer • Custom Horizontal × Vertical Grids
            </p>
          </div>
        </div>

        {/* Live Output Metrics + Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {hasDocument && totalSrcPages > 0 && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0b1121] border border-white/[0.08] text-xs mr-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-300 font-medium">
                {totalSrcPages} pages → <strong className="text-white">{totalSheets}</strong> sheet{totalSheets > 1 ? 's' : ''}
              </span>
              {paperSavedPct > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-bold text-[10px] border border-emerald-500/25">
                  {paperSavedPct}% Saved
                </span>
              )}
            </div>
          )}

          <button
            onClick={onOpenInTab}
            disabled={!hasDocument || isProcessing}
            title="View PDF directly in a new browser tab"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700/90 border border-white/[0.08] hover:border-violet-500/40 transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Open in Tab</span>
          </button>

          <button
            onClick={onPrint}
            disabled={!hasDocument || isProcessing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700/90 border border-white/[0.08] hover:border-violet-500/40 transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-violet-300" />
            <span className="hidden sm:inline">Print Direct</span>
          </button>

          <button
            onClick={onDownload}
            disabled={!hasDocument || isProcessing}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-600/30 transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>

      </div>
    </header>
  );
}
