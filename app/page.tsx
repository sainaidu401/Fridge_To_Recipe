"use client";

import React from "react";
import { Header } from "@/components/Header";
import { RecipeForm } from "@/components/RecipeForm";
import { IdleState } from "@/components/IdleState";
import { RecipeSkeleton } from "@/components/RecipeSkeleton";
import { ErrorCard } from "@/components/ErrorCard";
import { RecipeView } from "@/components/RecipeView";
import { useRecipeGenerator } from "@/hooks/useRecipeGenerator";
import { Terminal, ShieldCheck, CheckCircle2, Zap } from "lucide-react";

export default function Home() {
  const {
    status,
    recipeResult,
    errorState,
    lastIngredientsText,
    generateRecipe,
    retryLastRequest,
  } = useRecipeGenerator();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Intro Section */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 via-emerald-200 to-teal-400 bg-clip-text text-transparent">
            Fridge-to-Recipe AI Workspace
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            Turn available ingredients into chef-quality recipes with live serving scaling, step progress tracking, and race condition protection.
          </p>
        </div>

        {/* Recipe Search Input Form */}
        <RecipeForm
          onSubmit={generateRecipe}
          isLoading={status === "loading"}
        />

        {/* STAGE 4 DYNAMIC UI COMPONENT STATES */}
        {status === "idle" && (
          <IdleState onSelectSample={generateRecipe} />
        )}

        {status === "loading" && (
          <RecipeSkeleton />
        )}

        {status === "error" && errorState && (
          <ErrorCard
            errorState={errorState}
            onRetry={retryLastRequest}
            lastInput={lastIngredientsText}
          />
        )}

        {status === "success" && recipeResult && (
          <RecipeView
            recipe={recipeResult.recipe}
            isMock={recipeResult.isMock}
            message={recipeResult.message}
            rawJson={recipeResult.rawJson}
          />
        )}

        {/* Stage 4 Resilience Architecture Info Box */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3 text-xs text-slate-400">
          <div className="flex items-center justify-between font-semibold text-slate-300">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Stage 4 Resilience Architecture
            </span>
            <span className="text-[10px] bg-slate-800 text-teal-400 px-2 py-0.5 rounded border border-slate-700 font-mono">
              AbortController Guarded
            </span>
          </div>
          <p>
            Equipped with an <code className="text-emerald-300 font-mono">AbortController</code> pipeline. Triggering a new search automatically aborts any active inflight API call to prevent race condition state corruption. Features skeleton loaders, 44px touch target audits, and actionable retry recovery cards.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-500 border-t border-slate-800/80">
            <span className="flex items-center gap-1 text-slate-400">
              <Zap className="w-3.5 h-3.5 text-emerald-400" /> Inflight Request Cancellation
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> Stale Response Guarding
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> 44px Touch Target Audited
            </span>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        Fridge-to-Recipe Stage 4 &bull; Resilience & Failure Guard &bull; Next.js, Zod & AbortController
      </footer>
    </div>
  );
}
