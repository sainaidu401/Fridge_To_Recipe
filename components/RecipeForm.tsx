"use client";

import React, { useState } from "react";
import { Sparkles, Loader2, PlusCircle, Trash2, CookingPot } from "lucide-react";

interface RecipeFormProps {
  onSubmit: (ingredientsText: string) => void;
  isLoading: boolean;
}

const SAMPLE_PRESETS = [
  "2 eggs, spinach, cheddar cheese, butter",
  "chicken breast, garlic, olive oil, lemon, rice",
  "tomatoes, pasta, garlic, basil, parmesan",
  "bell pepper, onion, black beans, tortilla, cumin",
];

export function RecipeForm({ onSubmit, isLoading }: RecipeFormProps) {
  const [ingredientsText, setIngredientsText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!ingredientsText.trim()) {
      setValidationError("Please list at least one ingredient in your fridge.");
      return;
    }

    if (ingredientsText.trim().length < 2) {
      setValidationError("Ingredient list is too short.");
      return;
    }

    setValidationError(null);
    onSubmit(ingredientsText.trim());
  };

  const handleSelectPreset = (preset: string) => {
    setIngredientsText(preset);
    setValidationError(null);
  };

  const handleClear = () => {
    setIngredientsText("");
    setValidationError(null);
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-2xl relative overflow-hidden border border-slate-800">
      {/* Decorative ambient background blur */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="space-y-5 relative">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ingredients-input"
            className="block text-sm font-semibold text-slate-200 flex items-center gap-2"
          >
            <CookingPot className="w-4 h-4 text-emerald-400" />
            What ingredients do you have?
          </label>
          {ingredientsText && (
            <button
              type="button"
              onClick={handleClear}
              disabled={isLoading}
              className="min-h-[44px] px-3 text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        <div>
          <textarea
            id="ingredients-input"
            rows={4}
            value={ingredientsText}
            onChange={(e) => {
              setIngredientsText(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="e.g. 2 eggs, leftover roasted chicken, garlic, half a tomato, spinach, olive oil..."
            className="w-full px-4 py-3 rounded-xl glass-input text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm sm:text-base resize-none"
            disabled={isLoading}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>Separate ingredients with commas or line breaks</span>
            <span>{ingredientsText.length}/1000</span>
          </div>
        </div>

        {/* Validation error display */}
        {validationError && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium animate-fadeIn">
            {validationError}
          </div>
        )}

        {/* Quick Sample Presets (Audited for 44px min touch target) */}
        <div>
          <span className="text-xs font-medium text-slate-400 block mb-2">
            Or pick a quick sample ingredient set:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PRESETS.map((preset, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                disabled={isLoading}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-300 hover:text-emerald-300 border border-slate-700/60 transition-all flex items-center gap-1.5 active:scale-95"
              >
                <PlusCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate max-w-[200px]">{preset}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Primary Action Button (Audited 48px touch target) */}
        <button
          type="submit"
          disabled={isLoading || !ingredientsText.trim()}
          className="w-full min-h-[48px] py-3.5 px-6 rounded-xl font-semibold text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 hover:from-emerald-300 hover:to-teal-300 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating Recipe via Server API...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 fill-slate-950" />
              <span>Generate Recipe</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
