import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/formatters';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  variant = 'modal',
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  if (variant === 'drawer') {
    return (
      <div className="fixed inset-0 z-50 flex justify-end">
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
          onClick={onClose}
        />
        <div
          className={cn(
            'animate-panel-in relative z-10 flex h-full w-full flex-col bg-white shadow-lg border-l border-surface-border',
            widths[size] || widths.lg
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-surface-border px-6 py-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-ink truncate">{title}</h2>
              {subtitle && (
                <p className="mt-0.5 text-xs text-ink-muted truncate">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink focus-ring"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer && (
            <div className="flex items-center justify-end gap-2 border-t border-surface-border bg-surface-muted/40 px-6 py-3.5">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div
        className={cn(
          'animate-modal-in relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl border border-surface-border bg-white shadow-lg',
          widths[size] || widths.md
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-surface-border px-6 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink focus-ring"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-surface-border bg-surface-muted/40 px-6 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
