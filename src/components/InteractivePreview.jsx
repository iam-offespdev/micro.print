import React, { useEffect, useRef, useState } from 'react';
import { renderPageToCanvas, loadPdfDocument } from '../utils/pdfRenderer.js';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Printer,
  Download,
  FileImage,
  UploadCloud,
  Eye,
  ExternalLink
} from 'lucide-react';

export default function InteractivePreview({
  generatedPdfBytes,
  totalSheets,
  sheetsPerPage,
  gridSetup,
  filterMode,
  isProcessing,
  onPrint,
  onDownload,
  onOpenInTab,
  onFileUpload
}) {
  const canvasRef = useRef(null);
  const emptyInputRef = useRef(null);
  const [currentSheet, setCurrentSheet] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [isRendering, setIsRendering] = useState(false);

  // Load PDF when generatedPdfBytes change
  useEffect(() => {
    if (!generatedPdfBytes) {
      setPdfDoc(null);
      return;
    }

    let isMounted = true;
    setIsRendering(true);

    loadPdfDocument(generatedPdfBytes)
      .then((doc) => {
        if (isMounted) {
          setPdfDoc(doc);
          setCurrentSheet(1);
        }
      })
      .catch((err) => {
        console.error("Failed to load PDF in preview:", err);
      })
      .finally(() => {
        if (isMounted) setIsRendering(false);
      });

    return () => {
      isMounted = false;
    };
  }, [generatedPdfBytes]);

  // Render current sheet to canvas whenever sheet, scale, or filter changes
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let isMounted = true;
    setIsRendering(true);

    renderPageToCanvas({
      pdfDoc,
      pageNumber: currentSheet,
      canvas: canvasRef.current,
      scale: scale,
      filterMode: filterMode
    })
      .catch((err) => console.error("Render error:", err))
      .finally(() => {
        if (isMounted) setIsRendering(false);
      });

    return () => {
      isMounted = false;
    };
  }, [pdfDoc, currentSheet, scale, filterMode]);

  // Export current canvas as PNG
  const exportSheetAsPng = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `microprint-sheet-${currentSheet}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="studio-card rounded-2xl flex flex-col h-full overflow-hidden">
      
      {/* Top Preview Control Bar */}
      <div className="px-4 py-3 border-b border-white/[0.07] bg-[#080c17]/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/25">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <span>Interactive A4 Sheet Preview</span>
              {generatedPdfBytes && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                  Vector Ready
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-400">
              {gridSetup ? `${sheetsPerPage} Pages/Sheet • ${gridSetup.cols}×${gridSetup.rows} Grid • ${gridSetup.orientation.toUpperCase()}` : 'Real-time millimeter print layout'}
            </p>
          </div>
        </div>

        {/* Zoom & Canvas Actions */}
        {generatedPdfBytes && (
          <div className="flex items-center gap-1 bg-[#070b14] p-1 rounded-xl border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.5, s - 0.2))}
              title="Zoom Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] text-slate-300 font-mono px-1.5">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.5, s + 0.2))}
              title="Zoom In"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setScale(1.15)}
              title="Fit to Screen"
              className="px-2 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition text-[11px] font-semibold cursor-pointer"
            >
              Fit
            </button>
            <span className="w-px h-3.5 bg-slate-800 mx-0.5" />
            <button
              type="button"
              onClick={exportSheetAsPng}
              title="Export Sheet PNG"
              className="p-1.5 rounded-lg text-slate-400 hover:text-violet-300 hover:bg-slate-800 transition cursor-pointer"
            >
              <FileImage className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Visual Preview Area with Dot-Grid Mat */}
      <div className="flex-1 overflow-auto p-3 sm:p-4 flex items-center justify-center min-h-[540px] workbench-mat relative">
        {(isProcessing || isRendering) && (
          <div className="absolute inset-0 bg-[#050811]/75 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
            <div className="w-9 h-9 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-violet-300">
              Rendering Vector Micro-Print Layout...
            </p>
          </div>
        )}

        {!generatedPdfBytes ? (
          <div className="text-center max-w-md p-8 rounded-2xl bg-[#0a0f1f]/90 border border-white/[0.08] shadow-2xl space-y-4">
            <input
              ref={emptyInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0] && onFileUpload) {
                  onFileUpload(e.target.files[0]);
                }
              }}
            />
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-violet-600/25 to-indigo-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shadow-lg">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <h5 className="text-sm font-bold text-white">Ready for Your Document</h5>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Upload a PDF document or switch to <strong className="text-slate-200">Text / Paste</strong> on the left to automatically paginate text into crisp vector micro-sheets.
              </p>
            </div>
            {onFileUpload && (
              <button
                type="button"
                onClick={() => emptyInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-600/30 transition cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Select PDF File</span>
              </button>
            )}
          </div>
        ) : (
          <div className="relative group transition-all w-full flex justify-center">
            <div className="p-1 bg-slate-900/60 rounded-lg border border-white/[0.08] shadow-2xl max-w-full">
              <canvas
                ref={canvasRef}
                className={`rounded-sm bg-white shadow-xl block transition-opacity ${
                  scale <= 1.25 ? 'w-full h-auto' : 'max-w-none'
                }`}
                style={{
                  filter: filterMode === 'invert' ? 'invert(1) hue-rotate(180deg)' : undefined
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Pagination & Footer Bar */}
      {generatedPdfBytes && (
        <div className="px-4 py-3 border-t border-white/[0.07] bg-[#080c17]/85 flex flex-wrap items-center justify-between gap-3">
          {/* Pagination */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentSheet <= 1}
              onClick={() => setCurrentSheet((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-slate-200 font-mono">
              Sheet {currentSheet} of {totalSheets}
            </span>
            <button
              type="button"
              disabled={currentSheet >= totalSheets}
              onClick={() => setCurrentSheet((p) => Math.min(totalSheets, p + 1))}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Print, Open in Tab & Download */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenInTab}
              disabled={isProcessing}
              title="View full generated PDF in a new browser tab"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-white/[0.08] transition cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
              <span>Open in Tab</span>
            </button>
            <button
              type="button"
              onClick={onPrint}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-white/[0.08] transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-violet-400" />
              <span>Print Sheet</span>
            </button>
            <button
              type="button"
              onClick={onDownload}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-md shadow-violet-600/25 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
