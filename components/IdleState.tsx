"use client";

import React from "react";
import { Sparkles, Refrigerator, ArrowRight, Lightbulb } from "lucide-react";

interface IdleStateProps {
  onSelectSample: (ingredients: string) => void;
}

const SAMPLE_PROMPTS = [
  {
    title: "Classic Breakfast Skillet",
    ingredients: "3 eggs, half an onion, stale bread, butter, spinach",
  },
  {
    title: "Quick Fried Rice",
    ingredients: "leftover rice, garlic, soy sauce, 2 eggs, green onions",
  },
  {
    title: "Lemon Garlic Chicken",
    ingredients: "chicken breast, 3 cloves garlic, lemon, olive oil, rice",
  },
  {
    title: "Pantry Tomato Pasta",
    ingredients: "spaghetti, canned tomatoes, garlic, olive oil, parmesan",
  },
];

export function IdleState({ onSelectSample }: IdleStateProps) {
  return (
    <div className="glass-panel p-6 sm:p-10 rounded-2xl border border-slate-800 text-center space-y-6 animate-fadeIn relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Icon & Welcome Message */}
      <div className="space-y-3 relative">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
          <Refrigerator className="w-8 h-8" />
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
          Ready to turn leftover ingredients into a meal?
        </h3>
        <p className="text-slate-400 text-sm max-w-lg mx-auto">
          Type what you have in the fridge above, or pick one of these sample ingredient combos to test out the workspace:
        </p>
      </div>

      {/* Sample Prompt Cards (Min 44px Touch Targets) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto pt-2 text-left relative">
        {SAMPLE_PROMPTS.map((sample, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectSample(sample.ingredients)}
            className="min-h-[56px] p-4 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/40 transition-all flex items-start justify-between gap-3 group text-left shadow-sm active:scale-[0.99]"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                {sample.title}
              </span>
              <p className="text-xs text-slate-300 line-clamp-2">
                "{sample.ingredients}"
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 shrink-0 mt-1 transition-colors" />
          </button>
        ))}
      </div>
    </div>
  );
}
