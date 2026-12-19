import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/formatters';

export function Select({
  label,
  options = [],
  error,
  helperText,
  className,
  selectClassName,
  id,
  required,
  placeholder,
  ...props
}) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-xs font-medium text-ink-secondary"
        >
          {label}
          {required && <span className="ml-0.5 text-semantic-danger">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          required={required}
          className={cn(
            'h-9 w-full appearance-none rounded-lg border bg-white pl-3 pr-8 text-sm text-ink transition-colors focus:outline-none focus:ring-2',
            error
              ? 'border-semantic-danger focus:border-semantic-danger focus:ring-red-500/20'
              : 'border-surface-border hover:border-surface-border-strong focus:border-brand-600 focus:ring-brand-500/15',
            selectClassName
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {optLabel}
              </option>
            );
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
