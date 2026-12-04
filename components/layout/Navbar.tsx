'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, LogOut, Menu, RefreshCw, ShieldCheck, UserRound, X } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import Logo from '@/components/shared/Logo';
import { buttonClasses } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

const PUBLIC_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/explore', label: 'Explorar' },
  { href: '/itinerary', label: 'Itinerarios' },
];

const PRIVATE_LINKS = [{ href: '/favorites', label: 'Favoritos' }];

function Avatar({ src, name, size = 28 }: { src?: string | null; name?: string | null; size?: number }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className="rounded-full object-cover ring-1 ring-white/10"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className="inline-flex items-center justify-center rounded-full bg-slate-800 text-xs font-medium text-slate-300 ring-1 ring-white/10"
      style={{ width: size, height: size }}
    >
      {initial}
    </span>
  );
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, isAdmin, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isAuthenticated = !loading && !!user;

  const links = isAuthenticated ? [...PUBLIC_LINKS, ...PRIVATE_LINKS] : PUBLIC_LINKS;
  const displayName = profile?.name || user?.displayName || user?.email?.split('@')[0] || 'Mi cuenta';
  const avatarUrl = profile?.avatar_url || profile?.photoURL || user?.photoURL;

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  // Cierra los menús al navegar.
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Cierra el menú de cuenta al hacer clic fuera o con Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    try {
      setMenuOpen(false);
      setMobileOpen(false);
      await logout();
      router.push('/');
      router.refresh();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleRefresh = () => window.location.reload();

  return (
    <header className="sticky top-0 z-[1000] border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-slate-950/65">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="Tlax.go, inicio" className="shrink-0">
          <Logo />
        </Link>

        {/* Navegación principal (escritorio) */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={cn(
                'relative rounded-full px-3.5 py-2 text-sm transition-colors duration-200',
                isActive(link.href) ? 'text-slate-50' : 'text-slate-400 hover:text-slate-100'
              )}
            >
              {link.label}
              {isActive(link.href) && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-x-3.5 -bottom-[13px] h-px bg-sky-400"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Acciones (escritorio) */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={handleRefresh}
            className={buttonClasses('ghost', 'icon')}
            aria-label="Actualizar página"
            title="Actualizar página"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 text-sm text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-slate-50 cursor-pointer"
              >
                <Avatar src={avatarUrl} name={displayName} />
                <span className="max-w-[120px] truncate">{displayName.split(' ')[0]}</span>
                {isAdmin && <ShieldCheck className="h-3.5 w-3.5 text-amber-300" aria-label="Administrador" />}
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-1.5 backdrop-blur-xl"
                  >
                    <div className="px-3 py-2.5">
                      <p className="truncate text-sm font-medium text-slate-100">{displayName}</p>
                      <p className="truncate text-xs text-slate-500">
                        {isAdmin ? 'Administrador' : user?.email}
                      </p>
                    </div>
                    <div className="my-1 h-px bg-white/[0.06]" />
                    <MenuLink href="/dashboard" icon={<LayoutDashboard className="h-4 w-4" />}>
                      {isAdmin ? 'Panel de administración' : 'Mi panel'}
                    </MenuLink>
                    <MenuLink href="/profile" icon={<UserRound className="h-4 w-4" />}>
                      Mi perfil
                    </MenuLink>
                    <div className="my-1 h-px bg-white/[0.06]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-red-300 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" strokeWidth={1.75} />
                      Cerrar sesión
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : !loading ? (
            <>
              <Link href="/login" className={buttonClasses('ghost', 'sm')}>
                Iniciar sesión
              </Link>
              <Link href="/register" className={buttonClasses('primary', 'sm')}>
                Crear cuenta
              </Link>
            </>
          ) : (
            <span className="h-8 w-24 animate-pulse rounded-full bg-white/[0.04]" />
          )}
        </div>

        {/* Controles móviles */}
        <div className="flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={handleRefresh}
            className={buttonClasses('ghost', 'icon')}
            aria-label="Actualizar página"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className={buttonClasses('ghost', 'icon')}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/[0.06] md:hidden"
          >
            <div className="space-y-6 px-5 py-6">
              {isAuthenticated && (
                <div className="flex items-center gap-3">
                  <Avatar src={avatarUrl} name={displayName} size={36} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">{displayName}</p>
                    <p className="truncate text-xs text-slate-500">{isAdmin ? 'Administrador' : user?.email}</p>
                  </div>
                </div>
              )}

              <nav className="flex flex-col" aria-label="Principal móvil">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'border-b border-white/[0.05] py-3 text-[15px] transition-colors',
                      isActive(link.href) ? 'text-slate-50' : 'text-slate-400'
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <>
                    <Link href="/dashboard" className="border-b border-white/[0.05] py-3 text-[15px] text-slate-400">
                      {isAdmin ? 'Panel de administración' : 'Mi panel'}
                    </Link>
                    <Link href="/profile" className="border-b border-white/[0.05] py-3 text-[15px] text-slate-400">
                      Mi perfil
                    </Link>
                  </>
                )}
              </nav>

              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-red-300 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.75} />
                  Cerrar sesión
                </button>
              ) : !loading ? (
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/login" className={buttonClasses('secondary', 'md')}>
                    Iniciar sesión
                  </Link>
                  <Link href="/register" className={buttonClasses('primary', 'md')}>
                    Crear cuenta
                  </Link>
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-slate-50 [&_svg]:text-slate-500"
    >
      {icon}
      {children}
    </Link>
  );
}
