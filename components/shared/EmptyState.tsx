import { cn } from '@/lib/cn';

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center',
        className
      )}
    >
      {icon && <div className="mb-4 text-slate-600">{icon}</div>}
      <p className="text-[15px] font-medium text-slate-200">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
