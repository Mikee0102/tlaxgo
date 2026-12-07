import Image from 'next/image';
import { cn } from '@/lib/cn';
import { BRAND } from '@/lib/brand';

export default function Logo({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Image
        src="/icons/tlaxgo-192.png"
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 rounded-lg"
        priority
      />
      {showName && (
        <span className="text-[15px] font-semibold tracking-tight text-slate-50">{BRAND.name}</span>
      )}
    </span>
  );
}
