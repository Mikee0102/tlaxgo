import Image from 'next/image';
import Link from 'next/link';
import Logo from '@/components/shared/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-slate-950 text-slate-200 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden lg:block">
        <Image src="/malinche.jpg" alt="" fill priority sizes="50vw" className="object-cover opacity-70" />
        <div className="absolute inset-0 bg-slate-950/40" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="max-w-md font-display text-4xl leading-tight text-slate-50">
            “El estado más pequeño, con historias para muchos viajes.”
          </p>
          <p className="mt-4 text-sm text-slate-300/80">La Malinche, Tlaxcala</p>
        </div>
      </aside>

      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Link href="/" aria-label="Volver al inicio" className="self-start">
          <Logo />
        </Link>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}
