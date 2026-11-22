import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, Trash2, BookOpen, Sparkles } from 'lucide-react';

export default function PdfUploadZone({
  onFileUpload,
  onLoadSample,
  onOpenAiModal,
  currentFile,
  onClearFile,
  isProcessing,
  pageRangeStr,
  setPageRangeStr,
  totalPages
}) {
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragover' || e.type === 'dragenter') {
      setIsDragOver(true);
    } else if (e.type === 'dragleave') {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        onFileUpload(file);
      }
    }
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-purple-400" />
          <span>Upload A4 Document</span>
        </h3>
        {currentFile && (
          <button
            onClick={onClearFile}
            className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {!currentFile ? (
        <div
          onDragOver={handleDrag}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            isDragOver
              ? 'border-purple-500 bg-purple-950/20 scale-[1.01]'
              : 'border-slate-700/80 hover:border-purple-500/60 bg-slate-950/40 hover:bg-slate-950/70'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                onFileUpload(e.target.files[0]);
              }
            }}
          />

          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-purple-950/80 border border-purple-800/80 flex items-center justify-center text-purple-400 shadow-inner">
            <UploadCloud className="w-6 h-6 animate-pulse" />
          </div>

          <p className="text-sm font-semibold text-slate-200 mb-1">
            Click to upload or drag & drop A4 PDF
          </p>
          <p className="text-xs text-slate-400 mb-4">
            Lecture slides, exam papers, textbook chapters or notes
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLoadSample();
              }}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-purple-300 bg-purple-950/60 hover:bg-purple-900/60 border border-purple-800/60 transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>Sample Notes</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAiModal && onOpenAiModal();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-300 bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/60 transition shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
              <span>Generate with AI ✨</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/80 border border-purple-900/40">
            <div className="p-2 rounded-lg bg-purple-950 text-purple-400 border border-purple-800/50">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-200 truncate">{currentFile.name}</p>
              <p className="text-[11px] text-slate-400 flex items-center gap-2">
                <span>{(currentFile.size / 1024).toFixed(1)} KB</span>
                <span>•</span>
                <span className="text-purple-300 font-semibold">{totalPages} Original Pages</span>
              </p>
            </div>
          </div>

          {/* Page Range Filter */}
          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <label className="text-xs font-medium text-slate-300 block mb-1">
              Select Pages to Include:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={pageRangeStr}
                onChange={(e) => setPageRangeStr(e.target.value)}
                placeholder="e.g. 1-8 or 1,3,5"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setPageRangeStr(`1-${totalPages}`)}
                className="px-2.5 py-1.5 text-xs rounded-lg font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              >
                All
              </button>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Leave blank or click "All" to process all {totalPages} pages.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
