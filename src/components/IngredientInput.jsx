import React, { useState } from 'react';
import { Sparkles, RefreshCw, AlertTriangle, Play, Flame } from 'lucide-react';

const PRESETS = [
  "2 eggs, half an onion, leftover rice, soy sauce",
  "Chicken breast, garlic, spinach, olive oil, lemon",
  "Firm tofu, broccoli, soy sauce, sesame oil, chili flakes",
  "Pasta, cherry tomatoes, garlic, parmesan, fresh basil"
];

export function IngredientInput({ onGenerate, loading, currentPrompt }) {
  const [input, setInput] = useState(currentPrompt || '');
  const [showFailureSim, setShowFailureSim] = useState(false);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (input.trim() && !loading) {
      onGenerate(input);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSubmit();
    }
  };

  const runPreset = (text) => {
    setInput(text);
    onGenerate(text);
  };

  const handleSimulate = (errorType) => {
    const activeText = input.trim() || 'Simulated Test Ingredients';
    onGenerate(activeText, errorType);
  };

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl backdrop-blur-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Label & Header */}
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>List your available ingredients or cravings</span>
          </label>
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">
            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">Ctrl + Enter</kbd>
          </span>
        </div>

        {/* Input Textarea */}
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. 2 eggs, wilted spinach, half a red onion, leftover jasmine rice, soy sauce..."
            rows={3}
            className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-xl p-4 text-slate-100 placeholder-slate-500 text-sm md:text-base resize-none outline-none transition-all font-sans"
          />

          <div className="absolute right-3 bottom-3 flex items-center space-x-2">
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <span>Create Recipe</span>
                  <Sparkles className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preset Badges */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-400 font-medium mr-1">Quick presets:</span>
          {PRESETS.map((preset, i) => (
            <button
              key={i}
              type="button"
              onClick={() => runPreset(preset)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60 transition-colors text-left truncate max-w-[220px]"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Failure Simulation Drawer Toggle */}
        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowFailureSim(!showFailureSim)}
            className="text-xs font-mono text-amber-400/90 hover:text-amber-300 flex items-center space-x-1.5 transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{showFailureSim ? 'Hide Failure Test Sandbox' : 'Test AI Failure Modes (Assignment Grading Tool)'}</span>
          </button>
        </div>

        {/* Failure Test Controls */}
        {showFailureSim && (
          <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-3 font-sans animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                Simulate AI Failure & Edge Cases
              </span>
              <span className="text-[11px] text-slate-400">Verifies schema repair & error UI handling</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleSimulate('malformed')}
                className="px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-mono font-medium transition-all text-left"
              >
                1. Malformed JSON
              </button>
              <button
                type="button"
                onClick={() => handleSimulate('wrong_shape')}
                className="px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-mono font-medium transition-all text-left"
              >
                2. Invalid Schema
              </button>
              <button
                type="button"
                onClick={() => handleSimulate('server_500')}
                className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-mono font-medium transition-all text-left"
              >
                3. Server 500
              </button>
              <button
                type="button"
                onClick={() => handleSimulate('timeout')}
                className="px-3 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-mono font-medium transition-all text-left"
              >
                4. Timeout (12s)
              </button>
            </div>
          </div>
        )}

      </form>
    </div>
  );
}
