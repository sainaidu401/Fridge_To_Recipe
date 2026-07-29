"use client";

import React from "react";
import { IngredientSwap } from "@/lib/schemas";
import { RefreshCw, CheckCircle2, ArrowRight } from "lucide-react";

interface IngredientSwapsProps {
  swaps: IngredientSwap[];
  activeSwaps: Record<string, string>; // original -> substitute
  onToggleSwap: (original: string, substitute: string) => void;
}

export function IngredientSwaps({
  swaps,
  activeSwaps,
  onToggleSwap,
}: IngredientSwapsProps) {
  if (!swaps || swaps.length === 0) return null;

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-teal-500/20 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-teal-400 font-semibold text-sm uppercase tracking-wider">
          <RefreshCw className="w-4 h-4" /> Culinary Substitutions & Swaps
        </div>
        <span className="text-xs text-slate-400">
          Click a swap to apply to ingredient list
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {swaps.map((swap, idx) => {
          const isActive = activeSwaps[swap.original] === swap.substitute;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onToggleSwap(swap.original, swap.substitute)}
              className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between space-y-2 group ${
                isActive
                  ? "bg-teal-950/60 border-teal-500/50 shadow-lg shadow-teal-500/10"
                  : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span
                    className={
                      isActive
                        ? "text-slate-400 line-through"
                        : "text-rose-400 line-through opacity-80"
                    }
                  >
                    {swap.original}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span className="text-emerald-400 font-bold text-sm">
                    {swap.substitute}
                  </span>
                </div>

                {isActive && (
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                )}
              </div>

              {swap.note && (
                <p className="text-[11px] text-slate-400 leading-snug">
                  {swap.note}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
