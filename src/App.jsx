import React, { useState } from 'react';
import { useRecipeAI } from './hooks/useRecipeAI';
import { Navbar } from './components/Navbar';
import { IngredientInput } from './components/IngredientInput';
import { RecipeViewer } from './components/RecipeViewer';
import { ErrorDisplay } from './components/ErrorDisplay';
import { SessionDrawer } from './components/SessionDrawer';
import { Sparkles, Utensils, AlertTriangle, ShieldCheck, Flame, RefreshCw } from 'lucide-react';

export default function App() {
  const {
    recipe,
    loading,
    refining,
    error,
    warnings,
    lastPrompt,
    isMock,
    servingMultiplier,
    setServingMultiplier,
    checkedSteps,
    toggleStep,
    activeSwaps,
    toggleSwap,
    generateRecipe,
    refineRecipe,
    retryLast,
    sessions,
    activeSessionId,
    saveCurrentSession,
    loadSession,
    deleteSession
  } = useRecipeAI();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isCurrentSaved = sessions.some((s) => s.id === activeSessionId || (recipe && s.title === recipe.title));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Navbar */}
      <Navbar
        onOpenSessions={() => setIsDrawerOpen(true)}
        savedCount={sessions.length}
        isMock={isMock}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 lg:px-8 py-8 space-y-8">
        
        {/* Ingredient Input Prompt Section */}
        <section>
          <IngredientInput
            onGenerate={generateRecipe}
            loading={loading}
            currentPrompt={lastPrompt}
          />
        </section>

        {/* Loading State Spinner / Skeleton */}
        {loading && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center space-y-4 animate-pulse">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-3.5 mx-auto text-slate-950 shadow-xl shadow-emerald-500/20 animate-spin">
              <RefreshCw className="w-full h-full stroke-[2.5]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-200 font-sans">
                Structuring Culinary Data...
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto font-mono">
                Extracting ingredients, computing prep times, generating substitutions, and building polymorphic blocks.
              </p>
            </div>
          </div>
        )}

        {/* Error State Component */}
        {!loading && error && (
          <ErrorDisplay error={error} onRetry={retryLast} />
        )}

        {/* Recipe Viewer Component */}
        {!loading && recipe && !error && (
          <RecipeViewer
            recipe={recipe}
            servingMultiplier={servingMultiplier}
            setServingMultiplier={setServingMultiplier}
            checkedSteps={checkedSteps}
            toggleStep={toggleStep}
            activeSwaps={activeSwaps}
            toggleSwap={toggleSwap}
            onRefine={refineRecipe}
            refining={refining}
            onSaveSession={saveCurrentSession}
            isSaved={isCurrentSaved}
            warnings={warnings}
          />
        )}

        {/* Empty State Welcome Callout */}
        {!loading && !recipe && !error && (
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 sm:p-12 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-emerald-400 shadow-inner">
              <Utensils className="w-8 h-8" />
            </div>

            <div className="max-w-lg mx-auto space-y-2">
              <h3 className="text-xl font-extrabold text-slate-200 font-sans">
                Empty Kitchen Canvas
              </h3>
              <p className="text-slate-400 text-sm font-sans leading-relaxed">
                Type what's sitting in your fridge above or click one of the quick presets to synthesize your custom interactive recipe tool.
              </p>
            </div>

            {/* Feature Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto text-left pt-4">
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-emerald-400 font-bold text-xs font-mono block">1. Structured Output</span>
                <p className="text-xs text-slate-400">Strict JSON validation ensures zero raw unparsed text clutter.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-teal-400 font-bold text-xs font-mono block">2. Fault Tolerant</span>
                <p className="text-xs text-slate-400">Zod schema guard handles malformed AI output without app crashes.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-indigo-400 font-bold text-xs font-mono block">3. Interactive UI</span>
                <p className="text-xs text-slate-400">Scalable servings, step checklists, ingredient swaps & blocks.</p>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 px-4 text-center text-xs text-slate-500 font-mono">
        <p>Frontend Internship Assignment — Fridge-to-Recipe AI Application</p>
      </footer>

      {/* Saved Sessions Drawer */}
      <SessionDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onLoadSession={loadSession}
        onDeleteSession={deleteSession}
      />

    </div>
  );
}
