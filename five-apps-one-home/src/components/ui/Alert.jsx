import React from 'react';
import { Info, CheckCircle2, AlertTriangle, AlertCircle, X } from 'lucide-react';
import { cn } from '../../utils/formatters';

const CONFIG = {
  info: {
    wrap: 'bg-blue-50/80 border-blue-200 text-blue-900',
    iconColor: 'text-blue-600',
    Icon: Info,
  },
  success: {
    wrap: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
    iconColor: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  warning: {
    wrap: 'bg-amber-50/90 border-amber-300 text-amber-950',
    iconColor: 'text-amber-600',
    Icon: AlertTriangle,
  },
  danger: {
    wrap: 'bg-red-50/90 border-red-300 text-red-950',
    iconColor: 'text-red-600',
    Icon: AlertCircle,
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  action,
  onDismiss,
  className,
}) {
  const { wrap, iconColor, Icon } = CONFIG[variant] || CONFIG.info;

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
        wrap,
        className
      )}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconColor)} strokeWidth={2} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold text-[13px] leading-5">{title}</p>}
        {children && (
          <div className={cn('text-xs leading-5 opacity-90', title && 'mt-0.5')}>
            {children}
          </div>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded p-0.5 opacity-60 transition hover:opacity-100 focus-ring"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
