import { cn } from '@/lib/cn';

export interface Stat {
  label: string;
  value: number | string;
  hint?: string;
}

/** Fila de cifras separadas por líneas finas (sin tarjetas ni iconos de relleno). */
export default function StatsRow({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07]',
        stats.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
        className
      )}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="bg-slate-950 p-6">
          <dt className="text-[13px] text-slate-500">{stat.label}</dt>
          <dd className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-slate-50">{stat.value}</dd>
          {stat.hint && <p className="mt-1 text-xs text-slate-600">{stat.hint}</p>}
        </div>
      ))}
    </dl>
  );
}
