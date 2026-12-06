import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  Trash2,
  Type,
  FileUp,
  ArrowRight
} from 'lucide-react';

export default function PdfUploadZone({
  onFileUpload,
  onTextConvert,
  currentFile,
  onClearFile,
  isProcessing,
  pageRangeStr,
  setPageRangeStr,
  totalPages
}) {
  const fileInputRef = useRef(null);
  const textFileInputRef = useRef(null);

  const [inputMode, setInputMode] = useState('pdf'); // 'pdf' | 'text'
  const [isDragOver, setIsDragOver] = useState(false);

  // Text Mode States
  const [rawText, setRawText] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [textFontSize, setTextFontSize] = useState(10);
  const [textCols, setTextCols] = useState(1);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragover' || e.type === 'dragenter') {
      setIsDragOver(true);
    } else if (e.type === 'dragleave') {
      setIsDragOver(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        setInputMode('pdf');
        onFileUpload(file);
      } else if (
        file.type.startsWith('text/') ||
        file.name.toLowerCase().endsWith('.txt') ||
        file.name.toLowerCase().endsWith('.md')
      ) {
        const content = await file.text();
        setInputMode('text');
        setRawText(content);
        if (!textTitle) setTextTitle(file.name.replace(/\.(txt|md)$/i, ''));
      }
    }
  };

  const handleTextFileUpload = async (file) => {
    const content = await file.text();
    setRawText(content);
    if (!textTitle) setTextTitle(file.name.replace(/\.(txt|md)$/i, ''));
  };

  const handleTriggerTextConvert = () => {
    if (!rawText.trim()) return;
    onTextConvert({
      text: rawText,
      title: textTitle.trim(),
      fontSizePt: textFontSize,
      columns: textCols
    });
  };

  return (
    <div className="studio-card rounded-2xl p-4 sm:p-5 space-y-3.5">
      {/* Header + Segmented Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-extrabold flex items-center justify-center">
            1
          </span>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight">Source Document</h3>
            <p className="text-[11px] text-slate-400">Upload PDF or paste/upload plain text</p>
          </div>
        </div>

        {/* Mode Pill Switch */}
        <div className="flex bg-[#070b14] p-0.5 rounded-xl border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setInputMode('pdf')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              inputMode === 'pdf'
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF File</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode('text')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              inputMode === 'text'
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Text / Paste</span>
          </button>
        </div>
      </div>

      {/* Mode 1: PDF Upload */}
      {inputMode === 'pdf' ? (
        !currentFile ? (
          <div
            onDragOver={handleDrag}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`group relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              isDragOver
                ? 'border-violet-400 bg-violet-950/25 scale-[1.01]'
                : 'border-slate-700/80 hover:border-violet-500/60 bg-[#070b14]/60 hover:bg-[#070b14]/90'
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

            <div className="w-11 h-11 mx-auto mb-3 rounded-xl bg-violet-500/10 border border-violet-500/25 flex items-center justify-center text-violet-400 group-hover:scale-105 transition">
              <UploadCloud className="w-5 h-5" />
            </div>

            <p className="text-xs font-bold text-slate-100 mb-1">
              Click to browse or drag &amp; drop your PDF
            </p>
            <p className="text-[11px] text-slate-400">
              100% Vector processing • Runs offline in your browser
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#070b14]/80 border border-emerald-500/25">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-100 truncate">{currentFile.name}</p>
                <p className="text-[11px] text-slate-400 flex items-center gap-2">
                  <span>{(currentFile.size / 1024).toFixed(1)} KB</span>
                  <span>•</span>
                  <span className="text-violet-300 font-semibold">{totalPages} Vector Pages</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClearFile}
                title="Remove document"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Page Range Filter */}
            <div className="bg-[#070b14]/60 p-3 rounded-xl border border-white/[0.06]">
              <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">
                Include Pages:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={pageRangeStr}
                  onChange={(e) => setPageRangeStr(e.target.value)}
                  placeholder="e.g. 1-8 or 1,3,5"
                  className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setPageRangeStr(`1-${totalPages}`)}
                  className="px-2.5 py-1.5 text-xs rounded-lg font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
                >
                  All
                </button>
              </div>
            </div>
          </div>
        )
      ) : (
        /* Mode 2: Upload .txt/.md OR Paste Raw Text */
        <div
          onDragOver={handleDrag}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className="space-y-3"
        >
          <input
            ref={textFileInputRef}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleTextFileUpload(e.target.files[0]);
              }
            }}
          />

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={textTitle}
              onChange={(e) => setTextTitle(e.target.value)}
              placeholder="Document Title (Optional)"
              className="flex-1 bg-[#070b14]/80 border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
            <button
              type="button"
              onClick={() => textFileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-white/[0.08] transition cursor-pointer shrink-0"
              title="Upload .txt or .md file"
            >
              <FileUp className="w-3.5 h-3.5 text-violet-400" />
              <span>Upload .txt</span>
            </button>
          </div>

          <div className="relative">
            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your text or notes here (or drag & drop a .txt file)...&#10;Use # Heading for bold headings, or ---page--- to force a page break.&#10;Automatically paginates page-by-page into pure vector A4 sheets!"
              className={`w-full bg-[#070b14]/85 border rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500 font-mono leading-relaxed resize-y ${
                isDragOver ? 'border-violet-400 ring-2 ring-violet-500/20' : 'border-white/[0.08]'
              }`}
            />
            <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 px-0.5 font-mono">
              <span>{rawText.length} chars • {rawText ? rawText.split('\n').length : 0} lines</span>
              <span>Tip: "---page---" forces new page</span>
            </div>
          </div>

          {/* Source Page Text Density Controls */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Base Page Font Size
              </label>
              <div className="flex bg-[#070b14] p-0.5 rounded-lg border border-white/[0.06]">
                {[8, 10, 12].map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setTextFontSize(pt)}
                    className={`flex-1 py-1 text-[11px] rounded-md font-bold transition cursor-pointer ${
                      textFontSize === pt
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {pt}pt
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Columns Per Page
              </label>
              <div className="flex bg-[#070b14] p-0.5 rounded-lg border border-white/[0.06]">
                {[1, 2].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTextCols(c)}
                    className={`flex-1 py-1 text-[11px] rounded-md font-bold transition cursor-pointer ${
                      textCols === c
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {c} {c === 1 ? 'Col' : 'Cols'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTriggerTextConvert}
            disabled={isProcessing || !rawText.trim()}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-600/25 transition flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Convert Text to Vector PDF &amp; Micro-Print</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {currentFile && (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#070b14]/60 border border-white/[0.06] text-[11px]">
              <span className="text-slate-300 truncate font-medium">
                Active: <strong className="text-violet-300">{currentFile.name}</strong> ({totalPages} pages)
              </span>
              <button
                type="button"
                onClick={onClearFile}
                className="text-rose-400 hover:text-rose-300 font-semibold ml-2 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
