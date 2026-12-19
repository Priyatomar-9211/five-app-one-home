import React from 'react';
import { cn } from '../../utils/formatters';

export function Input({
  label,
  helperText,
  error,
  icon: Icon,
  rightElement,
  className,
  inputClassName,
  id,
  required,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-ink-secondary"
        >
          {label}
          {required && <span className="ml-0.5 text-semantic-danger">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            strokeWidth={1.8}
          />
        )}
        <input
          id={inputId}
          required={required}
          className={cn(
            'h-9 w-full rounded-lg border bg-white px-3 text-sm text-ink placeholder:text-ink-muted/80 transition-colors focus:outline-none focus:ring-2',
            Icon && 'pl-9',
            rightElement && 'pr-9',
            error
              ? 'border-semantic-danger focus:border-semantic-danger focus:ring-red-500/20'
              : 'border-surface-border hover:border-surface-border-strong focus:border-brand-600 focus:ring-brand-500/15',
            props.disabled && 'bg-surface-muted text-ink-muted cursor-not-allowed',
            inputClassName
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
}

export function Textarea({
  label,
  helperText,
  error,
  className,
  rows = 3,
  id,
  required,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-ink-secondary"
        >
          {label}
          {required && <span className="ml-0.5 text-semantic-danger">*</span>}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        required={required}
        className={cn(
          'w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted/80 transition-colors focus:outline-none focus:ring-2',
          error
            ? 'border-semantic-danger focus:border-semantic-danger focus:ring-red-500/20'
            : 'border-surface-border hover:border-surface-border-strong focus:border-brand-600 focus:ring-brand-500/15'
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
