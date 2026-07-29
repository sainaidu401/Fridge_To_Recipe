import React from 'react';
import { ChefHat, Bookmark, Sparkles, AlertCircle } from 'lucide-react';

export function Navbar({ onOpenSessions, savedCount = 0, isMock = false }) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80 px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20">
            <ChefHat className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-white font-sans">
                Fridge<span className="text-emerald-400">2</span>Recipe
              </h1>
              <span className="text-[10px] uppercase font-mono font-semibold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                AI Studio
              </span>
            </div>
            <p className="text-xs text-slate-400">Turn raw ingredients into interactive cooking tools</p>
          </div>
        </div>

        {/* Status & Actions */}
        <div className="flex items-center space-x-3">
          {isMock && (
            <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Mock Engine Active</span>
            </div>
          )}

          <button
            onClick={onOpenSessions}
            className="relative flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-sm font-medium transition-all"
            title="Saved Recipes History"
          >
            <Bookmark className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Saved Sessions</span>
            {savedCount > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-500 text-slate-950">
                {savedCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
}
