import React from 'react';
import { cn } from '../../utils/formatters';

export function Tabs({
  tabs = [],
  activeTab,
  onChange,
  variant = 'underline',
  className,
}) {
  if (variant === 'pills') {
    return (
      <div
        className={cn(
          'inline-flex flex-wrap items-center gap-1 rounded-lg border border-surface-border bg-surface-muted p-1',
          className
        )}
        role="tablist"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all focus-ring',
                active
                  ? 'bg-white text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              )}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                    active ? 'bg-brand-50 text-brand-700' : 'bg-slate-200/70 text-ink-muted'
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-center gap-1 overflow-x-auto border-b border-surface-border',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors focus-ring',
              active
                ? 'text-brand-700'
                : 'text-ink-secondary hover:text-ink'
            )}
          >
            {Icon && <Icon className="h-4 w-4" strokeWidth={1.8} />}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                  active ? 'bg-brand-50 text-brand-700' : 'bg-surface-muted text-ink-muted'
                )}
              >
                {tab.count}
              </span>
            )}
            {active && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-t-full bg-brand-600" />
            )}
          </button>
        );
      })}
    </div>
  );
}
