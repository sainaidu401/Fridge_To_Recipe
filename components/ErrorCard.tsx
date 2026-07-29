"use client";

import React, { useState } from "react";
import { ErrorState } from "@/hooks/useRecipeGenerator";
import {
  AlertTriangle,
  AlertCircle,
  RotateCcw,
  Code2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";

interface ErrorCardProps {
  errorState: ErrorState;
  onRetry: () => void;
  lastInput?: string;
}

export function ErrorCard({ errorState, onRetry, lastInput }: ErrorCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const isMalformed = errorState.status === 422 || errorState.code === "MALFORMED_AI_OUTPUT";
  const hasDetails = errorState.details !== undefined && errorState.details !== null;
  const hasRawOutput = typeof errorState.rawOutput === "string" && errorState.rawOutput.length > 0;
  const canShowTechnicalDetails = hasDetails || hasRawOutput;

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-2xl border border-rose-500/30 bg-rose-950/20 space-y-5 animate-fadeIn">
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 shrink-0">
          {isMalformed ? (
            <AlertTriangle className="w-6 h-6 text-amber-400" />
          ) : (
            <AlertCircle className="w-6 h-6 text-rose-400" />
          )}
        </div>

        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100">
              {isMalformed ? "Unable to Parse AI Recipe" : "Generation Request Failed"}
            </h3>
            {errorState.status && (
              <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                HTTP {errorState.status}
              </span>
            )}
            {errorState.code && (
              <span className="px-2.5 py-0.5 rounded text-xs font-mono font-semibold bg-slate-900 text-slate-300 border border-slate-800">
                {errorState.code}
              </span>
            )}
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {errorState.error ||
              "An unexpected error occurred while communicating with the recipe generation service."}
          </p>

          {lastInput && (
            <p className="text-xs text-slate-400">
              Last attempted input: <code className="text-slate-200 font-mono bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">"{lastInput}"</code>
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
        {/* Retry Button (Min 44px touch target) */}
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[44px] px-6 py-2.5 rounded-xl font-semibold text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 active:scale-[0.99] transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try Again (Retry)</span>
        </button>

        {/* Developer Technical Details Toggle */}
        {canShowTechnicalDetails && (
          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800 flex items-center gap-1.5 transition-colors"
          >
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span>{showDetails ? "Hide Technical Details" : "Show Technical Details"}</span>
            {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Expandable Technical Details */}
      {showDetails && canShowTechnicalDetails && (
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs animate-fadeIn">
          {hasDetails && (
            <div className="space-y-1">
              <span className="text-amber-400 font-semibold block">Validation Breakdown:</span>
              <pre className="text-slate-300 overflow-x-auto text-[11px] p-2 rounded bg-slate-900 border border-slate-800">
                {JSON.stringify(errorState.details, null, 2)}
              </pre>
            </div>
          )}

          {hasRawOutput && (
            <div className="space-y-1">
              <span className="text-rose-400 font-semibold block">Raw Model Output:</span>
              <pre className="text-slate-400 overflow-x-auto text-[11px] max-h-48 p-2 rounded bg-slate-900 border border-slate-800">
                {errorState.rawOutput}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
