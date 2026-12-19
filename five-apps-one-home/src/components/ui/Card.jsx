import React from 'react';
import { cn } from '../../utils/formatters';

export function Card({
  children,
  className,
  padding = 'md',
  interactive = false,
  ...props
}) {
  const padMap = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={cn(
        'rounded-card border border-surface-border bg-white shadow-xs',
        interactive &&
          'cursor-pointer transition-all duration-150 hover:border-surface-border-strong hover:shadow-sm',
        padMap[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-ink tracking-tight">{title}</h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
