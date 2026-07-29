import React, { useState } from 'react';
import { AlertCircle, RefreshCw, Code, ShieldAlert, ArrowLeft } from 'lucide-react';

export function ErrorDisplay({ error, onRetry }) {
  const [showRaw, setShowRaw] = useState(false);

  if (!error) return null;

  const getErrorMeta = () => {
    switch (error.type) {
      case 'MALFORMED_JSON':
        return {
          title: 'AI Output Syntax Exception',
          badge: 'Malformed JSON',
          description: 'The AI model returned text that did not conform to valid JSON formatting. Our parser caught the error before it reached the UI renderer.',
          color: 'border-amber-500/40 bg-amber-950/20 text-amber-300'
        };
      case 'INVALID_SHAPE':
        return {
          title: 'Recipe Schema Mismatch',
          badge: 'Schema Invalid',
          description: 'The AI model generated JSON, but it was missing required recipe structural fields (e.g., ingredients or instructions array).',
          color: 'border-purple-500/40 bg-purple-950/20 text-purple-300'
        };
      case 'EMPTY_OUTPUT':
        return {
          title: 'Empty Payload Received',
          badge: 'Empty Response',
          description: 'The LLM API responded with an empty or blank string.',
          color: 'border-blue-500/40 bg-blue-950/20 text-blue-300'
        };
      case 'NETWORK_ERROR':
      case 'SERVER_500':
        return {
          title: 'Backend Proxy Exception',
          badge: 'HTTP / API Failure',
          description: error.message || 'The server proxy encountered an error connecting to the AI microservice.',
          color: 'border-red-500/40 bg-red-950/20 text-red-300'
        };
      default:
        return {
          title: 'Generation Failure',
          badge: 'System Notice',
          description: error.message || 'An unexpected error occurred while constructing your recipe.',
          color: 'border-slate-700 bg-slate-900 text-slate-300'
        };
    }
  };

  const meta = getErrorMeta();

  return (
    <div className={`rounded-2xl border p-6 shadow-2xl backdrop-blur-xl space-y-4 font-sans ${meta.color}`}>
      
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-amber-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-100">{meta.title}</h3>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-slate-800">
                {meta.badge}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">{meta.description}</p>
          </div>
        </div>
      </div>

      {/* Raw Payload Collapsible */}
      {error.rawSnippet && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowRaw(!showRaw)}
            className="text-xs font-mono text-slate-400 hover:text-slate-200 flex items-center space-x-1.5 transition-colors"
          >
            <Code className="w-3.5 h-3.5" />
            <span>{showRaw ? 'Hide Raw Payload Snippet' : 'Inspect Raw AI Output Payload'}</span>
          </button>
          
          {showRaw && (
            <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-300/90 font-mono text-xs overflow-x-auto max-h-48 scrollbar-thin">
              {error.rawSnippet}
            </pre>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center space-x-3 pt-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-lg transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Request</span>
          </button>
        )}
      </div>

    </div>
  );
}
