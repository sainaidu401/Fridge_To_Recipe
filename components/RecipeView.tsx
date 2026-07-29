"use client";

import React, { useState } from "react";
import { Recipe } from "@/lib/schemas";
import { formatQuantity } from "@/lib/utils";
import { ServingsScaler } from "@/components/ServingsScaler";
import { IngredientSwaps } from "@/components/IngredientSwaps";
import { RecipeSteps } from "@/components/RecipeSteps";
import {
  Clock,
  ChefHat,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Code2,
  Eye,
  CheckCircle2,
  CheckSquare,
  Square,
  RefreshCw,
} from "lucide-react";

interface RecipeViewProps {
  recipe: Recipe;
  isMock: boolean;
  message?: string;
  rawJson?: string;
}

export function RecipeView({
  recipe,
  isMock,
  message,
  rawJson,
}: RecipeViewProps) {
  const [currentServings, setCurrentServings] = useState<number>(recipe.servings);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [activeSwaps, setActiveSwaps] = useState<Record<string, string>>({}); // original -> substitute
  const [activeTab, setActiveTab] = useState<"workspace" | "json">("workspace");

  const scaleRatio = currentServings / recipe.servings;

  const toggleIngredientCheck = (id: string) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleToggleSwap = (original: string, substitute: string) => {
    setActiveSwaps((prev) => {
      const next = { ...prev };
      if (next[original] === substitute) {
        delete next[original];
      } else {
        next[original] = substitute;
      }
      return next;
    });
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-800 space-y-6 animate-fadeIn">
      {/* Pipeline Status Banner & Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
        <div className="flex items-center gap-3">
          {isMock ? (
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-100 text-sm">
                {isMock ? "Stage 3 Mock Pipeline" : "Stage 3 Live Pipeline"}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" /> Interactive Workspace
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {message || "Stateful cooking workspace with live serving scaler & ingredient swaps."}
            </p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center p-1 rounded-lg bg-slate-950 border border-slate-800 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("workspace")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "workspace"
                ? "bg-emerald-500 text-slate-950 font-semibold shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Workspace View
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("json")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "json"
                ? "bg-emerald-500 text-slate-950 font-semibold shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" /> Raw JSON
          </button>
        </div>
      </div>

      {activeTab === "json" ? (
        /* DEBUG JSON VIEWER TAB */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
              <Code2 className="w-4 h-4" /> Recipe Object Debugger
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Stage 3 Validated</span>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto max-h-[500px] leading-relaxed shadow-inner">
            <code>{rawJson || JSON.stringify(recipe, null, 2)}</code>
          </pre>
        </div>
      ) : (
        /* INTERACTIVE WORKSPACE DASHBOARD */
        <div className="space-y-8">
          {/* Recipe Title & Meta Stats */}
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              {recipe.title}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {recipe.description}
            </p>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 flex items-center gap-3">
                <Clock className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Prep Time</span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-200">{recipe.prepTime}</span>
                </div>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 flex items-center gap-3">
                <ChefHat className="w-5 h-5 text-teal-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Cook Time</span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-200">{recipe.cookTime}</span>
                </div>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 flex items-center gap-3 col-span-2 sm:col-span-1">
                <Sparkles className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Base Servings</span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-200">{recipe.servings} people</span>
                </div>
              </div>
            </div>
          </div>

          {/* Servings Scaler Control */}
          <ServingsScaler
            baseServings={recipe.servings}
            currentServings={currentServings}
            onChange={setCurrentServings}
          />

          {/* Interactive Ingredient Swaps Component */}
          {recipe.ingredientSwaps && recipe.ingredientSwaps.length > 0 && (
            <IngredientSwaps
              swaps={recipe.ingredientSwaps}
              activeSwaps={activeSwaps}
              onToggleSwap={handleToggleSwap}
            />
          )}

          {/* Ingredients & Steps Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 border-t border-slate-800/80 pt-6">
            {/* Ingredients Checklist Column */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Ingredients ({recipe.ingredients.length})
                </h3>
                {scaleRatio !== 1 && (
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Scaled x{scaleRatio.toFixed(2)}
                  </span>
                )}
              </div>

              <ul className="space-y-2">
                {recipe.ingredients.map((ing) => {
                  const isChecked = !!checkedIngredients[ing.id];
                  const activeSubstitute = activeSwaps[ing.name];
                  const displayName = activeSubstitute || ing.name;
                  const scaledAmount = ing.amount * scaleRatio;
                  const formattedQty = formatQuantity(scaledAmount);

                  return (
                    <li
                      key={ing.id}
                      onClick={() => toggleIngredientCheck(ing.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 text-sm ${
                        isChecked
                          ? "bg-slate-950/40 border-slate-900 text-slate-500 line-through"
                          : activeSubstitute
                          ? "bg-teal-950/40 border-teal-500/40 text-slate-100"
                          : "bg-slate-900/80 border-slate-800 text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <button type="button" className="text-slate-400 shrink-0">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-500" />
                          )}
                        </button>
                        <div className="space-y-0.5">
                          <span className="font-medium flex items-center gap-1.5">
                            {displayName}
                            {activeSubstitute && (
                              <span className="text-[9px] font-mono uppercase bg-teal-500/20 text-teal-300 px-1.5 py-0.2 rounded border border-teal-500/30 flex items-center gap-0.5">
                                <RefreshCw className="w-2.5 h-2.5" /> Swapped
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-950 text-emerald-400 border border-slate-800 shrink-0">
                        {formattedQty} {ing.unit}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Checkable Preparation Steps Column */}
            <div className="lg:col-span-3">
              <RecipeSteps steps={recipe.steps} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
