import React from 'react';
import { Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../utils/formatters';

const TONES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-brand-50 text-brand-700 border-brand-200',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-300',
  danger: 'bg-red-50 text-red-800 border-red-300',
  info: 'bg-blue-50 text-blue-800 border-blue-200',
};

const DOT_COLORS = {
  neutral: 'bg-slate-500',
  primary: 'bg-brand-600',
  success: 'bg-emerald-600',
  warning: 'bg-amber-500',
  danger: 'bg-red-600',
  info: 'bg-blue-600',
};

export function Badge({
  children,
  tone = 'neutral',
  dot = false,
  icon: Icon,
  size = 'sm',
  className,
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px] leading-4' : 'px-2.5 py-0.5 text-xs leading-4',
        TONES[tone] || TONES.neutral,
        className
      )}
    >
      {Icon ? (
        <Icon className="h-3 w-3 shrink-0" strokeWidth={2.2} />
      ) : dot ? (
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', DOT_COLORS[tone])} />
      ) : null}
      {children}
    </span>
  );
}

/**
 * Distinct signature badge for ball-in-court ownership across Clients & Call Brief.
 */
export function WaitingBadge({ owner, count, size = 'sm', className }) {
  if (owner === 'us') {
    return (
      <Badge
        tone="danger"
        icon={AlertCircle}
        size={size}
        className={cn('font-semibold', className)}
      >
        Waiting on Us{typeof count === 'number' ? ` (${count})` : ''}
      </Badge>
    );
  }
  if (owner === 'client') {
    return (
      <Badge
        tone="warning"
        icon={Clock}
        size={size}
        className={cn('font-semibold', className)}
      >
        Waiting on Client{typeof count === 'number' ? ` (${count})` : ''}
      </Badge>
    );
  }
  return (
    <Badge tone="success" icon={CheckCircle2} size={size} className={className}>
      All Clear
    </Badge>
  );
}

export function StatusBadge({ status, size = 'sm', className }) {
  const map = {
    // Projects
    'On Track': { tone: 'success', dot: true },
    'In Progress': { tone: 'info', dot: true },
    'At Risk': { tone: 'warning', dot: true },
    'In Review': { tone: 'primary', dot: true },
    Completed: { tone: 'success', dot: true },
    Blocked: { tone: 'danger', dot: true },
    // Priorities
    High: { tone: 'danger' },
    Medium: { tone: 'warning' },
    Low: { tone: 'neutral' },
    // Invoices
    paid: { tone: 'success', label: 'Paid', dot: true },
    pending: { tone: 'warning', label: 'Pending', dot: true },
    overdue: { tone: 'danger', label: 'Overdue', dot: true },
    draft: { tone: 'neutral', label: 'Draft', dot: true },
    // Hiring
    Applied: { tone: 'neutral' },
    Screening: { tone: 'info' },
    Interview: { tone: 'warning' },
    Offer: { tone: 'primary' },
    Hired: { tone: 'success' },
    Rejected: { tone: 'danger' },
    Open: { tone: 'success', dot: true },
    'Urgent Hiring': { tone: 'danger', dot: true },
    Paused: { tone: 'neutral', dot: true },
    // Sales
    Lead: { tone: 'neutral' },
    Qualified: { tone: 'info' },
    Proposal: { tone: 'primary' },
    Negotiation: { tone: 'warning' },
    Won: { tone: 'success' },
    Lost: { tone: 'danger' },
    // Client Health
    Healthy: { tone: 'success', dot: true },
    'Needs Attention': { tone: 'danger', dot: true },
    Watch: { tone: 'warning', dot: true },
  };

  const cfg = map[status] || { tone: 'neutral' };
  return (
    <Badge tone={cfg.tone} dot={cfg.dot} size={size} className={className}>
      {cfg.label || status}
    </Badge>
  );
}
