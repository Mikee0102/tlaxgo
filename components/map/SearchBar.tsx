'use client';

import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  resultCount?: number;
}

export default function SearchBar({ value, onChange, resultCount }: SearchBarProps) {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" strokeWidth={1.75} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar lugar o municipio"
        aria-label="Buscar lugar o municipio"
        className="h-12 w-full rounded-2xl border border-white/10 bg-slate-950/85 pl-11 pr-24 text-sm text-slate-100 placeholder:text-slate-500 backdrop-blur-xl transition-colors focus:border-sky-400/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute inset-y-0 right-2 flex items-center gap-1">
        {typeof resultCount === 'number' && value && (
          <span className="text-xs tabular-nums text-slate-500">{resultCount}</span>
        )}
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Limpiar búsqueda"
            className="rounded-full p-2 text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
