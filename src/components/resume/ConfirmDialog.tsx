import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] shadow-xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl shrink-0 ${
                confirmVariant === 'danger'
                  ? 'bg-red-50 dark:bg-red-950/50 text-[#E03131] dark:text-[#FF6B6B]'
                  : 'bg-indigo-50 dark:bg-indigo-950/50 text-[#3B5BDB] dark:text-[#748FFC]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 id="confirm-dialog-title" className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {title}
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-1 leading-relaxed">{description}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1.5 text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200 dark:hover:bg-[#243049] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              confirmVariant === 'danger'
                ? 'bg-[#E03131] hover:bg-red-700 text-white dark:bg-[#FF6B6B] dark:text-[#0B1020]'
                : 'bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
