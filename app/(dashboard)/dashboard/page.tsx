'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Compass, Heart, Map, Plus, Route, Settings2 } from 'lucide-react';

import { useAuth } from '@/providers/auth-provider';
import { profileService } from '@/services/profile.service';
import { Itinerary } from '@/types/itinerary';
import StatsRow from '@/components/dashborad/statscard';
import Container from '@/components/shared/Container';
import PageHeader from '@/components/shared/PageHeader';
import Reveal from '@/components/shared/Reveal';
import Badge from '@/components/ui/Badge';
import PageLoader from '@/components/ui/Loader';
import { buttonClasses } from '@/components/ui/Button';

interface AdminStats {
  totalUsers: number;
  totalPlaces: number;
  totalItineraries: number;
  totalEvents: number;
}

interface FavoritePlace {
  id: string;
  name?: string;
  category?: string;
  address?: string;
  lat?: number;
  lon?: number;
}

interface UserDashboardData {
  favoritePlaces: FavoritePlace[];
  favoriteItineraries: Itinerary[];
}

const CATEGORY_LABELS: Record<string, string> = {
  museum: 'Museo',
  church: 'Templo',
  park: 'Parque',
  viewpoint: 'Mirador',
  restaurant: 'Comida',
  hotel: 'Hospedaje',
  other: 'Atractivo',
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function DashboardPage() {
  const { user, profile, isAdmin, loading: authLoading, profileLoading } = useAuth();
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [userData, setUserData] = useState<UserDashboardData | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (authLoading || profileLoading) return;
    if (!user) {
      setLoadingData(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        setLoadingData(true);
        if (isAdmin) {
          const stats = await profileService.getAdminStats();
          if (!cancelled) setAdminStats(stats);
        } else {
          const data = await profileService.getUserDashboardData(user.uid);
          if (!cancelled) setUserData(data as UserDashboardData);
        }
      } catch (err) {
        console.error('Error al cargar el panel:', err);
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, authLoading, profileLoading]);

  if (authLoading || profileLoading || loadingData) {
    return <PageLoader label="Cargando tu panel…" />;
  }

  const firstName = (profile?.name || user?.displayName || user?.email?.split('@')[0] || '').split(' ')[0];

  // ---------------------------------------------------------------------------
  // Administrador
  // ---------------------------------------------------------------------------
  if (isAdmin) {
    return (
      <Container className="space-y-14 py-12 sm:py-16">
        <PageHeader
          eyebrow={<Badge tone="amber">Administración</Badge>}
          title={`${greeting()}, ${firstName}`}
          description="Estado general del contenido de Tlax.go."
          actions={
            <Link href="/itinerary?new=1" className={buttonClasses('primary')}>
              <Plus className="h-4 w-4" /> Nuevo itinerario
            </Link>
          }
        />

        <Reveal>
          <StatsRow
            stats={[
              { label: 'Usuarios registrados', value: adminStats?.totalUsers ?? 0 },
              { label: 'Itinerarios publicados', value: adminStats?.totalItineraries ?? 0 },
              { label: 'Lugares en catálogo', value: adminStats?.totalPlaces ?? 0 },
              { label: 'Eventos', value: adminStats?.totalEvents ?? 0 },
            ]}
          />
        </Reveal>

        <Reveal>
          <h2 className="text-sm font-medium text-slate-400">Accesos rápidos</h2>
          <ul className="mt-4 divide-y divide-white/[0.06] border-y border-white/[0.06]">
            <QuickLink href="/itinerary" icon={<Route className="h-4 w-4" />} title="Itinerarios oficiales" text="Crear, editar y publicar rutas." />
            <QuickLink href="/admin/itinerary" icon={<Settings2 className="h-4 w-4" />} title="Gestión de itinerarios" text="Vista de tabla para revisar y borrar." />
            <QuickLink href="/explore" icon={<Map className="h-4 w-4" />} title="Mapa" text="Revisa los atractivos que ven los turistas." />
          </ul>
        </Reveal>
      </Container>
    );
  }

  // ---------------------------------------------------------------------------
  // Turista
  // ---------------------------------------------------------------------------
  const favoriteItineraries = userData?.favoriteItineraries ?? [];
  const favoritePlaces = userData?.favoritePlaces ?? [];

  return (
    <Container className="space-y-14 py-12 sm:py-16">
      <PageHeader
        eyebrow={profile?.location ? `Desde ${profile.location}` : 'Tu viaje'}
        title={`${greeting()}, ${firstName}`}
        description="Aquí tienes lo que guardaste para tu próxima visita."
        actions={
          <>
            <Link href="/itinerary" className={buttonClasses('secondary')}>
              Ver itinerarios
            </Link>
            <Link href="/explore" className={buttonClasses('primary')}>
              <Compass className="h-4 w-4" /> Explorar
            </Link>
          </>
        }
      />

      <Reveal>
        <StatsRow
          stats={[
            { label: 'Itinerarios guardados', value: favoriteItineraries.length },
            { label: 'Lugares guardados', value: favoritePlaces.length },
            { label: 'Municipios por descubrir', value: 60, hint: 'Todo el estado de Tlaxcala' },
          ]}
        />
      </Reveal>

      <div className="grid gap-14 lg:grid-cols-2 lg:gap-12">
        <Reveal>
          <SectionTitle title="Itinerarios guardados" href="/itinerary" />
          {favoriteItineraries.length === 0 ? (
            <EmptyLine
              icon={<Route className="h-4 w-4" />}
              text="Aún no guardas itinerarios."
              cta={{ href: '/itinerary', label: 'Ver rutas oficiales' }}
            />
          ) : (
            <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
              {favoriteItineraries.slice(0, 4).map((it) => (
                <li key={it.id}>
                  <Link href="/itinerary" className="group flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <p className="truncate text-[15px] text-slate-100">{it.title}</p>
                      <p className="mt-0.5 text-[13px] text-slate-500">{itinerarySummary(it)}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-600 transition-colors group-hover:text-sky-300" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.05}>
          <SectionTitle title="Lugares guardados" href="/favorites" />
          {favoritePlaces.length === 0 ? (
            <EmptyLine
              icon={<Heart className="h-4 w-4" />}
              text="Marca lugares en el mapa para tenerlos a mano."
              cta={{ href: '/explore', label: 'Abrir el mapa' }}
            />
          ) : (
            <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
              {favoritePlaces.slice(0, 4).map((place) => (
                <li key={place.id}>
                  <Link
                    href={place.lat && place.lon ? `/explore?lat=${place.lat}&lon=${place.lon}` : '/favorites'}
                    className="group flex items-center justify-between gap-4 py-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[15px] text-slate-100">{place.name}</p>
                      <p className="mt-0.5 truncate text-[13px] text-slate-500">
                        {CATEGORY_LABELS[place.category ?? 'other'] ?? 'Atractivo'}
                        {place.address ? ` · ${place.address}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-[13px] text-slate-600 transition-colors group-hover:text-sky-300">
                      Ver en mapa
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </Container>
  );
}

function itinerarySummary(it: Itinerary) {
  const days = it.days?.length || it.itinerary_days?.length || 0;
  const parts = [days > 0 ? `${days} día${days === 1 ? '' : 's'}` : null, it.start_date ? `desde ${it.start_date}` : null];
  return parts.filter(Boolean).join(' · ') || 'Ruta oficial';
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between">
      <h2 className="text-sm font-medium text-slate-400">{title}</h2>
      <Link href={href} className="text-[13px] text-slate-500 transition-colors hover:text-slate-200">
        Ver todo
      </Link>
    </div>
  );
}

function EmptyLine({ icon, text, cta }: { icon: React.ReactNode; text: string; cta: { href: string; label: string } }) {
  return (
    <div className="flex items-center justify-between gap-4 border-y border-white/[0.06] py-5">
      <p className="flex items-center gap-3 text-sm text-slate-500">
        <span className="text-slate-600">{icon}</span>
        {text}
      </p>
      <Link href={cta.href} className="group inline-flex shrink-0 items-center gap-1.5 text-[13px] text-sky-300">
        {cta.label}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

function QuickLink({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-4 py-4">
        <span className="text-slate-500 transition-colors group-hover:text-sky-300">{icon}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] text-slate-100">{title}</p>
          <p className="text-[13px] text-slate-500">{text}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 text-slate-600 transition-colors group-hover:text-sky-300" />
      </Link>
    </li>
  );
}
