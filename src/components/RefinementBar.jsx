import React, { useState } from 'react';
import { Sliders, RefreshCw, Send, Flame, Leaf, Zap, ShieldAlert } from 'lucide-react';

const QUICK_ACTIONS = [
  { label: 'Make it Spicy', prompt: 'Make the flavor profile spicy with chili flakes or hot sauce', icon: Flame },
  { label: 'Make it Vegan', prompt: 'Substitute any animal products with vegan alternatives', icon: Leaf },
  { label: '15-Min Rush', prompt: 'Simplify instructions for a fast 15-minute quick cook', icon: Zap },
  { label: 'Low Carb', prompt: 'Reduce high-carb ingredients and boost healthy fats/veggies' }
];

export function RefinementBar({ onRefine, refining }) {
  const [customText, setCustomText] = useState('');

  const handleRefineSubmit = (e) => {
    e?.preventDefault();
    if (customText.trim() && !refining) {
      onRefine(customText);
      setCustomText('');
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider font-mono">
          <Sliders className="w-4 h-4" />
          <span>Refine & Adapt Recipe (AI Iteration Loop)</span>
        </div>
        {refining && (
          <span className="text-xs text-emerald-400 font-mono flex items-center space-x-1.5 animate-pulse">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Adapting recipe...</span>
          </span>
        )}
      </div>

      {/* Quick Action Badges */}
      <div className="flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((action, i) => {
          const Icon = action.icon;
          return (
            <button
              key={i}
              type="button"
              disabled={refining}
              onClick={() => onRefine(action.prompt)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-xs font-medium text-slate-300 transition-all disabled:opacity-50"
            >
              {Icon && <Icon className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{action.label}</span>
            </button>
          );
        })}
      </div>

      {/* Custom Refinement Input */}
      <form onSubmit={handleRefineSubmit} className="flex items-center space-x-2 pt-1">
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          disabled={refining}
          placeholder="Custom edit, e.g. 'Use coconut oil instead of butter' or 'Make it kid friendly'..."
          className="flex-1 bg-slate-950/90 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs md:text-sm text-slate-200 placeholder-slate-500 outline-none transition-all"
        />
        <button
          type="submit"
          disabled={refining || !customText.trim()}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <span>Apply</span>
          <Send className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
}
