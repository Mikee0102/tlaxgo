import { cn } from '@/lib/cn';

/** Superficie sutil: borde fino, sin sombras. */
export default function Card({
  className,
  children,
  as: Tag = 'div',
}: {
  className?: string;
  children: React.ReactNode;
  as?: 'div' | 'section' | 'article' | 'form';
}) {
  return (
    <Tag className={cn('rounded-2xl border border-white/[0.07] bg-white/[0.02]', className)}>{children}</Tag>
  );
}
