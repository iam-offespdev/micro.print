import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  FileText,
  Sparkles,
  Scissors,
  Printer,
  Download,
  BookOpen,
  Info,
  CheckCircle2,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

import Navbar from './components/Navbar.jsx';
import SheetsPerPageSelector from './components/SheetsPerPageSelector.jsx';
import PrintSettingsPanel from './components/PrintSettingsPanel.jsx';
import PdfUploadZone from './components/PdfUploadZone.jsx';
import SyllabusEditor from './components/SyllabusEditor.jsx';
import InteractivePreview from './components/InteractivePreview.jsx';
import AiNotesModal from './components/AiNotesModal.jsx';

import { createSampleLecturePdf, generateNUpPdf } from './utils/pdfProcessor.js';
import { getOptimalGridForCount } from './utils/gridCalculator.js';
import { generatePdfFromSyllabus, SAMPLE_SYLLABI } from './utils/syllabusGenerator.js';
import { PDFDocument } from 'pdf-lib';

export default function App() {
  const [activeTab, setActiveTab] = useState('pdf'); // 'pdf' | 'syllabus'
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [bannerNotice, setBannerNotice] = useState(null);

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

  // Syllabus Editor State
  const [syllabusTitle, setSyllabusTitle] = useState(SAMPLE_SYLLABI.computerScience.title);
  const [syllabusSubtitle, setSyllabusSubtitle] = useState(SAMPLE_SYLLABI.computerScience.subtitle);
  const [syllabusContent, setSyllabusContent] = useState(SAMPLE_SYLLABI.computerScience.content);
  const [fontSizePt, setFontSizePt] = useState(6);
  const [columns, setColumns] = useState(2);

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

  // Re-generate N-up PDF whenever settings or source changes
  const runConversion = useCallback(async (customSourceBytes = null) => {
    const bytesToUse = customSourceBytes || sourcePdfBytes;
    if (!bytesToUse) return;

    try {
      setIsProcessing(true);
      setStatusMessage('Laying out micro pages...');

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

      if (result?.gridSetup) {
        // Track actual uploaded PDF first-page aspect ratio for live fill meter
        const srcDoc = await PDFDocument.load(bytesToUse);
        if (srcDoc.getPageCount() > 0) {
          const { width, height } = srcDoc.getPage(0).getSize();
          if (width && height) setSourceAspectRatio(width / height);
        }
      }

      setGeneratedResult(result);
    } catch (err) {
      console.error("Conversion error:", err);
      alert(`Error processing PDF: ${err.message}`);
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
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
      setStatusMessage('Reading uploaded PDF...');
      const buffer = await file.arrayBuffer();
      const uint8 = new Uint8Array(buffer);

      const loadedDoc = await PDFDocument.load(uint8);
      const pagesCount = loadedDoc.getPageCount();

      setSourcePdfBytes(uint8);
      setCurrentFile({ name: file.name, size: file.size, pages: pagesCount });
      setTotalPages(pagesCount);
      setPageRangeStr(`1-${pagesCount}`);

      // Run conversion
      await runConversion(uint8);

      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error("Upload error:", err);
      alert("Could not load PDF file. Please ensure it is a valid unencrypted PDF.");
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  // Load Sample 10-Page Lecture Notes
  const handleLoadSample = async () => {
    try {
      setIsProcessing(true);
      setStatusMessage('Generating 10-Page Sample Exam Notes...');
      const sampleBytes = await createSampleLecturePdf(10);

      setSourcePdfBytes(sampleBytes);
      setCurrentFile({ name: 'CS_Exam_Quick_Revision_Sample.pdf', size: sampleBytes.length, pages: 10 });
      setTotalPages(10);
      setPageRangeStr('1-10');

      await runConversion(sampleBytes);

      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error("Sample load error:", err);
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  // Generate from Syllabus Editor (Cheatmaker mode)
  const handleGenerateFromSyllabus = async () => {
    try {
      setIsProcessing(true);
      setStatusMessage('Typesetting syllabus cheat sheet...');

      const syllabusPdfBytes = await generatePdfFromSyllabus({
        title: syllabusTitle,
        subtitle: syllabusSubtitle,
        content: syllabusContent,
        fontSizePt,
        columns
      });

      const loadedDoc = await PDFDocument.load(syllabusPdfBytes);
      const pagesCount = loadedDoc.getPageCount();

      setSourcePdfBytes(syllabusPdfBytes);
      setCurrentFile({
        name: `${syllabusTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_CheatSheet.pdf`,
        size: syllabusPdfBytes.length,
        pages: pagesCount
      });
      setTotalPages(pagesCount);
      setPageRangeStr(`1-${pagesCount}`);

      await runConversion(syllabusPdfBytes);

      confetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error("Syllabus generation error:", err);
      alert(`Could not generate cheat sheet: ${err.message}`);
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  // Handle AI Generated Notes
  const handleApplyGeneratedNotes = async ({ title, subtitle, content, unitsCount, notification }) => {
    try {
      setIsProcessing(true);
      setStatusMessage('Formatting AI notes into micro cheat sheets...');

      if (notification) {
        setBannerNotice(notification);
        setTimeout(() => setBannerNotice(null), 8000);
      }

      setSyllabusTitle(title);
      setSyllabusSubtitle(subtitle);
      setSyllabusContent(content);

      if (unitsCount && unitsCount >= 2 && unitsCount <= 20) {
        const opt = getOptimalGridForCount(unitsCount);
        setGridCols(opt.cols);
        setGridRows(opt.rows);
      }
      setActiveTab('syllabus');

      // Typeset immediately into PDF
      const syllabusPdfBytes = await generatePdfFromSyllabus({
        title,
        subtitle,
        content,
        fontSizePt,
        columns
      });

      const loadedDoc = await PDFDocument.load(syllabusPdfBytes);
      const pagesCount = loadedDoc.getPageCount();

      setSourcePdfBytes(syllabusPdfBytes);
      setCurrentFile({
        name: `${title.replace(/[^a-zA-Z0-9_-]/g, '_')}_AI_Notes.pdf`,
        size: syllabusPdfBytes.length,
        pages: pagesCount
      });
      setTotalPages(pagesCount);
      setPageRangeStr(`1-${pagesCount}`);

      await runConversion(syllabusPdfBytes);

      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error("AI Notes application error:", err);
      alert(`Could not format AI notes: ${err.message}`);
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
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

  // Load sample on first mount so the user immediately sees a working micro-print
  useEffect(() => {
    handleLoadSample();
  }, []);

  // Download Generated PDF
  const handleDownload = () => {
    if (!generatedResult?.pdfBytes || generatedResult.pdfBytes.byteLength === 0) {
      alert("No valid PDF data available to download. Please try regenerating.");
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
          // Fallback: open in new window and print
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
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 selection:bg-purple-600 selection:text-white">
      {/* Hidden print iframe */}
      <iframe ref={printIframeRef} className="hidden" title="Print Frame" />

      {/* Main Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLoadSample={handleLoadSample}
        onOpenAiModal={() => setIsAiModalOpen(true)}
        onPrint={handlePrint}
        onDownload={handleDownload}
        onOpenInTab={handleOpenInTab}
        isProcessing={isProcessing}
        hasDocument={!!generatedResult}
        totalSheets={generatedResult?.totalSheets || 0}
        sheetsPerPage={sheetsPerPage}
      />

      {/* Hero / Notice Strip */}
      <div className="bg-gradient-to-r from-purple-950/60 via-indigo-950/50 to-slate-900 border-b border-purple-900/40 px-4 py-2 text-center text-xs font-semibold text-purple-200 tracking-wide">
        <span>Created by Abhishek.</span>
      </div>

      {/* Auto-Fallback Notification Banner */}
      {bannerNotice && (
        <div className="bg-gradient-to-r from-amber-950/90 via-amber-900/80 to-slate-900 border-b border-amber-600/50 px-4 py-2.5 text-center text-xs text-amber-200 flex items-center justify-center gap-2 animate-fade-in shadow-lg">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-spin-slow" />
          <span className="font-medium">{bannerNotice}</span>
          <button
            onClick={() => setBannerNotice(null)}
            className="ml-3 px-1.5 py-0.5 rounded text-amber-400 hover:text-white hover:bg-amber-900/50 text-[11px]"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main App Container (Maximized width to minimize empty side margins) */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          
          {/* Left Column: Controls & Input (5 cols, 4 cols on xl) */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-4">
            
            {/* Input Selection: Either PDF Upload or Syllabus Mode */}
            {activeTab === 'pdf' ? (
              <PdfUploadZone
                onFileUpload={handleFileUpload}
                onLoadSample={handleLoadSample}
                onOpenAiModal={() => setIsAiModalOpen(true)}
                currentFile={currentFile}
                onClearFile={handleClearFile}
                isProcessing={isProcessing}
                pageRangeStr={pageRangeStr}
                setPageRangeStr={setPageRangeStr}
                totalPages={totalPages}
              />
            ) : (
              <SyllabusEditor
                title={syllabusTitle}
                setTitle={setSyllabusTitle}
                subtitle={syllabusSubtitle}
                setSubtitle={setSyllabusSubtitle}
                content={syllabusContent}
                setContent={setSyllabusContent}
                fontSizePt={fontSizePt}
                setFontSizePt={setFontSizePt}
                columns={columns}
                setColumns={setColumns}
                onGenerateFromSyllabus={handleGenerateFromSyllabus}
                onOpenAiModal={() => setIsAiModalOpen(true)}
                isProcessing={isProcessing}
              />
            )}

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
            <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400 space-y-2">
              <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-purple-400" />
                <span>Tips for Perfect Exam Micro-Prints</span>
              </h4>
              <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                <li>Set printer scaling to <strong className="text-slate-200">100% (Actual Size)</strong> so cut guides line up.</li>
                <li>For double-sided printing, enable <strong className="text-slate-200">Duplex Cut Mirroring</strong> to keep front/back cards aligned.</li>
                <li>Use <strong className="text-slate-200">Laser B&W mode</strong> for ultra-crisp 4pt-6pt text on standard paper.</li>
              </ul>
            </div>

          </div>

          {/* Right Column: Live Interactive A4 Sheet Preview (7 cols, 8 cols on xl) */}
          <div className="lg:col-span-7 xl:col-span-8 sticky top-20">
            <InteractivePreview
              generatedPdfBytes={generatedResult?.pdfBytes}
              blobUrl={generatedResult?.blobUrl}
              totalSheets={generatedResult?.totalSheets || 0}
              sheetsPerPage={sheetsPerPage}
              gridSetup={generatedResult?.gridSetup}
              filterMode={filterMode}
              isProcessing={isProcessing}
              onPrint={handlePrint}
              onDownload={handleDownload}
              onOpenInTab={handleOpenInTab}
              onLoadSample={handleLoadSample}
            />
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#080c14] py-6 px-4 text-center text-xs text-slate-500">
        <p>
          MicroPrint Studio • Custom Horizontal × Vertical Micro-Printing Sheets • Created by Abhishek.
        </p>
        <p className="mt-1 text-[11px] text-slate-600">
          All processing runs 100% locally in your browser. No files are uploaded to any server.
        </p>
      </footer>

      {/* AI Notes Generation Modal */}
      <AiNotesModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onApplyGeneratedNotes={handleApplyGeneratedNotes}
        defaultSheetsPerPage={sheetsPerPage}
      />
    </div>
  );
}
