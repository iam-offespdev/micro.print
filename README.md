# MicroPrint Studio (Cheatmaker Web App)

A web application designed for students and educators to **convert standard A4 pages and lecture notes into ultra-compact micro-printing cheat sheets**, featuring **custom Horizontal × Vertical vector layouts**, floating images, PDF password protection, duplex cut alignment, scissor guides, and high-contrast print filters.

**Live Demo:** [https://tranquil-granita-bdebe0.netlify.app/](https://tranquil-granita-bdebe0.netlify.app/)

---

## 🚀 Key Features

### 1. Dual Mode Conversion
- **📄 PDF Document Converter**: Upload any existing PDF (lecture slides, book chapters, exam past papers). It extracts pages and arranges them into an A4 micro-print sheet.
- **⚡ Syllabus to Micro Cheat Sheet (Cheatmaker Mode)**: Don't have a PDF? Simply paste syllabus outlines, key formulas, or study notes. The app automatically typesets them into dense, multi-column exam revision cards. Comes with pre-loaded syllabus templates for *Computer Science*, *Engineering Math*, and *Physics & Chemistry*.

### 2. Sheets Per Page Selector (Min 2, Max 8)
An interactive segmented control and slider allows selecting exactly how many pages are tiled onto 1 physical A4 sheet:
- **2 Sheets/Page**: 50% scale (A5 size) — 2×1 Landscape or 1×2 Portrait.
- **3 Sheets/Page**: 33% scale — 3×1 Strip or 1×3 Tri-fold format.
- **4 Sheets/Page**: 25% scale (A6 size) — 2×2 standard grid (*Most Popular for Exam Revision*).
- **5 Sheets/Page**: 5-card balanced arrangement.
- **6 Sheets/Page**: 3×2 or 2×3 high-density pocket cards.
- **7 Sheets/Page**: 7-up balanced layout.
- **8 Sheets/Page**: 2×4 or 4×2 ultra-dense pocket cheat slips & wallet flashcards.

### 3. Print & Scissors Cutting Finishing
- **Scissor Cut Lines**: Dashed, Dotted, Solid, or Borderless cut guides for easy paper trimming.
- **Duplex Cut Mirroring (2-Sided Printing)**: Automatically mirrors column layouts on even/back pages so cards align back-to-back when you cut through the paper with scissors.
- **Margins & Spacing**: Configurable outer margins (0mm borderless, 3mm tight, 5mm standard, 8mm safe) and card spacing (0mm to 4mm).
- **Page Numbering**: Optional mini corner badges (`P.1`, `P.2`) so card sequence is never lost after cutting.

### 4. Micro-Print Legibility Filters
- **Laser B&W Boost**: High-contrast thresholding for crisp black text on pure white paper (ensures 4pt–6pt text is razor-sharp on any printer).
- **Invert Dark Slides**: Flips dark presentation slides into white-background notes to save printer ink and toner.
- **Grayscale**: Clean monochrome rendering.

### 5. Interactive Live Preview & Direct Print
- **1:1 Real Millimetre Scale A4 Canvas**: Zoom in/out, fit to screen, navigate sheets.
- **Export Options**:
  - One-Click **Export PDF** (Vector-sharp PDF generated via `pdf-lib`).
  - **Direct Print (`Ctrl + P`)** with custom `@page { size: A4; margin: 0; }` styling.
  - **Export Sheet PNG**.

---

## 🛠️ Tech Stack
- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 + Lucide Icons + Canvas-Confetti
- **PDF Engine**: `pdf-lib` (Vector-level PDF manipulation & N-up page embedding)
- **Rendering**: `pdfjs-dist` (High-resolution client-side canvas preview)
- **Privacy**: 100% Client-side. No documents are uploaded to any server.

---

## 🏃 Quick Start

### Development Server
```bash
git clone https://github.com/iam-offespdev/micro.print.git
cd micro.print
npm install
npm run dev
```

### Production Build & Preview
```bash
npm run build
npm run preview -- --port 5173
```
Visit `http://localhost:5173` in your browser.
