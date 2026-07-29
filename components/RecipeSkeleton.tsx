import React from "react";
import { Sparkles, Loader2 } from "lucide-react";

export function RecipeSkeleton() {
  return (
    <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-800 space-y-8 animate-pulse">
      {/* Banner Skeleton */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-800 shrink-0" />
          <div className="space-y-2">
            <div className="h-4 w-40 bg-slate-800 rounded" />
            <div className="h-3 w-64 bg-slate-800/60 rounded" />
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
          <span className="text-xs text-slate-400 font-mono">Parsing & Validating...</span>
        </div>
      </div>

      {/* Header Info Skeleton */}
      <div className="space-y-4">
        <div className="h-8 w-3/4 sm:w-1/2 bg-slate-800 rounded-lg" />
        <div className="h-4 w-full sm:w-5/6 bg-slate-800/60 rounded" />
        <div className="h-4 w-2/3 bg-slate-800/40 rounded" />

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="h-16 bg-slate-900/60 rounded-xl border border-slate-800" />
          <div className="h-16 bg-slate-900/60 rounded-xl border border-slate-800" />
          <div className="h-16 bg-slate-900/60 rounded-xl border border-slate-800" />
        </div>
      </div>

      {/* Servings Scaler Skeleton */}
      <div className="h-20 bg-slate-900/80 rounded-xl border border-slate-800" />

      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 border-t border-slate-800/80 pt-6">
        {/* Ingredients Column */}
        <div className="lg:col-span-2 space-y-3">
          <div className="h-5 w-32 bg-slate-800 rounded mb-4" />
          <div className="h-12 bg-slate-900/80 rounded-xl border border-slate-800" />
          <div className="h-12 bg-slate-900/80 rounded-xl border border-slate-800" />
          <div className="h-12 bg-slate-900/80 rounded-xl border border-slate-800" />
          <div className="h-12 bg-slate-900/80 rounded-xl border border-slate-800" />
        </div>

        {/* Steps Column */}
        <div className="lg:col-span-3 space-y-4">
          <div className="h-20 bg-slate-900/90 rounded-2xl border border-slate-800" />
          <div className="h-20 bg-slate-900/70 rounded-xl border border-slate-800" />
          <div className="h-20 bg-slate-900/70 rounded-xl border border-slate-800" />
          <div className="h-20 bg-slate-900/70 rounded-xl border border-slate-800" />
        </div>
      </div>
    </div>
  );
}
