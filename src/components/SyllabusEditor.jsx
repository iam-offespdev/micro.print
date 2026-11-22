import React from 'react';
import { SAMPLE_SYLLABI } from '../utils/syllabusGenerator.js';
import { Sparkles, BookOpen, Type, Columns3, CheckCircle } from 'lucide-react';

export default function SyllabusEditor({
  title,
  setTitle,
  subtitle,
  setSubtitle,
  content,
  setContent,
  fontSizePt,
  setFontSizePt,
  columns,
  setColumns,
  onGenerateFromSyllabus,
  onOpenAiModal,
  isProcessing
}) {
  const loadPreset = (key) => {
    const preset = SAMPLE_SYLLABI[key];
    if (preset) {
      setTitle(preset.title);
      setSubtitle(preset.subtitle);
      setContent(preset.content);
    }
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Syllabus to Micro Cheat Sheet
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Cheatmaker Mode
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Paste syllabus topics, formulas or lecture notes to auto-generate micro cards
            </p>
          </div>
        </div>
      </div>

      {/* AI Quick Generator Banner */}
      <div className="bg-gradient-to-r from-purple-950/80 via-indigo-950/70 to-slate-900 border border-purple-700/50 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-purple-600/30 text-amber-300 border border-purple-500/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Auto-Generate Notes with AI</span>
              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Google Gemini
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Enter any topic and AI generates dense, structured micro revision cards
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAiModal}
          className="w-full sm:w-auto px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-600/30 whitespace-nowrap cursor-pointer transition flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Generate with AI</span>
        </button>
      </div>

      {/* Preset Buttons */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
          <BookOpen className="w-3.5 h-3.5 text-purple-400" />
          <span>Quick Syllabus Templates</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => loadPreset('computerScience')}
            className="py-1.5 px-2.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-left text-slate-200 transition"
          >
            💻 Computer Science & OS
          </button>
          <button
            type="button"
            onClick={() => loadPreset('engineeringMath')}
            className="py-1.5 px-2.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-left text-slate-200 transition"
          >
            📐 Engineering Math
          </button>
          <button
            type="button"
            onClick={() => loadPreset('physicsChemistry')}
            className="py-1.5 px-2.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-left text-slate-200 transition"
          >
            ⚡ Physics & Chem
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-300 block mb-1">Subject / Header Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. CS204: Algorithms & Data Structures"
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-300 block mb-1">Subtitle / Course Code</label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="e.g. Midterm Final Revision Cheat Sheet"
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Text Area */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-medium text-slate-300">
            Syllabus Topics & Points (Use ## for headings and - for bullets)
          </label>
          <span className="text-[11px] text-slate-500 font-mono">
            {content.split('\n').filter(Boolean).length} lines
          </span>
        </div>
        <textarea
          rows={7}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="## Unit 1: Key Topic&#10;- Point 1: formula and definition&#10;- Point 2: memory trick&#10;&#10;## Unit 2: Next Topic..."
          className="w-full bg-slate-950 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500 font-mono leading-relaxed"
        />
      </div>

      {/* Typography & Density Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div>
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
            <Type className="w-3.5 h-3.5 text-purple-400" />
            <span>Font Density on Real Paper</span>
          </label>
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            {[
              { pt: 5, label: '5pt Ultra' },
              { pt: 6, label: '6pt Dense' },
              { pt: 7.5, label: '7.5pt Read' },
            ].map((opt) => (
              <button
                key={opt.pt}
                type="button"
                onClick={() => setFontSizePt(opt.pt)}
                className={`flex-1 py-1 text-xs rounded font-medium transition ${
                  fontSizePt === opt.pt ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1.5">
            <Columns3 className="w-3.5 h-3.5 text-purple-400" />
            <span>Columns Per Page</span>
          </label>
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            {[1, 2, 3].map((colNum) => (
              <button
                key={colNum}
                type="button"
                onClick={() => setColumns(colNum)}
                className={`flex-1 py-1 text-xs rounded font-medium transition ${
                  columns === colNum ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {colNum} {colNum === 1 ? 'Col' : 'Cols'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <button
        type="button"
        onClick={onGenerateFromSyllabus}
        disabled={isProcessing || !content.trim()}
        className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Sparkles className="w-4 h-4 text-amber-300" />
        <span>Generate Cheat Sheet Pages & Apply Micro-Print Layout</span>
      </button>

    </div>
  );
}
