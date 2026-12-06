import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SlidersHorizontal, Eye } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt-lite';

import Navbar from './components/Navbar.jsx';
import SheetsPerPageSelector from './components/SheetsPerPageSelector.jsx';
import PrintSettingsPanel from './components/PrintSettingsPanel.jsx';
import PdfUploadZone from './components/PdfUploadZone.jsx';
import FloatingImagesPanel from './components/FloatingImagesPanel.jsx';
import InteractivePreview from './components/InteractivePreview.jsx';

import { generateNUpPdf } from './utils/pdfProcessor.js';
import { generateVectorPdfFromText } from './utils/textToPdf.js';
import { detectPdfCropBoxes } from './utils/pdfAutoCrop.js';

export default function App() {
  // Light Paper editorial theme by default (Cheatmaker style), with Dark toggle
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('microprint_theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('microprint_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('microprint_theme', 'light');
    }
  }, [isDark]);

  // Mobile pane toggle ('setup' | 'preview')
  const [mobileView, setMobileView] = useState('setup');
  const [isProcessing, setIsProcessing] = useState(false);

  // Source PDF document state
  const [sourcePdfBytes, setSourcePdfBytes] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [pageRangeStr, setPageRangeStr] = useState('');

  // Explicit Horizontal (gridCols) × Vertical (gridRows) layout
  const [gridCols, setGridCols] = useState(2);
  const [gridRows, setGridRows] = useState(2);
  const [orientation, setOrientation] = useState('auto');
  const [sourceAspectRatio, setSourceAspectRatio] = useState(595.28 / 841.89);

  const sheetsPerPage = gridCols * gridRows;

  // Finishing & Print settings
  const [marginMm, setMarginMm] = useState(2);
  const [gapMm, setGapMm] = useState(1);
  const [cutLinesStyle, setCutLinesStyle] = useState('dashed');
  const [isDuplexMirror, setIsDuplexMirror] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [autoCropMargins, setAutoCropMargins] = useState(false);
  const [showPageNumbers, setShowPageNumbers] = useState(true);
  const [pageOrder, setPageOrder] = useState('horizontal');
  const [filterMode, setFilterMode] = useState('normal');

  // PDF Password Protection state
  const [protectEnabled, setProtectEnabled] = useState(false);
  const [pdfPassword, setPdfPassword] = useState('');
  const [allowPrintingWhenProtected, setAllowPrintingWhenProtected] = useState(true);

  // Saved Layout Profiles (localStorage)
  const [savedPresets, setSavedPresets] = useState(() => {
    try {
      const raw = localStorage.getItem('microprint_saved_presets');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Resizable Floating Images state
  const [floatingImages, setFloatingImages] = useState([]);
  const [selectedImageId, setSelectedImageId] = useState(null);

  // Preview PDF (no floating images baked in) + Final Export PDF + Protected Export PDF
  const [previewResult, setPreviewResult] = useState(null);
  const [exportResult, setExportResult] = useState(null);
  const [protectedExportResult, setProtectedExportResult] = useState(null);

  const printIframeRef = useRef(null);
  const cropCacheRef = useRef({ bytes: null, boxes: null });

  const parsePageRange = (str, max) => {
    if (!str || !str.trim()) return null;
    const pages = new Set();
    const parts = str.split(',');
    for (let part of parts) {
      part = part.trim();
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        if (!isNaN(start) && !isNaN(end)) {
          for (let p = Math.max(1, start); p <= Math.min(max, end); p++) {
            pages.add(p);
          }
        }
      } else {
        const p = Number(part);
        if (!isNaN(p) && p >= 1 && p <= max) {
          pages.add(p);
        }
      }
    }
    return pages.size > 0 ? Array.from(pages).sort((a, b) => a - b) : null;
  };

  // Generate base vector PDF for live preview
  const runPreviewConversion = useCallback(async (customSourceBytes = null, customFloating = null) => {
    const bytesToUse = customSourceBytes || sourcePdfBytes;
    const imgs = customFloating ?? floatingImages;
    if (!bytesToUse && imgs.length === 0) {
      setPreviewResult(null);
      setExportResult(null);
      return;
    }

    try {
      setIsProcessing(true);
      const selectedPages = bytesToUse ? parsePageRange(pageRangeStr, totalPages) : null;

      let cropBoxes = null;
      if (autoCropMargins && bytesToUse) {
        if (cropCacheRef.current.bytes === bytesToUse && cropCacheRef.current.boxes) {
          cropBoxes = cropCacheRef.current.boxes;
        } else {
          cropBoxes = await detectPdfCropBoxes(bytesToUse);
          cropCacheRef.current = { bytes: bytesToUse, boxes: cropBoxes };
        }
      }

      const baseRes = await generateNUpPdf({
        sourcePdfBytes: bytesToUse,
        cols: gridCols,
        rows: gridRows,
        sheetsPerPage,
        orientation,
        marginMm,
        gapMm,
        cutLinesStyle,
        isDuplexMirror,
        autoRotate,
        showPageNumbers,
        pageOrder,
        selectedPages,
        floatingImages: [], // rendered live in interactive HTML overlay
        cropBoxes
      });

      setPreviewResult(baseRes);

      if (imgs.length === 0) {
        setExportResult(baseRes);
      }
    } catch (err) {
      console.error("Conversion error:", err);
      alert(`Error processing PDF: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  }, [
    sourcePdfBytes,
    floatingImages.length,
    gridCols,
    gridRows,
    sheetsPerPage,
    orientation,
    marginMm,
    gapMm,
    cutLinesStyle,
    isDuplexMirror,
    autoRotate,
    autoCropMargins,
    showPageNumbers,
    pageOrder,
    pageRangeStr,
    totalPages
  ]);

  // Keep exportResult synced with floatingImages positions & sizes
  useEffect(() => {
    if (!sourcePdfBytes && floatingImages.length === 0) {
      setExportResult(null);
      return;
    }
    if (floatingImages.length === 0) {
      if (previewResult) setExportResult(previewResult);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const selectedPages = sourcePdfBytes ? parsePageRange(pageRangeStr, totalPages) : null;
        let cropBoxes = null;
        if (autoCropMargins && sourcePdfBytes) {
          if (cropCacheRef.current.bytes === sourcePdfBytes && cropCacheRef.current.boxes) {
            cropBoxes = cropCacheRef.current.boxes;
          } else {
            cropBoxes = await detectPdfCropBoxes(sourcePdfBytes);
            cropCacheRef.current = { bytes: sourcePdfBytes, boxes: cropBoxes };
          }
        }
        const baked = await generateNUpPdf({
          sourcePdfBytes,
          cols: gridCols,
          rows: gridRows,
          sheetsPerPage,
          orientation,
          marginMm,
          gapMm,
          cutLinesStyle,
          isDuplexMirror,
          autoRotate,
          showPageNumbers,
          pageOrder,
          selectedPages,
          floatingImages,
          cropBoxes
        });
        if (!cancelled) setExportResult(baked);
      } catch (e) {
        console.error('Export image baking error:', e);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    floatingImages,
    previewResult,
    sourcePdfBytes,
    gridCols,
    gridRows,
    sheetsPerPage,
    orientation,
    marginMm,
    gapMm,
    cutLinesStyle,
    isDuplexMirror,
    autoRotate,
    autoCropMargins,
    showPageNumbers,
    pageOrder,
    pageRangeStr,
    totalPages
  ]);

  // Keep encrypted download result ready whenever Password Protection is enabled
  const trimmedPassword = pdfPassword.trim();
  const isProtected = protectEnabled && trimmedPassword.length > 0;

  useEffect(() => {
    const base = exportResult || previewResult;
    if (!isProtected || !base?.pdfBytes) {
      setProtectedExportResult(null);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const ownerPw = `${trimmedPassword}_owner`;
        const encBytes = await encryptPDF(base.pdfBytes, trimmedPassword, {
          ownerPassword: ownerPw,
          allowPrinting: allowPrintingWhenProtected
        });
        if (cancelled) return;
        const blob = new Blob([encBytes], { type: 'application/pdf' });
        const blobUrl = URL.createObjectURL(blob);
        setProtectedExportResult({ pdfBytes: encBytes, blob, blobUrl });
      } catch (err) {
        console.error('PDF encryption failed:', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [exportResult, previewResult, isProtected, trimmedPassword, allowPrintingWhenProtected]);

  // Revoke stale blob URLs on replacement/unmount to prevent memory leaks
  useEffect(() => {
    const url = previewResult?.blobUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [previewResult?.blobUrl]);

  useEffect(() => {
    const url = exportResult?.blobUrl;
    const previewUrl = previewResult?.blobUrl;
    return () => {
      if (url && url !== previewUrl) URL.revokeObjectURL(url);
    };
  }, [exportResult?.blobUrl, previewResult?.blobUrl]);

  useEffect(() => {
    const url = protectedExportResult?.blobUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [protectedExportResult?.blobUrl]);

  // Trigger preview conversion whenever grid/finishing changes
  useEffect(() => {
    if (sourcePdfBytes || floatingImages.length > 0) {
      const timer = setTimeout(() => {
        runPreviewConversion();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [
    sourcePdfBytes,
    floatingImages.length,
    gridCols,
    gridRows,
    orientation,
    marginMm,
    gapMm,
    cutLinesStyle,
    isDuplexMirror,
    autoRotate,
    autoCropMargins,
    showPageNumbers,
    pageOrder,
    pageRangeStr
  ]);

  // Handle uploaded PDF file
  const handleFileUpload = async (file) => {
    try {
      setIsProcessing(true);
      const buffer = await file.arrayBuffer();
      const uint8 = new Uint8Array(buffer);

      const loadedDoc = await PDFDocument.load(uint8);
      const pagesCount = loadedDoc.getPageCount();
      if (pagesCount > 0) {
        const { width, height } = loadedDoc.getPage(0).getSize();
        if (width && height) setSourceAspectRatio(width / height);
      }

      setSourcePdfBytes(uint8);
      setCurrentFile({ name: file.name, size: file.size, pages: pagesCount });
      setTotalPages(pagesCount);
      setPageRangeStr(`1-${pagesCount}`);

      await runPreviewConversion(uint8);
      setMobileView('preview');
    } catch (err) {
      console.error("Upload error:", err);
      alert("Could not load PDF file. Please ensure it is a valid unencrypted PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle text upload / paste -> vector PDF -> micro-print
  const handleTextConvert = async ({ text, title, fontSizePt, columns }) => {
    try {
      setIsProcessing(true);
      const textPdfBytes = await generateVectorPdfFromText({
        text,
        title,
        fontSizePt,
        columns
      });

      const loadedDoc = await PDFDocument.load(textPdfBytes);
      const pagesCount = loadedDoc.getPageCount();
      setSourceAspectRatio(595.28 / 841.89);

      const safeTitle = title ? title.replace(/[^a-zA-Z0-9_-]/g, '_') : 'Text_Document';
      setSourcePdfBytes(textPdfBytes);
      setCurrentFile({
        name: `${safeTitle}.pdf`,
        size: textPdfBytes.length,
        pages: pagesCount
      });
      setTotalPages(pagesCount);
      setPageRangeStr(`1-${pagesCount}`);

      await runPreviewConversion(textPdfBytes);
      setMobileView('preview');
    } catch (err) {
      console.error("Text conversion error:", err);
      alert(`Could not convert text to PDF: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const getActiveExport = () => exportResult || previewResult;

  const handleSavePreset = (name) => {
    const entry = {
      id: `preset_${Date.now()}`,
      name,
      cols: gridCols,
      rows: gridRows,
      orientation,
      marginMm,
      gapMm,
      cutLinesStyle,
      isDuplexMirror,
      autoRotate,
      autoCropMargins,
      showPageNumbers,
      pageOrder
    };
    const next = [entry, ...savedPresets].slice(0, 12);
    setSavedPresets(next);
    try {
      localStorage.setItem('microprint_saved_presets', JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleApplyPreset = (preset) => {
    if (!preset) return;
    setGridCols(preset.cols ?? 2);
    setGridRows(preset.rows ?? 2);
    setOrientation(preset.orientation ?? 'auto');
    setMarginMm(preset.marginMm ?? 2);
    setGapMm(preset.gapMm ?? 1);
    setCutLinesStyle(preset.cutLinesStyle ?? 'dashed');
    setIsDuplexMirror(!!preset.isDuplexMirror);
    setAutoRotate(!!preset.autoRotate);
    setAutoCropMargins(!!preset.autoCropMargins);
    setShowPageNumbers(preset.showPageNumbers !== undefined ? preset.showPageNumbers : true);
    setPageOrder(preset.pageOrder ?? 'horizontal');
  };

  const handleDeletePreset = (id) => {
    const next = savedPresets.filter((p) => p.id !== id);
    setSavedPresets(next);
    try {
      localStorage.setItem('microprint_saved_presets', JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleDownload = async () => {
    const base = getActiveExport();
    if (!base?.pdfBytes || base.pdfBytes.byteLength === 0) {
      alert("Upload a PDF, paste text, or add an image first.");
      return;
    }
    if (protectEnabled && !trimmedPassword) {
      alert("Enter an open password in step 04 before exporting, or turn off Protect Downloadable PDF.");
      return;
    }

    let url = base.blobUrl;
    let tempUrlToRevoke = null;

    if (isProtected) {
      if (protectedExportResult?.blobUrl) {
        url = protectedExportResult.blobUrl;
      } else {
        const encBytes = await encryptPDF(base.pdfBytes, trimmedPassword, {
          ownerPassword: `${trimmedPassword}_owner`,
          allowPrinting: allowPrintingWhenProtected
        });
        const blob = new Blob([encBytes], { type: 'application/pdf' });
        url = URL.createObjectURL(blob);
        tempUrlToRevoke = url;
      }
    } else if (!url) {
      const blob = base.blob || new Blob([base.pdfBytes], { type: 'application/pdf' });
      url = URL.createObjectURL(blob);
      tempUrlToRevoke = url;
    }

    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = url;
    link.download = `microprint-${gridCols}x${gridRows}${isProtected ? '-protected' : ''}-${Date.now()}.pdf`;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) document.body.removeChild(link);
      if (tempUrlToRevoke) URL.revokeObjectURL(tempUrlToRevoke);
    }, 2000);
  };

  const handleOpenInTab = () => {
    if (protectEnabled && !trimmedPassword) {
      alert("Enter an open password in step 04 before opening protected PDF, or turn off Protect Downloadable PDF.");
      return;
    }
    const target = isProtected ? (protectedExportResult || getActiveExport()) : getActiveExport();
    if (!target?.pdfBytes || target.pdfBytes.byteLength === 0) return;
    const blob = target.blob || new Blob([target.pdfBytes], { type: 'application/pdf' });
    const url = target.blobUrl || URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    const active = getActiveExport();
    if (!active?.pdfBytes || active.pdfBytes.byteLength === 0) return;
    const blob = active.blob || new Blob([active.pdfBytes], { type: 'application/pdf' });
    const url = active.blobUrl || URL.createObjectURL(blob);

    if (printIframeRef.current) {
      printIframeRef.current.src = url;
      printIframeRef.current.onload = () => {
        try {
          printIframeRef.current.contentWindow.focus();
          printIframeRef.current.contentWindow.print();
        } catch (e) {
          const printWindow = window.open(url);
          if (printWindow) printWindow.onload = () => printWindow.print();
        }
      };
    }
  };

  const handleClearFile = () => {
    setSourcePdfBytes(null);
    setCurrentFile(null);
    setTotalPages(0);
    setPageRangeStr('');
    if (floatingImages.length === 0) {
      setPreviewResult(null);
      setExportResult(null);
    }
  };

  const hasDocument = !!(exportResult || previewResult);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Cheatmaker architectural top grid background */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[360px] hero-grid-bg z-0" />

      {/* Hidden print iframe */}
      <iframe ref={printIframeRef} className="hidden" title="Print Frame" />

      {/* Top Navigation */}
      <Navbar
        onPrint={handlePrint}
        onDownload={handleDownload}
        onOpenInTab={handleOpenInTab}
        isProcessing={isProcessing}
        hasDocument={hasDocument}
        totalSrcPages={previewResult?.totalSrcPages || 0}
        totalSheets={previewResult?.totalSheets || 0}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        isProtected={isProtected}
      />

      {/* Editorial Hero Heading */}
      <section className="relative z-10 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-6 sm:pt-8 pb-4 text-center">
        <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.12] text-zinc-900 dark:text-zinc-50">
          Turn PDFs &amp; notes into{' '}
          <span className="amber-highlight">printable micro-sheets.</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2.5 max-w-xl mx-auto">
          Upload a PDF or paste text, set exact Horizontal × Vertical cards, float resizable images, and export pure vector sheets.
        </p>
      </section>

      {/* Mobile Sticky Setup / Preview Tab Bar (< lg) */}
      <div className="lg:hidden sticky top-14 z-30 bg-[#fafafa]/90 dark:bg-[#09090b]/90 backdrop-blur-md border-y border-zinc-200 dark:border-zinc-800 px-3 py-2">
        <div className="grid grid-cols-2 gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-full border border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setMobileView('setup')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              mobileView === 'setup'
                ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>01–04 Setup</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              mobileView === 'preview'
                ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>
              Preview {previewResult ? `(${previewResult.totalSheets})` : ''}
            </span>
          </button>
        </div>
      </div>

      {/* Main Workbench */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* Left Column: Controls */}
          <div className={`lg:col-span-5 space-y-4 ${mobileView === 'setup' ? 'block' : 'hidden lg:block'}`}>
            <PdfUploadZone
              onFileUpload={handleFileUpload}
              onTextConvert={handleTextConvert}
              currentFile={currentFile}
              onClearFile={handleClearFile}
              isProcessing={isProcessing}
              pageRangeStr={pageRangeStr}
              setPageRangeStr={setPageRangeStr}
              totalPages={totalPages}
            />

            <SheetsPerPageSelector
              cols={gridCols}
              setCols={setGridCols}
              rows={gridRows}
              setRows={setGridRows}
              orientation={orientation}
              setOrientation={setOrientation}
              marginMm={marginMm}
              gapMm={gapMm}
              autoRotate={autoRotate}
              setAutoRotate={setAutoRotate}
              sourceAspectRatio={sourceAspectRatio}
              savedPresets={savedPresets}
              onSavePreset={handleSavePreset}
              onApplyPreset={handleApplyPreset}
              onDeletePreset={handleDeletePreset}
            />

            <FloatingImagesPanel
              floatingImages={floatingImages}
              setFloatingImages={setFloatingImages}
              selectedImageId={selectedImageId}
              setSelectedImageId={setSelectedImageId}
              totalSheets={previewResult?.totalSheets || 1}
            />

            <PrintSettingsPanel
              marginMm={marginMm}
              setMarginMm={setMarginMm}
              gapMm={gapMm}
              setGapMm={setGapMm}
              cutLinesStyle={cutLinesStyle}
              setCutLinesStyle={setCutLinesStyle}
              isDuplexMirror={isDuplexMirror}
              setIsDuplexMirror={setIsDuplexMirror}
              autoRotate={autoRotate}
              setAutoRotate={setAutoRotate}
              autoCropMargins={autoCropMargins}
              setAutoCropMargins={setAutoCropMargins}
              showPageNumbers={showPageNumbers}
              setShowPageNumbers={setShowPageNumbers}
              pageOrder={pageOrder}
              setPageOrder={setPageOrder}
              filterMode={filterMode}
              setFilterMode={setFilterMode}
              protectEnabled={protectEnabled}
              setProtectEnabled={setProtectEnabled}
              pdfPassword={pdfPassword}
              setPdfPassword={setPdfPassword}
              allowPrintingWhenProtected={allowPrintingWhenProtected}
              setAllowPrintingWhenProtected={setAllowPrintingWhenProtected}
            />
          </div>

          {/* Right Column: Live Interactive Sheet Preview */}
          <div className={`lg:col-span-7 lg:sticky lg:top-20 ${mobileView === 'preview' ? 'block' : 'hidden lg:block'}`}>
            <InteractivePreview
              generatedPdfBytes={previewResult?.pdfBytes}
              totalSheets={previewResult?.totalSheets || 0}
              sheetsPerPage={sheetsPerPage}
              gridSetup={previewResult?.gridSetup}
              filterMode={filterMode}
              isProcessing={isProcessing}
              onPrint={handlePrint}
              onDownload={handleDownload}
              onOpenInTab={handleOpenInTab}
              onFileUpload={handleFileUpload}
              floatingImages={floatingImages}
              setFloatingImages={setFloatingImages}
              selectedImageId={selectedImageId}
              setSelectedImageId={setSelectedImageId}
              isProtected={isProtected}
            />
          </div>

        </div>
      </main>

      {/* Cheatmaker Pure Black Editorial Footer */}
      <footer className="bg-black text-zinc-300 border-t border-zinc-800 py-8 px-4 sm:px-6 mt-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-semibold text-white text-sm">MicroPrint Studio</p>
            <p className="text-zinc-400 mt-0.5">
              100% browser-local vector micro-printing · Custom Horizontal × Vertical · Floating Images
            </p>
          </div>
          <div className="text-center sm:text-right font-mono text-[11px] text-zinc-400">
            <p className="text-white font-semibold">Created by Abhishek.</p>
            <p className="text-zinc-500 mt-0.5">No files leave your device.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
