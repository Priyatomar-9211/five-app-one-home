import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/formatters';

const VARIANTS = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-700 border border-brand-600 shadow-xs active:bg-brand-800',
  secondary:
    'bg-white text-ink border border-surface-border hover:bg-surface-muted hover:border-surface-border-strong shadow-xs',
  dark:
    'bg-ink text-white border border-ink hover:bg-slate-800 shadow-xs',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-surface-muted hover:text-ink',
  danger:
    'bg-semantic-danger text-white border border-semantic-danger hover:bg-red-700 shadow-xs',
  'danger-soft':
    'bg-semantic-danger-soft text-red-700 border border-semantic-danger-border hover:bg-red-100',
  success:
    'bg-semantic-success text-white border border-semantic-success hover:bg-emerald-700 shadow-xs',
};

const SIZES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  sm: 'h-8 px-3 text-xs font-medium gap-1.5 rounded-lg',
  md: 'h-9 px-3.5 text-sm font-medium gap-2 rounded-lg',
  lg: 'h-10 px-5 text-sm font-medium gap-2 rounded-lg',
};

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  disabled = false,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors duration-150 focus-ring disabled:opacity-50 disabled:pointer-events-none select-none',
        VARIANTS[variant] || VARIANTS.secondary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
      ) : null}
      {children}
      {IconRight && !loading ? (
        <IconRight className="h-4 w-4 shrink-0" strokeWidth={1.9} />
      ) : null}
    </button>
  );
}
