'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import Reveal from '@/components/shared/Reveal';
import { buttonClasses } from '@/components/ui/Button';

const steps = [
  { n: '01', title: 'Guarda lugares', text: 'Marca sitios del mapa y encuéntralos después, aun sin señal.' },
  { n: '02', title: 'Elige una ruta', text: 'Sigue un itinerario oficial con horarios y paradas.' },
  { n: '03', title: 'Viaja tranquilo', text: 'Lo que cambies offline se sincroniza al volver la conexión.' },
];

export default function FavoritosCTA() {
  const { user, loading } = useAuth();
  const href = !loading && user ? '/itinerary' : '/register';

  return (
    <section className="border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <h2 className="font-display text-4xl leading-tight text-slate-50 sm:text-5xl">
              ¿Listo para planear tu próxima visita?
            </h2>
            <Link href={href} className={buttonClasses('primary', 'lg', 'group mt-10')}>
              {!loading && user ? 'Ver itinerarios' : 'Empezar gratis'}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <ol className="grid gap-10 sm:grid-cols-3 sm:gap-8">
            {steps.map((step) => (
              <li key={step.n}>
                <span className="font-mono text-xs text-slate-600">{step.n}</span>
                <p className="mt-4 text-[15px] font-medium text-slate-100">{step.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{step.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
