'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import PageLoader from '@/components/ui/Loader';

export default function AuthGuard({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, isAdmin, loading, profileLoading } = useAuth();
  const router = useRouter();
  // Para rutas de admin hay que esperar también al perfil (ahí vive el rol).
  const waiting = loading || (requireAdmin && profileLoading);
  const isAuthorized = Boolean(user) && (!requireAdmin || isAdmin);

  useEffect(() => {
    if (waiting || isAuthorized) return;
    router.replace(user ? '/dashboard' : '/login');
  }, [isAuthorized, waiting, router, user]);

  if (waiting) {
    return <PageLoader className="min-h-screen" label="Verificando sesión…" />;
  }

  if (!isAuthorized) return null;

  return children;
}
