import React from 'react';
import { cn } from '../../utils/formatters';

export function Table({ children, className }) {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children }) {
  return (
    <thead className="border-b border-surface-border bg-surface-muted/60">
      {children}
    </thead>
  );
}

export function TableHeaderCell({ children, align = 'left', className }) {
  return (
    <th
      className={cn(
        'whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
    >
      {children}
    </th>
  );
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-surface-border bg-white">{children}</tbody>;
}

export function TableRow({ children, onClick, selected = false, className }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'transition-colors duration-100',
        onClick && 'cursor-pointer',
        selected ? 'bg-brand-50/60' : 'hover:bg-surface-hover',
        className
      )}
    >
      {children}
    </tr>
  );
}

export function TableCell({ children, align = 'left', className }) {
  return (
    <td
      className={cn(
        'px-4 py-3 text-sm text-ink align-middle',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
    >
      {children}
    </td>
  );
}
