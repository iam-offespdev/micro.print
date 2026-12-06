import React, { useEffect, useRef, useState } from 'react';
import { renderPageToCanvas, loadPdfDocument } from '../utils/pdfRenderer.js';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Printer,
  Download,
  FileImage,
  Sparkles,
  Scissors,
  CheckCircle,
  Eye,
  ExternalLink
} from 'lucide-react';

export default function InteractivePreview({
  generatedPdfBytes,
  blobUrl,
  totalSheets,
  sheetsPerPage,
  gridSetup,
  filterMode,
  isProcessing,
  onPrint,
  onDownload,
  onOpenInTab,
  onLoadSample
}) {
  const canvasRef = useRef(null);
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

  const isLandscape = gridSetup?.orientation === 'landscape';

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl flex flex-col h-full shadow-2xl backdrop-blur-sm overflow-hidden">
      
      {/* Top Preview Control Bar */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-purple-500/10 text-purple-400">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <span>Interactive A4 Sheet Preview</span>
              {generatedPdfBytes && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                  Ready to Print
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-400">
              {gridSetup ? `${sheetsPerPage} Sheets/Page • ${gridSetup.cols}×${gridSetup.rows} Grid • ${gridSetup.orientation.toUpperCase()}` : 'Real-time 1:1 millimetre print scale'}
            </p>
          </div>
        </div>

        {/* Zoom & Canvas Actions */}
        {generatedPdfBytes && (
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.5, s - 0.2))}
              title="Zoom Out"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] text-slate-300 font-mono px-1">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.5, s + 0.2))}
              title="Zoom In"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setScale(1.1)}
              title="Fit to Screen"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition text-[11px]"
            >
              Fit
            </button>
            <span className="w-px h-3.5 bg-slate-800 mx-0.5" />
            <button
              type="button"
              onClick={exportSheetAsPng}
              title="Export Sheet PNG"
              className="p-1 rounded text-slate-400 hover:text-purple-300 hover:bg-slate-800 transition"
            >
              <FileImage className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Visual Preview Area */}
      <div className="flex-1 overflow-auto p-2 sm:p-3 flex items-center justify-center min-h-[480px] bg-[#070b14] relative">
        {isProcessing && (
          <div className="absolute inset-0 bg-[#070b14]/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-purple-300">
              Generating Micro-Print Sheet Layout...
            </p>
          </div>
        )}

        {!generatedPdfBytes ? (
          <div className="text-center max-w-sm p-6 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-purple-900/40 to-indigo-900/30 border border-purple-700/40 flex items-center justify-center text-purple-400 shadow-xl">
              <Scissors className="w-8 h-8 opacity-80" />
            </div>
            <div>
              <h5 className="text-sm font-bold text-slate-200">No Document Loaded</h5>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Upload your A4 PDF slides, paste syllabus notes, or test immediately with our demo 8-page exam cheat sheet.
              </p>
            </div>
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-600/30 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Load 10-Page Demo Study Material</span>
            </button>
          </div>
        ) : (
          <div className="relative group transition-all w-full flex justify-center">
            {/* Realistic A4 Paper Shadow & Sheet Frame */}
            <div className="p-1 bg-slate-800/40 rounded-lg border border-slate-700/60 shadow-2xl max-w-full">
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
        <div className="px-4 py-3 border-t border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-3">
          {/* Pagination */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentSheet <= 1}
              onClick={() => setCurrentSheet((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition"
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
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition"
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
              <span>Open in Tab</span>
            </button>
            <button
              type="button"
              onClick={onPrint}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              <Printer className="w-3.5 h-3.5 text-purple-400" />
              <span>Print Sheet</span>
            </button>
            <button
              type="button"
              onClick={onDownload}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/30 transition"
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
