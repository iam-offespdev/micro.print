import React from 'react';
import { Printer, Download, Layers, ExternalLink, Moon, Sun, Lock } from 'lucide-react';

export default function Navbar({
  onPrint,
  onDownload,
  onOpenInTab,
  isProcessing,
  hasDocument,
  totalSrcPages = 0,
  totalSheets = 0,
  isDark,
  onToggleTheme,
  isProtected = false
}) {
  const paperSavedPct =
    totalSrcPages > 0 && totalSheets > 0
      ? Math.max(0, Math.round((1 - totalSheets / totalSrcPages) * 100))
      : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-white/10 bg-[#fafafa]/85 dark:bg-[#09090b]/85 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        
        {/* Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="font-semibold text-sm sm:text-lg tracking-tight text-zinc-900 dark:text-zinc-50 shrink-0">
              MicroPrint
            </span>
            <span className="text-[9px] sm:text-[9.5px] font-mono font-semibold uppercase tracking-wide px-1.5 sm:px-2 py-0.5 rounded-full bg-[#fef3c6] text-[#b75000] shrink-0 whitespace-nowrap">
              <span className="sm:hidden">Abhishek</span>
              <span className="hidden sm:inline">Created by Abhishek.</span>
            </span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {hasDocument && totalSrcPages > 0 && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs">
              <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
                {totalSrcPages}p → {totalSheets} sheet{totalSheets > 1 ? 's' : ''}
              </span>
              {paperSavedPct > 0 && (
                <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#fef3c6] text-[#b75000]">
                  -{paperSavedPct}% PAPER
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onOpenInTab}
            disabled={!hasDocument || isProcessing}
            title="Open PDF in new browser tab"
            className="hidden sm:flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={!hasDocument || isProcessing}
            className="hidden sm:flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={onDownload}
            disabled={!hasDocument || isProcessing}
            className="flex items-center gap-1.5 px-3 sm:px-4 h-8 rounded-full text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export<span className="hidden sm:inline"> PDF</span></span>
            {isProtected && <Lock className="w-3 h-3 text-amber-400 dark:text-amber-600" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Paper Theme' : 'Switch to Dark Theme'}
            className="h-8 px-2.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition cursor-pointer flex items-center justify-center"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </header>
  );
}
