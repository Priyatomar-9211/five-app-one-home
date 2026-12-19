import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '../../utils/formatters';

export function KpiCard({
  label,
  value,
  subtext,
  trend,
  trendDirection = 'up',
  icon: Icon,
  tone = 'default',
  onClick,
  className,
}) {
  const iconTone = {
    default: 'bg-surface-muted text-ink-secondary border-surface-border',
    primary: 'bg-brand-50 text-brand-700 border-brand-100',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
  }[tone];

  const accentBorder = {
    default: 'border-surface-border',
    primary: 'border-surface-border',
    success: 'border-emerald-200/80',
    warning: 'border-amber-200/90',
    danger: 'border-red-200/90',
    info: 'border-blue-200/80',
  }[tone];

  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-card border bg-white p-4 shadow-xs transition-all duration-150',
        accentBorder,
        onClick && 'cursor-pointer hover:border-surface-border-strong hover:shadow-sm',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        {Icon && (
          <div
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
              iconTone
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.9} />
          </div>
        )}
      </div>

      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums',
              trendDirection === 'up'
                ? 'bg-emerald-50 text-emerald-700'
                : trendDirection === 'down'
                ? 'bg-red-50 text-red-700'
                : 'bg-slate-100 text-slate-600'
            )}
          >
            {trendDirection === 'up' ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : trendDirection === 'down' ? (
              <ArrowDownRight className="h-3 w-3" />
            ) : null}
            {trend}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-1.5 text-xs text-ink-secondary truncate">{subtext}</p>
      )}
    </div>
  );
}
