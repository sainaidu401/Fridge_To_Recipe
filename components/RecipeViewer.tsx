"use client";

import React, { useState } from "react";
import { Recipe } from "@/lib/schemas";
import {
  Clock,
  Users,
  ChefHat,
  CheckSquare,
  Square,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Code2,
  Eye,
  CheckCircle2,
} from "lucide-react";

interface RecipeViewerProps {
  recipe: Recipe;
  isMock: boolean;
  message?: string;
  rawJson?: string;
}

export function RecipeViewer({ recipe, isMock, message, rawJson }: RecipeViewerProps) {
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<"visual" | "json">("visual");

  const toggleIngredient = (id: string) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-800 space-y-6 animate-fadeIn">
      {/* Pipeline Status Banner & Mode Selector */}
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
                {isMock ? "Stage 2 Mock Pipeline" : "Stage 2 Live AI Pipeline"}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" /> Zod Validated
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {message || "Output successfully parsed via JSON.parse and verified against RecipeSchema."}
            </p>
          </div>
        </div>

        {/* View Switcher (Visual vs Raw JSON Debug View) */}
        <div className="flex items-center p-1 rounded-lg bg-slate-950 border border-slate-800 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("visual")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "visual"
                ? "bg-emerald-500 text-slate-950 font-semibold shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Recipe View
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
            <Code2 className="w-3.5 h-3.5" /> Debug JSON
          </button>
        </div>
      </div>

      {/* TABS CONTENT */}
      {activeTab === "json" ? (
        /* STAGE 2 DEBUG RAW JSON VIEWER */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
              <Code2 className="w-4 h-4" /> Validated Zod Object (Recipe)
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Status: 200 OK &bull; Validated Schema</span>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto max-h-[500px] leading-relaxed shadow-inner">
            <code>{rawJson || JSON.stringify(recipe, null, 2)}</code>
          </pre>
        </div>
      ) : (
        /* VISUAL RECIPE CARD */
        <div className="space-y-8">
          {/* Recipe Title & Meta Header */}
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              {recipe.title}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {recipe.description}
            </p>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-3 pt-3">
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
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 flex items-center gap-3">
                <Users className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Servings</span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-200">{recipe.servings} people</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 border-t border-slate-800/80 pt-6">
            {/* Ingredients Section (Array of Objects) */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Structured Ingredients ({recipe.ingredients.length})
              </h3>
              <ul className="space-y-2">
                {recipe.ingredients.map((ing) => {
                  const isChecked = !!checkedIngredients[ing.id];
                  return (
                    <li
                      key={ing.id}
                      onClick={() => toggleIngredient(ing.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-2 text-sm ${
                        isChecked
                          ? "bg-slate-900/40 border-slate-800/60 text-slate-500 line-through"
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
                        <span className="font-medium">{ing.name}</span>
                      </div>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-950 text-emerald-400 border border-slate-800 shrink-0">
                        {ing.amount} {ing.unit}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Preparation Steps Section (Array of Objects) */}
            <div className="md:col-span-3 space-y-6">
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <ChefHat className="w-4 h-4 text-teal-400" />
                  Step-by-Step Instructions
                </h3>
                <ol className="space-y-3">
                  {recipe.steps.map((step) => (
                    <li
                      key={step.stepNumber}
                      className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex gap-4 text-sm text-slate-200"
                    >
                      <span className="flex items-center justify-center w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs shrink-0 border border-emerald-500/30">
                        {step.stepNumber}
                      </span>
                      <span className="leading-relaxed mt-0.5">{step.instruction}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Ingredient Swaps Section */}
              {recipe.ingredientSwaps && recipe.ingredientSwaps.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-teal-500/20 space-y-3">
                  <div className="flex items-center gap-2 text-teal-400 text-xs font-semibold uppercase tracking-wider">
                    <RefreshCw className="w-4 h-4" /> Culinary Substitutions & Swaps
                  </div>
                  <div className="space-y-2">
                    {recipe.ingredientSwaps.map((swap, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs space-y-1"
                      >
                        <div className="flex items-center gap-2 font-medium">
                          <span className="text-rose-400 line-through">{swap.original}</span>
                          <span className="text-slate-500">&rarr;</span>
                          <span className="text-emerald-400 font-semibold">{swap.substitute}</span>
                        </div>
                        {swap.note && <p className="text-slate-400 text-[11px]">{swap.note}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
