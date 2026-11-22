import React from 'react';
import { Printer, Download, Sparkles, FileText, BookOpen, Layers, ExternalLink } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  onLoadSample,
  onOpenAiModal,
  onPrint,
  onDownload,
  onOpenInTab,
  isProcessing,
  hasDocument,
  totalSheets,
  sheetsPerPage
}) {
  return (
    <header className="border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-violet-400 p-0.5 shadow-lg shadow-purple-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-[#0b0f19] rounded-[10px] flex items-center justify-center">
              <Layers className="w-5 h-5 text-purple-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-purple-300 bg-clip-text text-transparent">
                MicroPrint<span className="text-purple-400">.Studio</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800/60">
                Created by Abhishek
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Convert A4 Pages to Micro-Print Cheat Sheets (2–8 Sheets/Page)
            </p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('pdf')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'pdf'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF Converter</span>
          </button>
          
          <button
            onClick={() => setActiveTab('syllabus')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'syllabus'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Syllabus Generator</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            onClick={onOpenAiModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-amber-200 bg-gradient-to-r from-purple-800/90 via-indigo-900/90 to-purple-900/90 hover:from-purple-700 hover:to-indigo-800 border border-purple-500/60 shadow-md shadow-purple-950/50 transition cursor-pointer"
            title="Auto-generate structured micro revision notes from any topic with AI"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin-slow" />
            <span className="font-extrabold tracking-tight">AI Notes</span>
          </button>

          <button
            onClick={onLoadSample}
            disabled={isProcessing}
            title="Load demo 8-page A4 study material"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 hover:border-slate-600 transition disabled:opacity-50"
          >
            <BookOpen className="w-3.5 h-3.5 text-purple-400" />
            <span>Sample Notes</span>
          </button>

          <button
            onClick={onOpenInTab}
            disabled={!hasDocument || isProcessing}
            title="View PDF directly in a new browser tab"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-purple-500/50 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Open in Tab</span>
          </button>

          <button
            onClick={onPrint}
            disabled={!hasDocument || isProcessing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-purple-500/50 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Printer className="w-3.5 h-3.5 text-purple-300" />
            <span className="hidden sm:inline">Print Direct</span>
          </button>

          <button
            onClick={onDownload}
            disabled={!hasDocument || isProcessing}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-600/30 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>

      </div>
    </header>
  );
}
