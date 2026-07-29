import React from 'react';
import { X, Trash2, Clock, Sparkles, ChevronRight, Bookmark } from 'lucide-react';

export function SessionDrawer({
  isOpen,
  onClose,
  sessions = [],
  activeSessionId,
  onLoadSession,
  onDeleteSession
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
        
        <div>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Bookmark className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100 font-sans">Saved Sessions</h3>
                <p className="text-xs text-slate-400 font-mono">{sessions.length} recipes stored</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Session List */}
          {sessions.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-sm font-sans">No saved recipes yet.</p>
              <p className="text-slate-500 text-xs font-sans max-w-xs mx-auto">
                Generate a recipe and click "Save Session" to keep it here for later.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => {
                const isActive = session.id === activeSessionId;
                return (
                  <div
                    key={session.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isActive
                        ? 'bg-emerald-950/30 border-emerald-500/40'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div
                        onClick={() => {
                          onLoadSession(session);
                          onClose();
                        }}
                        className="flex-1 cursor-pointer space-y-1"
                      >
                        <h4 className="text-sm font-bold text-slate-100 font-sans hover:text-emerald-400 transition-colors">
                          {session.title}
                        </h4>
                        <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{session.savedAt}</span>
                        </div>
                        {session.prompt && (
                          <p className="text-xs text-slate-400 truncate max-w-xs font-sans italic">
                            "{session.prompt}"
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteSession(session.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors ml-2"
                        title="Delete Session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-500 font-mono">
            Saved locally in browser storage
          </p>
        </div>

      </div>
    </div>
  );
}
