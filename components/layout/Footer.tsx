import Link from 'next/link';
import Logo from '@/components/shared/Logo';

const LINKS = [
  { href: '/#destinos', label: 'Destinos' },
  { href: '/#rutas', label: 'Rutas' },
  { href: '/#municipios', label: 'Municipios' },
  { href: '/explore', label: 'Mapa' },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-14 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs space-y-3">
          <Logo />
          <p className="text-sm leading-relaxed text-slate-500">
            Una guía para recorrer los 60 municipios de Tlaxcala, su historia y sus temporadas.
          </p>
        </div>

        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-slate-400 transition-colors hover:text-slate-100">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-10 text-xs text-slate-600 sm:px-8">
        © {new Date().getFullYear()} Tlax.go · Hecho en Tlaxcala
      </div>
    </footer>
  );
}
