import { CalendarDays, Map, Route, WifiOff } from 'lucide-react';
import Reveal from '@/components/shared/Reveal';

const features = [
  {
    icon: Map,
    title: 'Un mapa de todo el estado',
    description: 'Museos, templos, miradores, comida y hospedaje de los 60 municipios, con indicaciones para llegar.',
  },
  {
    icon: Route,
    title: 'Rutas día por día',
    description: 'Itinerarios oficiales con horarios y paradas, listos para guardar y seguir a tu ritmo.',
  },
  {
    icon: CalendarDays,
    title: 'Ferias y temporadas',
    description: 'Cuándo ir a cada municipio: ferias patronales, luciérnagas, carnavales y la mejor época del año.',
  },
  {
    icon: WifiOff,
    title: 'Funciona sin señal',
    description: 'Los lugares y tus favoritos se guardan en el teléfono. Lo que cambies offline se sube al reconectar.',
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="max-w-2xl">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Por qué Tlax.go</p>
        <h2 className="font-display text-4xl leading-tight text-slate-50 sm:text-5xl">
          Todo lo que necesitas para planear, en un solo lugar.
        </h2>
      </Reveal>

      <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, description }, index) => (
          <Reveal key={title} delay={index * 0.06} className="bg-slate-950 p-7">
            <Icon className="h-5 w-5 text-sky-300" strokeWidth={1.5} />
            <h3 className="mt-8 text-[15px] font-medium text-slate-100">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{description}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
