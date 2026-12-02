import React, { useEffect, useRef } from 'react';
import { AlertTriangleIcon, XIcon } from './icons';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'danger',
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Focus the confirm button when dialog opens
      confirmButtonRef.current?.focus();
      
      // Trap focus within dialog
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onCancel();
        }
      };
      
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: 'text-rose-400',
      button: 'bg-rose-600 hover:bg-rose-500 border-rose-500 focus:ring-rose-500',
    },
    warning: {
      icon: 'text-amber-400',
      button: 'bg-amber-600 hover:bg-amber-500 border-amber-500 focus:ring-amber-500',
    },
    info: {
      icon: 'text-blue-400',
      button: 'bg-blue-600 hover:bg-blue-500 border-blue-500 focus:ring-blue-500',
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />
      
      {/* Dialog */}
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-description"
        className="relative w-full max-w-md bg-[#111215] border border-white/[0.1] rounded-xl shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-white/[0.04] ${variantStyles[variant].icon}`}>
              <AlertTriangleIcon size={20} />
            </div>
            <h2 id="dialog-title" className="text-base font-semibold text-zinc-100">
              {title}
            </h2>
          </div>
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="p-1 text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06] rounded-lg transition-colors disabled:opacity-50"
            aria-label="Tutup dialog"
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4">
          <p id="dialog-description" className="text-sm text-zinc-300 leading-relaxed">
            {message}
          </p>
        </div>

        {/* Actions: 1-to-3 rule (Cancel primary, Confirm secondary) */}
        <div className="flex items-center justify-end gap-2.5 p-4 border-t border-white/[0.08]">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="btn-press px-4 py-2 text-sm font-medium text-zinc-300 bg-white/[0.04] border border-white/[0.08] rounded-lg hover:bg-white/[0.08] hover:text-white transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmButtonRef}
            onClick={onConfirm}
            disabled={isLoading}
            className={`btn-press inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white border rounded-lg focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${variantStyles[variant].button}`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Memproses...</span>
              </>
            ) : (
              <span>{confirmLabel}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
