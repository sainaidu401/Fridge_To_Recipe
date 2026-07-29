import React from 'react';
import { Clock, Users, Flame, CheckCircle2, RefreshCw, BookmarkCheck, ArrowRightLeft, Sparkles, Check } from 'lucide-react';
import { BlockRenderer } from './BlockRenderer';
import { RefinementBar } from './RefinementBar';

export function RecipeViewer({
  recipe,
  servingMultiplier,
  setServingMultiplier,
  checkedSteps,
  toggleStep,
  activeSwaps,
  toggleSwap,
  onRefine,
  refining,
  onSaveSession,
  isSaved,
  warnings = []
}) {
  if (!recipe) return null;

  const baseServings = recipe.servings || 2;
  const scaledServings = Math.max(1, Math.round(baseServings * servingMultiplier));

  // Compute step progress
  const totalSteps = recipe.instructions?.length || 0;
  const completedCount = checkedSteps.size;
  const progressPercent = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  return (
    <div className="w-full space-y-6 animate-fadeIn">

      {/* Warnings Bar if auto-repaired */}
      {warnings.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-center justify-between">
          <span>⚠️ AI JSON output contained minor schema issues. Auto-repaired by frontend schema guard.</span>
        </div>
      )}

      {/* Main Recipe Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header & Save Action */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {(recipe.dietaryBadges || []).map((badge, idx) => (
                <span key={idx} className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {badge}
                </span>
              ))}
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                {recipe.difficulty || 'Medium'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
              {recipe.title}
            </h2>
            {recipe.subtitle && (
              <p className="text-slate-400 text-sm mt-1.5 font-sans leading-relaxed max-w-2xl">
                {recipe.subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onSaveSession}
            disabled={isSaved}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl border text-xs font-bold font-sans transition-all shrink-0 ${
              isSaved
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 shadow-md'
            }`}
          >
            <BookmarkCheck className={`w-4 h-4 ${isSaved ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span>{isSaved ? 'Recipe Saved' : 'Save Session'}</span>
          </button>
        </div>

        {/* Quick Meta Stats Row & Servings Scaler */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 mb-8 relative z-10">
          
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] uppercase font-mono text-slate-400 block">Total Time</span>
              <span className="text-sm font-bold text-slate-200 font-mono">
                {(recipe.prepTimeMinutes || 15) + (recipe.cookTimeMinutes || 20)} Mins
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] uppercase font-mono text-slate-400 block">Prep / Cook</span>
              <span className="text-sm font-bold text-slate-200 font-mono">
                {recipe.prepTimeMinutes || 15}m prep • {recipe.cookTimeMinutes || 20}m cook
              </span>
            </div>
          </div>

          {/* Servings Scaler Tool */}
          <div className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-end space-x-3 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-slate-400 font-mono font-medium">Servings:</span>
            </div>

            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setServingMultiplier(Math.max(0.5, servingMultiplier - 0.5))}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
                title="Decrease Servings"
              >
                -
              </button>
              <span className="px-3 font-mono font-bold text-xs text-emerald-400">
                {scaledServings}
              </span>
              <button
                type="button"
                onClick={() => setServingMultiplier(servingMultiplier + 0.5)}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
                title="Increase Servings"
              >
                +
              </button>
            </div>
          </div>

        </div>

        {/* Two-Column Grid: Ingredients & Interactive Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
          
          {/* Ingredients Section (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-100 font-sans flex items-center space-x-2">
                <span>Ingredients</span>
                <span className="text-xs font-mono text-slate-400 font-normal">
                  ({recipe.ingredients?.length || 0} items)
                </span>
              </h3>
              {servingMultiplier !== 1 && (
                <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Scaled {servingMultiplier}x
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {(recipe.ingredients || []).map((ing) => {
                const scaledAmount = typeof ing.amount === 'number'
                  ? Math.round(ing.amount * servingMultiplier * 10) / 10
                  : ing.amount;

                const activeSwap = activeSwaps[ing.id];

                return (
                  <div
                    key={ing.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      activeSwap
                        ? 'bg-amber-950/20 border-amber-500/30'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-semibold text-slate-200 font-sans">
                            {activeSwap ? activeSwap.name : ing.name}
                          </span>
                          {activeSwap && (
                            <span className="text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              Swapped
                            </span>
                          )}
                        </div>
                        
                        <span className="text-xs font-mono font-bold text-emerald-400 block mt-0.5">
                          {activeSwap ? activeSwap.ratio || scaledAmount : `${scaledAmount} ${ing.unit}`}
                        </span>

                        {activeSwap?.note && (
                          <p className="text-[11px] text-amber-300/80 mt-1 italic font-sans">
                            💡 {activeSwap.note}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Available Swaps Badges */}
                    {ing.swaps && ing.swaps.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
                          <ArrowRightLeft className="w-3 h-3 text-slate-400" />
                          <span>Swaps:</span>
                        </span>
                        {ing.swaps.map((swap, sIdx) => {
                          const isCurrentSwap = activeSwap?.name === swap.name;
                          return (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => toggleSwap(ing.id, swap)}
                              className={`text-[11px] font-sans px-2.5 py-0.5 rounded-lg border transition-all ${
                                isCurrentSwap
                                  ? 'bg-amber-500 text-slate-950 font-bold border-amber-400'
                                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                              }`}
                            >
                              {isCurrentSwap ? `Revert to ${ing.name}` : `Use ${swap.name}`}
                            </button>
                          );
                        })}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Cooking Guide Steps (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-100 font-sans flex items-center space-x-2">
                <span>Cooking Steps</span>
                <span className="text-xs font-mono text-emerald-400">
                  {completedCount} / {totalSteps} Done
                </span>
              </h3>
            </div>

            {/* Step Progress Bar */}
            <div className="w-full bg-slate-950 border border-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Instruction Step Cards */}
            <div className="space-y-3">
              {(recipe.instructions || []).map((inst) => {
                const isChecked = checkedSteps.has(inst.stepNumber);
                return (
                  <div
                    key={inst.stepNumber}
                    onClick={() => toggleStep(inst.stepNumber)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-300'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-100'
                    }`}
                  >
                    <div className="flex items-start space-x-3.5">
                      <button
                        type="button"
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 mt-0.5 transition-all ${
                          isChecked
                            ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold'
                            : 'bg-slate-900 border-slate-700 text-transparent hover:border-slate-500'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </button>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold uppercase text-emerald-400 tracking-wide">
                            Step {inst.stepNumber}
                          </span>
                          {inst.durationMinutes && (
                            <span className="text-xs font-mono text-slate-400">
                              ~{inst.durationMinutes} mins
                            </span>
                          )}
                        </div>

                        <p className={`text-sm leading-relaxed font-sans ${isChecked ? 'line-through text-slate-400' : ''}`}>
                          {inst.text}
                        </p>

                        {inst.tip && (
                          <div className="mt-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 text-xs text-amber-300/90 font-sans">
                            💡 <span className="font-semibold">Chef Tip:</span> {inst.tip}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>

        {/* Polymorphic UI Blocks Container */}
        {recipe.blocks && recipe.blocks.length > 0 && (
          <div className="mt-10 pt-8 border-t border-slate-800/80 space-y-4">
            <h3 className="text-md font-bold text-slate-200 uppercase tracking-wider font-mono text-xs">
              Structured Block Components
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recipe.blocks.map((block, idx) => (
                <BlockRenderer key={idx} block={block} />
              ))}
            </div>
          </div>
        )}

        {/* Refinement Iteration Loop Bar */}
        <div className="mt-10 pt-6 border-t border-slate-800">
          <RefinementBar onRefine={onRefine} refining={refining} />
        </div>

      </div>
    </div>
  );
}
