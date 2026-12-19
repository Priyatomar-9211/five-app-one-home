import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  FolderKanban,
  Users,
  Receipt,
  UserPlus,
  TrendingUp,
  PhoneCall,
  ArrowRight,
  X,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency } from '../../utils/formatters';

export function QuickSearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { clients, projects, invoices, candidates, deals } = useAppData();

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (s) => !q || String(s || '').toLowerCase().includes(q);

    const items = [];
    clients
      .filter((c) => match(c.company) || match(c.name) || match(c.industry))
      .slice(0, q ? 4 : 3)
      .forEach((c) => {
        items.push({
          id: `call-${c.id}`,
          group: 'Before Client Call',
          title: `${c.company} — Call Brief`,
          subtitle: `${c.name} · ${c.nextMeetingCountdown}`,
          icon: PhoneCall,
          to: `/clients/${c.id}/call`,
        });
      });

    projects
      .filter((p) => match(p.name) || match(p.manager) || match(p.status))
      .slice(0, q ? 4 : 2)
      .forEach((p) => {
        items.push({
          id: p.id,
          group: 'Projects',
          title: p.name,
          subtitle: `${p.status} · PM: ${p.manager}`,
          icon: FolderKanban,
          to: '/projects',
        });
      });

    clients
      .filter((c) => match(c.company) || match(c.name))
      .slice(0, q ? 3 : 2)
      .forEach((c) => {
        items.push({
          id: c.id,
          group: 'Clients',
          title: c.company,
          subtitle: `${c.name} · ${c.email}`,
          icon: Users,
          to: '/clients',
        });
      });

    invoices
      .filter((i) => match(i.id) || match(i.description) || match(i.status))
      .slice(0, q ? 3 : 2)
      .forEach((i) => {
        items.push({
          id: i.id,
          group: 'Finance',
          title: `${i.id} · ${formatCurrency(i.amount)}`,
          subtitle: `${i.description} (${i.status})`,
          icon: Receipt,
          to: '/finance',
        });
      });

    candidates
      .filter((c) => match(c.name) || match(c.role) || match(c.stage))
      .slice(0, q ? 3 : 1)
      .forEach((c) => {
        items.push({
          id: c.id,
          group: 'Hiring',
          title: c.name,
          subtitle: `${c.role} · ${c.stage}`,
          icon: UserPlus,
          to: '/hiring',
        });
      });

    deals
      .filter((d) => match(d.title) || match(d.company) || match(d.stage))
      .slice(0, q ? 3 : 1)
      .forEach((d) => {
        items.push({
          id: d.id,
          group: 'Sales',
          title: d.title,
          subtitle: `${d.stage} · ${formatCurrency(d.value)}`,
          icon: TrendingUp,
          to: '/sales',
        });
      });

    return items;
  }, [query, clients, projects, invoices, candidates, deals]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="animate-modal-in relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-surface-border bg-white shadow-lg">
        <div className="flex items-center gap-3 border-b border-surface-border px-4 py-3">
          <Search className="h-4 w-4 text-ink-muted shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, clients, invoices, candidates, deals..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-ink-muted">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-0.5">
              {results.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-surface-muted focus-ring"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-white text-ink-secondary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {item.group} · {item.subtitle}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-surface-border bg-surface-muted/50 px-4 py-2 text-[11px] text-ink-muted">
          <span>Jump anywhere across all 5 modules</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
}
