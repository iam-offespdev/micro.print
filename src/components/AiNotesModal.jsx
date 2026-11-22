import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Key,
  X,
  BookOpen,
  GraduationCap,
  Layers,
  Zap,
  ChevronDown,
  ClipboardPaste,
  FileText,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  generateRealMicroNotes,
  condenseRawTextToMicroCards,
  generateNotesWithCustomKey,
  POPULAR_AI_PROMPTS
} from '../utils/aiNotesGenerator.js';

export default function AiNotesModal({
  isOpen,
  onClose,
  onApplyGeneratedNotes,
  defaultSheetsPerPage = 4
}) {
  const [activeTab, setActiveTab] = useState('topic'); // 'topic' | 'paste'
  const [topic, setTopic] = useState('');
  const [rawText, setRawText] = useState('');
  const [unitsCount, setUnitsCount] = useState(defaultSheetsPerPage || 4);
  const [examLevel, setExamLevel] = useState('College / Semester Exam');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Optional custom API (DeepSeek / Gemini / Groq)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [apiProvider, setApiProvider] = useState('deepseek'); // 'deepseek' | 'gemini' | 'groq'

  useEffect(() => {
    const savedKey = localStorage.getItem('microprint_custom_key');
    if (savedKey) setApiKey(savedKey);
  }, []);

  useEffect(() => {
    if (defaultSheetsPerPage) setUnitsCount(defaultSheetsPerPage);
  }, [defaultSheetsPerPage]);

  if (!isOpen) return null;

  const handleSaveKey = (val) => {
    setApiKey(val);
    localStorage.setItem('microprint_custom_key', val);
  };

  const handleGenerate = async () => {
    setErrorMsg("");

    if (activeTab === 'topic' && !topic.trim()) {
      setErrorMsg("Please enter a subject or topic name.");
      return;
    }

    if (activeTab === 'paste' && !rawText.trim()) {
      setErrorMsg("Please paste your syllabus text or lecture notes.");
      return;
    }

    setIsGenerating(true);

    try {
      let result;

      if (activeTab === 'paste') {
        // Direct syllabus text condenser
        result = condenseRawTextToMicroCards(rawText, Number(unitsCount), topic.trim() || "Course Revision Notes");
      } else if (apiKey.trim()) {
        // Custom API (DeepSeek / Gemini / Groq)
        let endpoint = "https://api.deepseek.com/chat/completions";
        let model = "deepseek-chat";
        if (apiProvider === 'groq') {
          endpoint = "https://api.groq.com/openai/v1/chat/completions";
          model = "llama-3.3-70b-versatile";
        }
        result = await generateNotesWithCustomKey({
          topic,
          apiKey,
          endpoint,
          model,
          unitsCount: Number(unitsCount),
          targetExam: examLevel
        });
      } else {
        // High-Yield Academic Knowledge Engine
        result = generateRealMicroNotes(topic, Number(unitsCount), examLevel);
      }

      onApplyGeneratedNotes({
        title: topic.trim() || "Exam Revision Notes",
        subtitle: `${examLevel} • ${unitsCount} Micro Cards • Real Facts & Formulas`,
        content: result.content,
        unitsCount: Number(unitsCount)
      });

      onClose();
    } catch (err) {
      console.error("Notes generation error:", err);
      // Guarantee fallback
      const fallback = generateRealMicroNotes(topic || "Revision Notes", Number(unitsCount), examLevel);
      onApplyGeneratedNotes({
        title: topic.trim() || "Exam Revision Notes",
        subtitle: `${examLevel} • ${unitsCount} Micro Cards • Real Facts & Formulas`,
        content: fallback.content,
        unitsCount: Number(unitsCount)
      });
      onClose();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f172a] border border-purple-800/60 rounded-3xl max-w-xl w-full shadow-2xl shadow-purple-950/70 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-400 p-0.5 shadow-md">
              <div className="w-full h-full bg-[#0b0f19] rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-white">
                  Intelligent Notes & Cheat Sheet Engine
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Real Facts • No Garbage Text
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Generate high-yield formulas & definitions ready to print in micro cards
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 pt-4 pb-1 border-b border-slate-800/60 flex items-center gap-2 bg-slate-950/50">
          <button
            type="button"
            onClick={() => setActiveTab('topic')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'topic'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Generate from Topic</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'paste'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <ClipboardPaste className="w-3.5 h-3.5 text-indigo-400" />
            <span>Paste My Syllabus / Notes</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          
          {activeTab === 'topic' ? (
            <>
              {/* Topic Input */}
              <div>
                <label className="text-xs font-bold text-slate-200 block mb-1.5 flex items-center justify-between">
                  <span>Enter Subject or Topic Name</span>
                  <span className="text-[10px] text-emerald-400 font-semibold">Real Formulas & Exam Points</span>
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerate();
                  }}
                  placeholder="e.g. Operating Systems: Deadlock, Digital Logic K-Maps, Calculus, Physics"
                  className="w-full bg-slate-950 border border-purple-900/60 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none shadow-inner"
                  autoFocus
                />
              </div>

              {/* Quick Topic Suggestions */}
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                  Popular Exam Subjects (Instant Detailed Cards):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_AI_PROMPTS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTopic(p)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-slate-900 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-700 text-slate-300 transition cursor-pointer"
                    >
                      {p.split(':')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Paste Notes / Syllabus Tab */
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-200 block mb-1">
                  Notes Title / Course Code
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. CS301 Database Systems Midterm"
                  className="w-full bg-slate-950 border border-purple-900/60 focus:border-purple-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-200 block mb-1 flex items-center justify-between">
                  <span>Paste Raw Syllabus or Lecture Text</span>
                  <span className="text-[10px] text-indigo-400">Auto-cleans & formats into micro cards</span>
                </label>
                <textarea
                  rows={6}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste WhatsApp notes, textbook paragraphs, or syllabus bullet points here... The engine will automatically condense and arrange them across your micro cards."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none font-mono leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* Cards Count & Exam Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-xs font-bold text-slate-200 block mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                <span>Divide into Micro Cards</span>
              </label>
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                {[2, 4, 6, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setUnitsCount(n)}
                    className={`flex-1 py-1.5 text-xs rounded font-bold transition cursor-pointer ${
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

          {/* Optional Custom API Key (DeepSeek / Gemini / Groq) */}
          <div className="pt-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-[11px] text-slate-400 hover:text-purple-300 flex items-center gap-1 transition cursor-pointer"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
              <span>Optional: Connect Custom AI API (DeepSeek / Gemini / Groq)</span>
            </button>

            {showAdvanced && (
              <div className="mt-2.5 p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5 animate-fade-in">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300">Provider:</span>
                  <div className="flex gap-2">
                    {['deepseek', 'gemini', 'groq'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setApiProvider(p)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                          apiProvider === p
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => handleSaveKey(e.target.value)}
                    placeholder={`Paste ${apiProvider.toUpperCase()} API Key (Optional)`}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-3 pr-10 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500">
                  Leave empty to use the 100% free built-in academic knowledge engine.
                </p>
              </div>
            )}
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || (activeTab === 'topic' ? !topic.trim() : !rawText.trim())}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 hover:from-purple-500 hover:to-emerald-400 shadow-xl shadow-purple-600/30 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isGenerating ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Typesetting Micro Cards...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {activeTab === 'paste' ? 'Convert to Micro Cards & Print' : 'Generate Real Micro Notes ✨'}
                </span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
