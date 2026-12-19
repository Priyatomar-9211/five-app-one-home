import React from 'react';
import { cn } from '../../utils/formatters';

export function ProgressBar({
  value = 0,
  tone = 'primary',
  size = 'sm',
  showLabel = false,
  className,
}) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const barColor = {
    primary: 'bg-brand-600',
    success: 'bg-emerald-600',
    warning: 'bg-amber-500',
    danger: 'bg-red-600',
  }[tone] || 'bg-brand-600';

  const autoTone =
    tone === 'auto'
      ? pct >= 80
        ? 'bg-emerald-600'
        : pct >= 45
        ? 'bg-brand-600'
        : 'bg-amber-500'
      : barColor;

  return (
    <div className={cn('flex items-center gap-2.5 w-full', className)}>
      <div
        className={cn(
          'w-full overflow-hidden rounded-full bg-slate-100',
          size === 'xs' ? 'h-1.5' : size === 'md' ? 'h-2.5' : 'h-2'
        )}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-300', autoTone)}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-9 shrink-0 text-right text-xs font-medium text-ink-secondary tabular-nums">
          {pct}%
        </span>
      )}
    </div>
  );
}
