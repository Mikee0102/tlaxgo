import { cn } from '@/lib/cn';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={cn(
        'inline-block h-5 w-5 animate-spin rounded-full border-[1.5px] border-slate-700 border-t-sky-400',
        className
      )}
    />
  );
}

export default function PageLoader({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex min-h-[60vh] flex-col items-center justify-center gap-4', className)}>
      <Spinner />
      {label && <p className="text-sm text-slate-500">{label}</p>}
    </div>
  );
}
