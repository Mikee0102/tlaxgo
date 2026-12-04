import { cn } from '@/lib/cn';

type Tone = 'neutral' | 'sky' | 'amber' | 'rose' | 'emerald';

const tones: Record<Tone, string> = {
  neutral: 'text-slate-400 ring-white/10',
  sky: 'text-sky-300 ring-sky-400/25',
  amber: 'text-amber-300 ring-amber-400/25',
  rose: 'text-rose-300 ring-rose-400/25',
  emerald: 'text-emerald-300 ring-emerald-400/25',
};

export default function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
