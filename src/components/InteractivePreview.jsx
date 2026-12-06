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
  ExternalLink,
  X,
  Move,
  Lock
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
  onFileUpload,
  floatingImages = [],
  setFloatingImages,
  selectedImageId,
  setSelectedImageId,
  isProtected = false
}) {
  const canvasRef = useRef(null);
  const sheetBoxRef = useRef(null);
  const emptyInputRef = useRef(null);

  const [currentSheet, setCurrentSheet] = useState(1);
  const [scale, setScale] = useState(1.15);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [isRendering, setIsRendering] = useState(false);

  // Drag / Resize state for floating images
  const dragStateRef = useRef(null);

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
          setCurrentSheet((prev) => Math.min(prev, doc.numPages || 1) || 1);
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
      pageNumber: Math.min(currentSheet, pdfDoc.numPages || 1),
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

  // Global pointer handlers for smooth dragging and resizing on desktop & mobile touch
  useEffect(() => {
    const handlePointerMove = (e) => {
      const st = dragStateRef.current;
      if (!st || !sheetBoxRef.current) return;

      const rect = sheetBoxRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dxPct = ((e.clientX - st.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - st.startY) / rect.height) * 100;
      const sheetAspectRatio = rect.width / rect.height;
      const imgAspectRatio = st.aspectRatio || 1;
      const imgHeightPct = (st.origWidthPct / imgAspectRatio) * sheetAspectRatio;

      if (st.mode === 'move') {
        const nextX = Math.max(0, Math.min(100 - st.origWidthPct, st.origXPct + dxPct));
        const maxY = Math.max(0, 100 - Math.min(96, imgHeightPct));
        const nextY = Math.max(0, Math.min(maxY, st.origYPct + dyPct));
        setFloatingImages((prev) =>
          prev.map((im) => (im.id === st.id ? { ...im, xPct: nextX, yPct: nextY } : im))
        );
      } else if (st.mode === 'resize') {
        const maxWByBottom = ((100 - st.origYPct) * imgAspectRatio) / sheetAspectRatio;
        const maxW = Math.max(6, Math.min(100 - st.origXPct, maxWByBottom));
        const nextW = Math.max(6, Math.min(maxW, st.origWidthPct + dxPct));
        setFloatingImages((prev) =>
          prev.map((im) => (im.id === st.id ? { ...im, widthPct: nextW } : im))
        );
      }
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [setFloatingImages]);

  const startDrag = (e, img, mode) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedImageId(img.id);
    dragStateRef.current = {
      id: img.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origXPct: img.xPct,
      origYPct: img.yPct,
      origWidthPct: img.widthPct,
      aspectRatio: img.aspectRatio || 1
    };
  };

  // Export current canvas (with floating images composited) as PNG
  const exportSheetAsPng = async () => {
    if (!canvasRef.current) return;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = canvasRef.current.width;
    outCanvas.height = canvasRef.current.height;
    const ctx = outCanvas.getContext('2d');
    ctx.drawImage(canvasRef.current, 0, 0);

    for (const img of visibleImages) {
      const el = await new Promise((res) => {
        const im = new Image();
        im.onload = () => res(im);
        im.src = img.dataUrl;
      });
      const w = (img.widthPct / 100) * outCanvas.width;
      const h = w / (img.aspectRatio || 1);
      const x = (img.xPct / 100) * outCanvas.width;
      const y = (img.yPct / 100) * outCanvas.height;
      const rotRad = ((img.rotation || 0) * Math.PI) / 180;
      ctx.save();
      ctx.globalAlpha = img.opacity ?? 1;
      ctx.translate(x + w / 2, y + h / 2);
      if (rotRad !== 0) ctx.rotate(rotRad);
      ctx.drawImage(el, -w / 2, -h / 2, w, h);
      if (img.showBorder) {
        ctx.strokeStyle = '#262633';
        ctx.lineWidth = Math.max(1.5, outCanvas.width / 600);
        ctx.strokeRect(-w / 2, -h / 2, w, h);
      }
      ctx.restore();
    }

    const link = document.createElement('a');
    link.download = `microprint-sheet-${currentSheet}.png`;
    link.href = outCanvas.toDataURL('image/png');
    link.click();
  };

  const visibleImages = floatingImages.filter(
    (img) => img.sheetTarget === 'all' || Number(img.sheetTarget) === currentSheet
  );

  return (
    <div className="paper-card rounded-2xl flex flex-col h-full overflow-hidden">
      
      {/* Top Preview Control Bar */}
      <div className="px-3.5 sm:px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              Preview
            </span>
            {generatedPdfBytes && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#fef3c6] text-[#b75000] font-mono uppercase">
                Vector Ready
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-0.5">
            {gridSetup
              ? `${sheetsPerPage} Pages/Sheet · ${gridSetup.cols}×${gridSetup.rows} · ${gridSetup.orientation.toUpperCase()}`
              : 'Real-time A4 sheet preview'}
          </p>
        </div>

        {/* Zoom & Canvas Actions */}
        {generatedPdfBytes && (
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-full border border-zinc-200 dark:border-zinc-700">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.2).toFixed(2))))}
              title="Zoom Out"
              className="p-1.5 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 transition cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] text-zinc-800 dark:text-zinc-200 font-mono px-1.5">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.5, Number((s + 0.2).toFixed(2))))}
              title="Zoom In"
              className="p-1.5 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 transition cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setScale(1.15)}
              title="Fit to Screen"
              className="px-2 py-1 rounded-full text-zinc-700 dark:text-zinc-200 hover:bg-white dark:hover:bg-zinc-700 transition text-[11px] font-medium cursor-pointer"
            >
              Fit
            </button>
            <span className="w-px h-3.5 bg-zinc-300 dark:bg-zinc-600 mx-0.5" />
            <button
              type="button"
              onClick={exportSheetAsPng}
              title="Export Sheet PNG"
              className="p-1.5 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 transition cursor-pointer"
            >
              <FileImage className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Visual Preview Area with Dot-Grid Mat */}
      <div
        onClick={() => setSelectedImageId && setSelectedImageId(null)}
        className="flex-1 overflow-auto p-2.5 sm:p-4 flex items-center justify-center min-h-[380px] sm:min-h-[540px] workbench-mat relative"
      >
        {(isProcessing || isRendering) && (
          <div className="absolute inset-0 bg-white/75 dark:bg-zinc-950/75 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center gap-2.5">
            <div className="w-8 h-8 border-2 border-zinc-900 dark:border-zinc-100 border-t-transparent rounded-full animate-spin" />
            <p className="font-mono text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Laying out sheet...
            </p>
          </div>
        )}

        {!generatedPdfBytes ? (
          <div className="text-center max-w-sm p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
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
            <div className="w-14 h-14 mx-auto rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-800 dark:text-zinc-200">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h5 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 tracking-tight">
                Ready for your document
              </h5>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Upload a PDF, switch to <strong>Text / Paste</strong> to paginate notes, or add floating images in step 03.
              </p>
            </div>
            {onFileUpload && (
              <button
                type="button"
                onClick={() => emptyInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 hover:opacity-90 transition cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Select PDF File</span>
              </button>
            )}
          </div>
        ) : (
          <div className="relative transition-all w-full flex justify-center">
            {/* Exact Sheet Container wrapping canvas + floating images overlay */}
            <div
              ref={sheetBoxRef}
              className="relative inline-block bg-white rounded-sm shadow-[0_12px_34px_rgba(0,0,0,0.08)] border border-zinc-200 dark:border-zinc-700 max-w-full overflow-hidden"
            >
              <canvas
                ref={canvasRef}
                className={`block transition-opacity ${
                  scale <= 1.25 ? 'w-full h-auto' : 'max-w-none'
                }`}
                style={{
                  filter: filterMode === 'invert' ? 'invert(1) hue-rotate(180deg)' : undefined
                }}
              />

              {/* Floating Resizable Images Overlay */}
              {visibleImages.map((img) => {
                const isSelected = selectedImageId === img.id;
                return (
                  <div
                    key={img.id}
                    onPointerDown={(e) => startDrag(e, img, 'move')}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImageId(img.id);
                    }}
                    style={{
                      left: `${img.xPct}%`,
                      top: `${img.yPct}%`,
                      width: `${img.widthPct}%`,
                      opacity: img.opacity ?? 1,
                      transform: img.rotation ? `rotate(${img.rotation}deg)` : undefined
                    }}
                    className={`absolute touch-none select-none cursor-move group ${
                      isSelected
                        ? 'ring-2 ring-zinc-900 shadow-lg z-10'
                        : 'hover:ring-1 hover:ring-amber-500 z-10'
                    }`}
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      draggable={false}
                      className={`w-full h-auto block pointer-events-none ${
                        img.showBorder ? 'border border-zinc-800' : ''
                      }`}
                    />

                    {/* Selection Toolbar & Resize Corner Handle */}
                    {isSelected && (
                      <>
                        <div className="absolute -top-6 left-0 flex items-center gap-1 bg-zinc-900 text-white text-[10px] font-mono px-1.5 py-0.5 rounded shadow">
                          <Move className="w-2.5 h-2.5" />
                          <span>{Math.round(img.widthPct)}%</span>
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              setFloatingImages((prev) => prev.filter((item) => item.id !== img.id));
                              setSelectedImageId(null);
                            }}
                            className="ml-1 text-zinc-300 hover:text-red-400 cursor-pointer"
                            title="Remove image"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>

                        {/* Bottom-Right Resize Handle (Large enough for mobile touch) */}
                        <div
                          onPointerDown={(e) => startDrag(e, img, 'resize')}
                          title="Drag to resize"
                          className="absolute -bottom-2 -right-2 w-5 h-5 rounded-full bg-amber-300 border-2 border-zinc-900 cursor-nwse-resize touch-none shadow flex items-center justify-center"
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-zinc-900" />
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pagination & Action Footer Bar */}
      {generatedPdfBytes && (
        <div className="px-3.5 sm:px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-wrap items-center justify-between gap-2.5">
          {/* Pagination */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentSheet <= 1}
              onClick={() => setCurrentSheet((p) => Math.max(1, p - 1))}
              className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200 font-mono px-1">
              Sheet {currentSheet} / {totalSheets}
            </span>
            <button
              type="button"
              disabled={currentSheet >= totalSheets}
              onClick={() => setCurrentSheet((p) => Math.min(totalSheets, p + 1))}
              className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Print, Open in Tab & Download */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onOpenInTab}
              disabled={isProcessing}
              title="Open PDF in new browser tab"
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open</span>
            </button>
            <button
              type="button"
              onClick={onPrint}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onDownload}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 hover:opacity-90 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isProtected ? 'Download Protected PDF' : 'Download PDF'}</span>
              {isProtected && <Lock className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
