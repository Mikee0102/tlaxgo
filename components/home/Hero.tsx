'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { buttonClasses } from '@/components/ui/Button';

const ease = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const { user, isAdmin, loading } = useAuth();
  const reduce = useReducedMotion();
  const isAuthenticated = !loading && !!user;

  const fadeUp = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease },
  });

  return (
    <section id="hero" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/hero.jpg"
          alt="Paisaje de Tlaxcala"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-slate-950/55" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-slate-950" />
      </div>

      <div className="mx-auto flex min-h-[calc(92dvh-4rem)] max-w-6xl flex-col justify-end px-5 pb-20 pt-32 sm:px-8 sm:pb-28">
        <motion.p {...fadeUp(0)} className="mb-6 text-xs font-medium uppercase tracking-[0.18em] text-slate-300/80">
          Guía turística de Tlaxcala
        </motion.p>

        <motion.h1
          {...fadeUp(0.08)}
          className="max-w-3xl font-display text-5xl leading-[1.02] tracking-[-0.01em] text-slate-50 sm:text-7xl md:text-[5.5rem]"
        >
          Recorre Tlaxcala, <em className="text-sky-300">sin prisa</em> y sin perderte nada.
        </motion.h1>

        <motion.p {...fadeUp(0.16)} className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Sesenta municipios, sus ferias y sus rutas en un mapa que también funciona cuando se va la señal.
        </motion.p>

        <motion.div {...fadeUp(0.24)} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href="/explore" className={buttonClasses('primary', 'lg', 'group')}>
            Explorar el mapa
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          {isAuthenticated ? (
            <Link href="/dashboard" className={buttonClasses('secondary', 'lg')}>
              {isAdmin ? 'Ir al panel de administración' : 'Continuar mi viaje'}
            </Link>
          ) : (
            <Link href="/register" className={buttonClasses('secondary', 'lg')}>
              Crear una cuenta
            </Link>
          )}
        </motion.div>
      </div>
    </section>
  );
}
