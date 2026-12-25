import React from 'react';
import { ArrowLeft, Lock, Save, Check } from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/catalog';
import type { ToolDefinition } from '../../types';

interface ToolShellProps {
  tool: ToolDefinition;
  relatedTools?: ToolDefinition[];
  onSelectTool?: (tool: ToolDefinition) => void;
  onBack: () => void;
  onSave?: () => void;
  saving?: boolean;
  savedNotice?: boolean;
  saveDisabled?: boolean;
  children: React.ReactNode;
}

export function ToolShell({
  tool,
  relatedTools = [],
  onSelectTool,
  onBack,
  onSave,
  saving = false,
  savedNotice = false,
  saveDisabled = false,
  children,
}: ToolShellProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
      <div className="no-print pb-5 border-b border-violet-100 dark:border-slate-800 mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All Tools
              </button>
              <span aria-hidden="true">/</span>
              <span>{CATEGORY_LABELS[tool.category]}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              {tool.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {tool.shortDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900 px-2.5 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>100% Free · Local Privacy</span>
            </div>
            {onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={saving || saveDisabled}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] hover:opacity-95 disabled:opacity-50 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : savedNotice ? 'Saved' : 'Save Draft'}
              </button>
            )}
          </div>
        </div>

        {/* Related Tools Category Quick-Menu */}
        {relatedTools.length > 1 && onSelectTool && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
              {CATEGORY_LABELS[tool.category]}:
            </span>
            {relatedTools.map((rt) => {
              const active = rt.id === tool.id;
              return (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => onSelectTool(rt)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                    active
                      ? 'bg-violet-700 text-white border-violet-700 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-violet-400 hover:text-violet-700'
                  }`}
                >
                  {rt.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {children}
    </div>
  );
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
