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
    <div className="space-y-3">
      {/* Cheatmaker-style Segmented Mode Switcher */}
      <div className="grid grid-cols-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/70 p-1 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setInputMode('pdf')}
          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
            inputMode === 'pdf'
              ? 'bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
              inputMode === 'pdf'
                ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            <FileText className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              PDF Upload
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate hidden sm:block">
              Convert existing A4 PDFs
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setInputMode('text')}
          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
            inputMode === 'text'
              ? 'bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
              inputMode === 'text'
                ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            <Type className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                Text / Paste
              </span>
              <span className="text-[9px] font-mono font-semibold px-1.5 py-0.2 rounded bg-[#fef3c6] text-[#b75000] uppercase">
                NEW
              </span>
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate hidden sm:block">
              Auto-paginate text to PDF
            </div>
          </div>
        </button>
      </div>

      {/* Main Two-Zone Input Card */}
      <div className="paper-card rounded-2xl overflow-hidden">
        {inputMode === 'pdf' ? (
          !currentFile ? (
            <div
              onDragOver={handleDrag}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 sm:p-7 text-center cursor-pointer transition-all ${
                isDragOver ? 'bg-amber-50/70 dark:bg-zinc-800/70' : 'hover:bg-zinc-50/70 dark:hover:bg-zinc-900/60'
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

              <div className="w-11 h-11 mx-auto mb-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-800 dark:text-zinc-200">
                <UploadCloud className="w-5 h-5" />
              </div>

              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Click to upload or drag &amp; drop PDF
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Pure vector scaling • Processed offline in your browser
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <div className="p-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {currentFile.name}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {(currentFile.size / 1024).toFixed(1)} KB · {totalPages} Vector Pages
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClearFile}
                  title="Remove PDF"
                  className="p-2 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Page Range Filter */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Pages:
                </label>
                <input
                  type="text"
                  value={pageRangeStr}
                  onChange={(e) => setPageRangeStr(e.target.value)}
                  placeholder="e.g. 1-8 or 1,3,5"
                  className="flex-1 min-w-[120px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setPageRangeStr(`1-${totalPages}`)}
                  className="px-3 py-1.5 text-xs rounded-full font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition cursor-pointer"
                >
                  All
                </button>
              </div>
            </div>
          )
        ) : (
          /* Two-Zone Text / Paste Input Card matching Cheatmaker */
          <div
            onDragOver={handleDrag}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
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

            <div className="px-4 pt-3.5 pb-2 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800/80">
              <input
                type="text"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
                placeholder="Document title (optional)"
                className="flex-1 bg-transparent text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => textFileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition cursor-pointer shrink-0"
              >
                <FileUp className="w-3 h-3" />
                <span>Upload .txt</span>
              </button>
            </div>

            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your notes, syllabus, or plain text here (or drop a .txt file)...&#10;Use # for bold headings, or ---page--- to break to a new page."
              className={`w-full px-4 py-3.5 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none leading-relaxed resize-y ${
                isDragOver ? 'bg-amber-50/50 dark:bg-zinc-800/60' : ''
              }`}
            />

            {/* Compact Text Formatting Bar */}
            <div className="px-4 py-2 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-zinc-500">Font:</span>
                <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg">
                  {[8, 10, 12].map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setTextFontSize(pt)}
                      className={`px-2 py-0.5 rounded-md font-mono font-semibold transition cursor-pointer ${
                        textFontSize === pt
                          ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                          : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      {pt}pt
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-zinc-500">Cols:</span>
                <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg">
                  {[1, 2].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTextCols(c)}
                      className={`px-2 py-0.5 rounded-md font-mono font-semibold transition cursor-pointer ${
                        textCols === c
                          ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                          : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Cheatmaker Two-Zone Bottom Bar */}
            <div className="px-4 py-3 bg-zinc-100/50 dark:bg-zinc-800/40 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                {rawText ? `${rawText.length} chars · ${rawText.split('\n').length} lines` : 'Auto-paginates page by page'}
              </span>
              <button
                type="button"
                onClick={handleTriggerTextConvert}
                disabled={isProcessing || !rawText.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 hover:opacity-90 transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Generate Vector PDF</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
