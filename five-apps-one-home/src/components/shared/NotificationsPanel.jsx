import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, AlertCircle, AlertTriangle, Info, CheckCircle2, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { cn } from '../../utils/formatters';

const ICON_MAP = {
  danger: { Icon: AlertCircle, cls: 'text-red-600 bg-red-50' },
  warning: { Icon: AlertTriangle, cls: 'text-amber-600 bg-amber-50' },
  info: { Icon: Info, cls: 'text-blue-600 bg-blue-50' },
  success: { Icon: CheckCircle2, cls: 'text-emerald-600 bg-emerald-50' },
};

export function NotificationsPanel({ open, onClose }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const navigate = useNavigate();

  if (!open) return null;
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} />
      <div className="animate-modal-in fixed right-4 top-16 z-40 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-surface-border bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-ink">Notifications</h3>
            {unread > 0 && (
              <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                {unread}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-ink-muted hover:bg-surface-muted"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="max-h-[400px] divide-y divide-surface-border overflow-y-auto">
          {notifications.map((n) => {
            const meta = ICON_MAP[n.severity] || ICON_MAP.info;
            const Icon = meta.Icon;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  navigate(n.link);
                  onClose();
                }}
                className={cn(
                  'flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-surface-hover',
                  !n.read && 'bg-brand-50/30'
                )}
              >
                <div className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', meta.cls)}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn('truncate text-xs text-ink', !n.read ? 'font-semibold' : 'font-medium')}>
                      {n.title}
                    </p>
                    {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary line-clamp-2">{n.detail}</p>
                  <p className="mt-1 text-[11px] text-ink-muted capitalize">
                    {n.module} · {n.time}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
