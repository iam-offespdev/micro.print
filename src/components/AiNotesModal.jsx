import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Key,
  X,
  BookOpen,
  GraduationCap,
  Layers,
  CheckCircle,
  ExternalLink,
  Zap,
  HelpCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  generateNotesWithGemini,
  generateSmartNotesOffline,
  POPULAR_AI_PROMPTS
} from '../utils/aiNotesGenerator.js';

export default function AiNotesModal({
  isOpen,
  onClose,
  onApplyGeneratedNotes,
  defaultSheetsPerPage = 4
}) {
  const [topic, setTopic] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [unitsCount, setUnitsCount] = useState(defaultSheetsPerPage || 4);
  const [examLevel, setExamLevel] = useState('College / Semester Exam');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load saved API key from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('microprint_gemini_key');
    if (saved) setApiKey(saved);
  }, []);

  // Update unitsCount if defaultSheetsPerPage changes
  useEffect(() => {
    if (defaultSheetsPerPage) setUnitsCount(defaultSheetsPerPage);
  }, [defaultSheetsPerPage]);

  if (!isOpen) return null;

  const handleSaveKey = (val) => {
    setApiKey(val);
    localStorage.setItem('microprint_gemini_key', val);
  };

  const handleGenerate = async (useOffline = false) => {
    if (!topic.trim()) {
      setErrorMsg("Please enter a topic or subject name.");
      return;
    }
    setErrorMsg("");
    setIsGenerating(true);

    try {
      let result;
      let usedFallback = false;

      if (!useOffline && apiKey.trim()) {
        try {
          result = await generateNotesWithGemini({
            topic,
            apiKey,
            unitsCount: Number(unitsCount),
            targetExam: examLevel
          });
        } catch (apiErr) {
          console.warn("Gemini API error, auto-fallback to Instant Smart Engine:", apiErr.message);
          result = generateSmartNotesOffline(topic, Number(unitsCount));
          usedFallback = true;
        }
      } else {
        result = generateSmartNotesOffline(topic, Number(unitsCount));
      }

      onApplyGeneratedNotes({
        title: topic.trim(),
        subtitle: `${examLevel} • ${unitsCount} Micro Cards • ${result.modelUsed || 'AI Generated'}`,
        content: result.content,
        unitsCount: Number(unitsCount),
        notification: usedFallback
          ? "Gemini API quota was full for your key, so notes were instantly generated using the Built-in Smart Study Engine!"
          : null
      });

      onClose();
    } catch (err) {
      console.error("AI Generation error:", err);
      setErrorMsg(err.message || "Failed to generate notes. Use the Instant Smart Engine.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f172a] border border-purple-800/60 rounded-3xl max-w-xl w-full shadow-2xl shadow-purple-950/60 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-amber-400 p-0.5 shadow-md">
              <div className="w-full h-full bg-[#0b0f19] rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span>AI Auto-Notes Generator</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                  Google Gemini Powered
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Type any topic & AI generates ready-to-print micro revision cards
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Topic Input */}
          <div>
            <label className="text-xs font-bold text-slate-200 block mb-1.5 flex items-center justify-between">
              <span>What topic or subject do you want notes for?</span>
              <span className="text-[10px] text-purple-400 font-normal">e.g. Physics, Law, CS, Chemistry</span>
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Operating Systems: Deadlock & Virtual Memory"
              className="w-full bg-slate-950 border border-purple-900/60 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none shadow-inner"
            />
          </div>

          {/* Quick Suggestions Chips */}
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
              Popular Topics:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_AI_PROMPTS.slice(0, 5).map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setTopic(p)}
                  className="px-2.5 py-1 rounded-lg text-[10px] bg-slate-900 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-700 text-slate-300 transition"
                >
                  {p.split(':')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Units / Cards Count (Matches 2-8 sheets/page) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-200 block mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                <span>Divide into Units / Cards</span>
              </label>
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                {[2, 4, 6, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setUnitsCount(n)}
                    className={`flex-1 py-1.5 text-xs rounded font-bold transition ${
                      unitsCount === n
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {n} Cards
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-200 block mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                <span>Target Level</span>
              </label>
              <select
                value={examLevel}
                onChange={(e) => setExamLevel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
              >
                <option value="College / Semester Exam">College / Semester Exam</option>
                <option value="Competitive Exam (GATE / JEE / UPSC)">Competitive Exam (GATE / JEE / UPSC)</option>
                <option value="High School / Class 12 Boards">High School / Class 12 Boards</option>
                <option value="Quick Formula Cheat Sheet">Quick Formula Cheat Sheet</option>
              </select>
            </div>
          </div>

          {/* Gemini API Key Box */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-purple-900/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-purple-400" />
                <span>Google Gemini API Key</span>
                <span className="text-[10px] text-emerald-400 font-semibold px-1.5 py-0.2 rounded bg-emerald-950 border border-emerald-800">
                  FREE
                </span>
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-purple-400 hover:text-purple-300 underline flex items-center gap-1"
              >
                <span>Get free key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => handleSaveKey(e.target.value)}
                placeholder="AIzaSy... (Paste your free Gemini key here)"
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-3 pr-10 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-[10px] text-slate-500 leading-tight">
              🔒 Key is saved only in your local browser storage. No key? You can also click <strong>"Instant Smart Engine"</strong> below.
            </p>
          </div>

          {/* Error Message with One-Click Smart Fallback */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs space-y-2 animate-fade-in">
              <div className="flex items-start gap-2">
                <span className="font-bold text-rose-300">API Error:</span>
                <span className="flex-1 text-[11px] leading-relaxed text-rose-200">{errorMsg}</span>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-rose-900/60">
                <span className="text-[11px] text-rose-300">Generate notes right now without API key:</span>
                <button
                  type="button"
                  onClick={() => handleGenerate(true)}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition flex items-center gap-1.5 shadow"
                >
                  <Zap className="w-3.5 h-3.5 text-slate-950 fill-current" />
                  <span>Instant Smart Engine</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleGenerate(true)}
            disabled={isGenerating || !topic.trim()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Instant Smart Engine (No Key)</span>
          </button>

          <button
            type="button"
            onClick={() => handleGenerate(false)}
            disabled={isGenerating || !topic.trim()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-amber-500 hover:from-purple-500 hover:to-indigo-500 shadow-lg shadow-purple-600/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generating AI Notes...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate with Gemini AI</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
