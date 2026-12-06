import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Info } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

import Navbar from './components/Navbar.jsx';
import SheetsPerPageSelector from './components/SheetsPerPageSelector.jsx';
import PrintSettingsPanel from './components/PrintSettingsPanel.jsx';
import PdfUploadZone from './components/PdfUploadZone.jsx';
import InteractivePreview from './components/InteractivePreview.jsx';

import { generateNUpPdf } from './utils/pdfProcessor.js';
import { generateVectorPdfFromText } from './utils/textToPdf.js';

export default function App() {
  const [isProcessing, setIsProcessing] = useState(false);

  // Source PDF document state
  const [sourcePdfBytes, setSourcePdfBytes] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [pageRangeStr, setPageRangeStr] = useState('');

  // Core settings: Explicit Horizontal (gridCols) × Vertical (gridRows) layout
  const [gridCols, setGridCols] = useState(2);
  const [gridRows, setGridRows] = useState(2);
  const [orientation, setOrientation] = useState('auto'); // 'auto', 'portrait', 'landscape'
  const [sourceAspectRatio, setSourceAspectRatio] = useState(595.28 / 841.89);

  const sheetsPerPage = gridCols * gridRows;

  // Finishing & Print settings
  const [marginMm, setMarginMm] = useState(2);
  const [gapMm, setGapMm] = useState(1);
  const [cutLinesStyle, setCutLinesStyle] = useState('dashed');
  const [isDuplexMirror, setIsDuplexMirror] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showPageNumbers, setShowPageNumbers] = useState(true);
  const [pageOrder, setPageOrder] = useState('horizontal');
  const [filterMode, setFilterMode] = useState('normal');

  // Generated Result
  const [generatedResult, setGeneratedResult] = useState(null);

  // Print iframe ref
  const printIframeRef = useRef(null);

  // Helper to parse page range string like "1-4, 6"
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

  // Re-generate vector N-up PDF whenever settings or source changes
  const runConversion = useCallback(async (customSourceBytes = null) => {
    const bytesToUse = customSourceBytes || sourcePdfBytes;
    if (!bytesToUse) return;

    try {
      setIsProcessing(true);
      const selectedPages = parsePageRange(pageRangeStr, totalPages);

      const result = await generateNUpPdf({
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
        selectedPages
      });

      setGeneratedResult(result);
    } catch (err) {
      console.error("Conversion error:", err);
      alert(`Error processing PDF: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  }, [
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
    showPageNumbers,
    pageOrder,
    pageRangeStr,
    totalPages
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

      await runConversion(uint8);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Could not load PDF file. Please ensure it is a valid unencrypted PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle direct text upload / paste -> multi-page vector PDF -> micro-print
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

      await runConversion(textPdfBytes);
    } catch (err) {
      console.error("Text conversion error:", err);
      alert(`Could not convert text to PDF: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Re-run whenever micro-print options change
  useEffect(() => {
    if (sourcePdfBytes) {
      const timer = setTimeout(() => {
        runConversion();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [
    gridCols,
    gridRows,
    orientation,
    marginMm,
    gapMm,
    cutLinesStyle,
    isDuplexMirror,
    autoRotate,
    showPageNumbers,
    pageOrder,
    pageRangeStr
  ]);

  // Download Generated PDF
  const handleDownload = () => {
    if (!generatedResult?.pdfBytes || generatedResult.pdfBytes.byteLength === 0) {
      alert("No valid PDF data available to download. Please upload a PDF or convert text first.");
      return;
    }
    const blob = generatedResult.blob || new Blob([generatedResult.pdfBytes], { type: 'application/pdf' });
    const url = generatedResult.blobUrl || URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = url;
    link.download = `microprint-${gridCols}x${gridRows}-${Date.now()}.pdf`;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) {
        document.body.removeChild(link);
      }
    }, 2000);
  };

  // Open PDF directly in a new browser tab
  const handleOpenInTab = () => {
    if (!generatedResult?.pdfBytes || generatedResult.pdfBytes.byteLength === 0) return;
    const blob = generatedResult.blob || new Blob([generatedResult.pdfBytes], { type: 'application/pdf' });
    const url = generatedResult.blobUrl || URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  // Direct Browser Print
  const handlePrint = () => {
    if (!generatedResult?.pdfBytes || generatedResult.pdfBytes.byteLength === 0) return;
    const blob = generatedResult.blob || new Blob([generatedResult.pdfBytes], { type: 'application/pdf' });
    const url = generatedResult.blobUrl || URL.createObjectURL(blob);

    if (printIframeRef.current) {
      printIframeRef.current.src = url;
      printIframeRef.current.onload = () => {
        try {
          printIframeRef.current.contentWindow.focus();
          printIframeRef.current.contentWindow.print();
        } catch (e) {
          const printWindow = window.open(url);
          if (printWindow) {
            printWindow.onload = () => printWindow.print();
          }
        }
      };
    }
  };

  const handleClearFile = () => {
    setSourcePdfBytes(null);
    setCurrentFile(null);
    setTotalPages(0);
    setPageRangeStr('');
    setGeneratedResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-100 selection:bg-violet-600 selection:text-white">
      {/* Hidden print iframe */}
      <iframe ref={printIframeRef} className="hidden" title="Print Frame" />

      {/* Main Top Navigation */}
      <Navbar
        onPrint={handlePrint}
        onDownload={handleDownload}
        onOpenInTab={handleOpenInTab}
        isProcessing={isProcessing}
        hasDocument={!!generatedResult}
        totalSrcPages={generatedResult?.totalSrcPages || 0}
        totalSheets={generatedResult?.totalSheets || 0}
      />

      {/* Main Workbench Container */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          
          {/* Left Column: Controls & Input */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-4">
            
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

            {/* Custom Horizontal × Vertical Grid Selector */}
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
            />

            {/* Cutting & Print Settings */}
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
              showPageNumbers={showPageNumbers}
              setShowPageNumbers={setShowPageNumbers}
              pageOrder={pageOrder}
              setPageOrder={setPageOrder}
              filterMode={filterMode}
              setFilterMode={setFilterMode}
            />

            {/* Micro-Printing Pro Tips Card */}
            <div className="p-4 rounded-2xl bg-[#0a0f1d]/60 border border-white/[0.06] text-xs text-slate-400 space-y-2">
              <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-violet-400" />
                <span>Tips for Perfect Exam Micro-Prints</span>
              </h4>
              <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                <li>Set printer scaling to <strong className="text-slate-200">100% (Actual Size)</strong> so cut guides line up.</li>
                <li>For double-sided printing, enable <strong className="text-slate-200">Duplex Cut Mirroring</strong> to keep front/back cards aligned.</li>
                <li>All PDF scaling uses pure vector coordinates for razor-sharp print clarity.</li>
              </ul>
            </div>

          </div>

          {/* Right Column: Live Interactive A4 Sheet Preview */}
          <div className="lg:col-span-7 xl:col-span-8 sticky top-20">
            <InteractivePreview
              generatedPdfBytes={generatedResult?.pdfBytes}
              totalSheets={generatedResult?.totalSheets || 0}
              sheetsPerPage={sheetsPerPage}
              gridSetup={generatedResult?.gridSetup}
              filterMode={filterMode}
              isProcessing={isProcessing}
              onPrint={handlePrint}
              onDownload={handleDownload}
              onOpenInTab={handleOpenInTab}
              onFileUpload={handleFileUpload}
            />
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] bg-[#050811] py-5 px-4 text-center text-xs text-slate-500">
        <p>
          MicroPrint Studio • Custom Horizontal × Vertical Vector PDF &amp; Text Micro-Printer • Created by Abhishek.
        </p>
        <p className="mt-1 text-[11px] text-slate-600">
          All processing runs 100% locally in your browser. No files are uploaded to any server.
        </p>
      </footer>
    </div>
  );
}
