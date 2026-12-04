'use client';

import { cn } from '@/lib/cn';
import { FILTER_OPTIONS, FilterId } from './categories';

interface FiltersProps {
  activeCategory: FilterId;
  onCategoryChange: (category: FilterId) => void;
}

export default function Filters({ activeCategory, onCategoryChange }: FiltersProps) {
  return (
    <div role="tablist" aria-label="Filtrar por categoría" className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
      {FILTER_OPTIONS.map(({ id, label, icon: Icon }) => {
        const isActive = activeCategory === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onCategoryChange(id)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] backdrop-blur-xl transition-colors duration-200 cursor-pointer',
              isActive
                ? 'border-slate-100 bg-slate-100 text-slate-950'
                : 'border-white/10 bg-slate-950/80 text-slate-300 hover:border-white/20 hover:text-white'
            )}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
