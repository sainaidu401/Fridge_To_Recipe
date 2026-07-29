"use client";

import React from "react";
import { Users, Plus, Minus, RotateCcw } from "lucide-react";

interface ServingsScalerProps {
  baseServings: number;
  currentServings: number;
  onChange: (newServings: number) => void;
}

export function ServingsScaler({
  baseServings,
  currentServings,
  onChange,
}: ServingsScalerProps) {
  const isBase = currentServings === baseServings;

  const handleDecrement = () => {
    if (currentServings > 1) {
      onChange(currentServings - 1);
    }
  };

  const handleIncrement = () => {
    if (currentServings < 50) {
      onChange(currentServings + 1);
    }
  };

  const handleReset = () => {
    onChange(baseServings);
  };

  return (
    <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
      {/* Label & Active Scale Info */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              Serving Adjuster
            </span>
            {!isBase && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                Scaled {((currentServings / baseServings) * 100).toFixed(0)}%
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Base: {baseServings} {baseServings === 1 ? "person" : "people"}
          </p>
        </div>
      </div>

      {/* Adjuster Controls */}
      <div className="flex items-center gap-2">
        {!isBase && (
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-800 transition-colors text-xs flex items-center gap-1"
            title="Reset to base servings"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}

        <div className="flex items-center bg-slate-950 rounded-xl p-1 border border-slate-800 shadow-inner">
          <button
            type="button"
            onClick={handleDecrement}
            disabled={currentServings <= 1}
            className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-200 flex items-center justify-center transition-colors active:scale-95"
            aria-label="Decrease Servings"
          >
            <Minus className="w-4 h-4" />
          </button>

          <span className="w-12 text-center font-bold font-mono text-sm text-emerald-400">
            {currentServings}
          </span>

          <button
            type="button"
            onClick={handleIncrement}
            disabled={currentServings >= 50}
            className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-200 flex items-center justify-center transition-colors active:scale-95"
            aria-label="Increase Servings"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
