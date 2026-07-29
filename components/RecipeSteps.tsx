"use client";

import React, { useState } from "react";
import { Step } from "@/lib/schemas";
import {
  ChefHat,
  CheckSquare,
  Square,
  CheckCircle2,
  Sparkles,
  RotateCcw,
} from "lucide-react";

interface RecipeStepsProps {
  steps: Step[];
}

export function RecipeSteps({ steps }: RecipeStepsProps) {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const totalSteps = steps.length;
  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPercentage = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;
  const isAllCompleted = completedCount === totalSteps && totalSteps > 0;

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  const handleMarkAllDone = () => {
    const allDone: Record<number, boolean> = {};
    steps.forEach((s) => {
      allDone[s.stepNumber] = true;
    });
    setCompletedSteps(allDone);
  };

  const handleReset = () => {
    setCompletedSteps({});
  };

  return (
    <div className="space-y-5">
      {/* Header & Progress Bar */}
      <div className="space-y-3 bg-slate-900/90 p-5 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Instruction Steps
              </h3>
              <p className="text-xs text-slate-400">
                {completedCount} of {totalSteps} completed ({progressPercentage}%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-800 transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Progress
              </button>
            )}
            {!isAllCompleted && (
              <button
                type="button"
                onClick={handleMarkAllDone}
                className="px-2.5 py-1.5 rounded-lg text-xs text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 font-semibold transition-colors flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark All Complete
              </button>
            )}
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Completion Congratulation Badge */}
        {isAllCompleted && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-bounce">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Bon Appétit! All preparation steps completed!</span>
          </div>
        )}
      </div>

      {/* Step Checklist Cards */}
      <ol className="space-y-3">
        {steps.map((step) => {
          const isDone = !!completedSteps[step.stepNumber];

          return (
            <li
              key={step.stepNumber}
              onClick={() => toggleStep(step.stepNumber)}
              className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-4 ${
                isDone
                  ? "bg-slate-950/40 border-slate-900 text-slate-500 line-through opacity-75"
                  : "bg-slate-900/80 border-slate-800 text-slate-200 hover:border-slate-700 shadow-md"
              }`}
            >
              <button type="button" className="mt-0.5 text-slate-400 shrink-0">
                {isDone ? (
                  <CheckSquare className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Square className="w-5 h-5 text-slate-500" />
                )}
              </button>

              <div className="space-y-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400 block">
                  Step {step.stepNumber}
                </span>
                <p className="text-sm sm:text-base leading-relaxed">
                  {step.instruction}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
