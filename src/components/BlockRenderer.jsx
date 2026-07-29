import React, { useState } from 'react';
import { Lightbulb, CheckSquare, Activity, Flame, ShieldAlert, Award } from 'lucide-react';

export function BlockRenderer({ block }) {
  if (!block || !block.type) return null;

  switch (block.type) {
    case 'card':
      return (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
          <div className="flex items-center space-x-2 mb-2 text-emerald-400 font-semibold text-sm uppercase tracking-wide font-mono">
            <Award className="w-4 h-4" />
            <span>{block.title || 'Note'}</span>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed font-sans">
            {block.content}
          </p>
        </div>
      );

    case 'nutrition_chart':
      return (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center space-x-2 mb-4 text-teal-400 font-semibold text-sm uppercase tracking-wide font-mono">
            <Activity className="w-4 h-4" />
            <span>Nutritional Estimate (Per Serving)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl text-center">
              <span className="text-xs text-slate-400 font-medium block">Calories</span>
              <span className="text-xl font-bold text-emerald-400 font-mono">{block.calories || 380}</span>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl text-center">
              <span className="text-xs text-slate-400 font-medium block">Protein</span>
              <span className="text-xl font-bold text-teal-400 font-mono">{block.protein || '24g'}</span>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl text-center">
              <span className="text-xs text-slate-400 font-medium block">Carbs</span>
              <span className="text-xl font-bold text-amber-400 font-mono">{block.carbs || '30g'}</span>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl text-center">
              <span className="text-xs text-slate-400 font-medium block">Fat</span>
              <span className="text-xl font-bold text-purple-400 font-mono">{block.fat || '14g'}</span>
            </div>
          </div>
        </div>
      );

    case 'checklist':
      return <InteractiveChecklistBlock block={block} />;

    case 'chef_tips':
      return (
        <div className="bg-amber-950/20 border border-amber-500/20 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center space-x-2 mb-3 text-amber-400 font-semibold text-sm uppercase tracking-wide font-mono">
            <Lightbulb className="w-4 h-4" />
            <span>Pro Chef Secrets & Warnings</span>
          </div>
          <ul className="space-y-2">
            {(block.tips || []).map((tip, idx) => (
              <li key={idx} className="flex items-start space-x-2.5 text-slate-300 text-sm">
                <span className="text-amber-400 font-bold font-mono">▸</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    default:
      return null;
  }
}

function InteractiveChecklistBlock({ block }) {
  const [checkedItems, setCheckedItems] = useState(new Set());

  const toggleItem = (idx) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const items = block.items || [];

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-sm uppercase tracking-wide font-mono">
          <CheckSquare className="w-4 h-4" />
          <span>{block.title || 'Equipment & Prep Checklist'}</span>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {checkedItems.size} / {items.length} Ready
        </span>
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => {
          const isDone = checkedItems.has(idx);
          return (
            <label
              key={idx}
              onClick={() => toggleItem(idx)}
              className={`flex items-center space-x-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                isDone
                  ? 'bg-indigo-950/30 border-indigo-500/30 text-slate-400 line-through'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-200'
              }`}
            >
              <input
                type="checkbox"
                checked={isDone}
                onChange={() => {}}
                className="w-4 h-4 rounded text-indigo-500 focus:ring-indigo-500/20 bg-slate-900 border-slate-700"
              />
              <span className="text-sm font-sans">{item}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
