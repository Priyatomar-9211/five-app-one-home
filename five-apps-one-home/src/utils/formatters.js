// Shared formatting helpers across all 5 modules

export function formatCurrency(amount, { compact = false } = {}) {
  const num = Number(amount || 0);
  if (compact && Math.abs(num) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const now = new Date('2026-12-19T12:00:00');
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function relativeDueLabel(dateStr) {
  const days = daysUntil(dateStr);
  if (days === null) return '—';
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Tomorrow';
  return `In ${days}d`;
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function calcProjectProgress(project) {
  if (!project) return 0;
  if (project.tasks && project.tasks.length > 0) {
    const done = project.tasks.filter((t) => t.completed).length;
    return Math.round((done / project.tasks.length) * 100);
  }
  return project.progress ?? 0;
}

export function getClientBallStatus(approvals = []) {
  const open = approvals.filter((a) => !a.resolved);
  const waitingOnUs = open.filter((a) => a.waitingOn === 'us').length;
  const waitingOnClient = open.filter((a) => a.waitingOn === 'client').length;
  return {
    waitingOnUs,
    waitingOnClient,
    primary:
      waitingOnUs > 0
        ? 'us'
        : waitingOnClient > 0
        ? 'client'
        : 'clear',
  };
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
