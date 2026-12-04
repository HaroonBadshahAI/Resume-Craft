import React from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastViewport: React.FC = () => {
  const toasts = useResumeStore((s) => s.toasts);
  const dismissToast = useResumeStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-xl shadow-lg p-3.5 flex items-start gap-3 transition-all"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-[#E03131] dark:text-[#FF6B6B] shrink-0 mt-0.5" />
          )}
          {toast.type === 'info' && (
            <Info className="w-4 h-4 text-[#3B5BDB] dark:text-[#748FFC] shrink-0 mt-0.5" />
          )}

          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">{toast.title}</div>
            {toast.description && (
              <div className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 leading-snug">
                {toast.description}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
