import React from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '../../utils/formatters';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No items found',
  description = 'Try adjusting your filters or create a new record.',
  action,
  compact = false,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-card border border-dashed border-surface-border-strong bg-surface-muted/40 text-center',
        compact ? 'px-4 py-6' : 'px-6 py-12',
        className
      )}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-white text-ink-muted shadow-xs">
        <Icon className="h-5 w-5" strokeWidth={1.7} />
      </div>
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
