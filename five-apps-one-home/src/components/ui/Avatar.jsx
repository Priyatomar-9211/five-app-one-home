import React from 'react';
import { cn, getInitials } from '../../utils/formatters';

const PALETTES = [
  'bg-indigo-100 text-indigo-700 border-indigo-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-sky-100 text-sky-700 border-sky-200',
  'bg-rose-100 text-rose-700 border-rose-200',
  'bg-violet-100 text-violet-700 border-violet-200',
];

function pickColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTES[Math.abs(hash) % PALETTES.length];
}

export function Avatar({ name = '', size = 'md', className }) {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-10 w-10 text-sm',
  };

  return (
    <span
      title={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border font-semibold select-none',
        sizes[size] || sizes.md,
        pickColor(name),
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}

export function AvatarGroup({ names = [], max = 3, size = 'xs' }) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;

  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((name) => (
        <Avatar key={name} name={name} size={size} className="ring-2 ring-white" />
      ))}
      {rest > 0 && (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-ink-secondary ring-2 ring-white">
          +{rest}
        </span>
      )}
    </div>
  );
}
