'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { profileService } from '@/services/profile.service';
import Button from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Loader';
import GoogleIcon from '@/components/auth/GoogleIcon';
import { authErrorMessage } from '@/components/auth/authErrors';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<'email' | 'google' | null>(null);

  // Si ya hay sesión, no tiene sentido mostrar el formulario.
  useEffect(() => {
    if (!loading && user && !pending) router.replace('/dashboard');
  }, [loading, user, pending, router]);

  const handleEmailLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setPending('email');
    try {
      const { user: signedIn } = await authService.login(email.trim(), password);
      void profileService
        .updateProfile(signedIn.uid, { lastLogin: new Date().toISOString() })
        .catch((err) => console.error('No se pudo actualizar el perfil:', err));
      router.replace('/dashboard');
    } catch (err) {
      setError(authErrorMessage(err));
      setPending(null);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setPending('google');
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(authErrorMessage(err));
      setPending(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Bienvenido de nuevo</h1>
      <p className="mt-2 text-sm text-slate-400">Entra para ver tus rutas y lugares guardados.</p>

      <Button
        variant="secondary"
        size="lg"
        className="mt-8 w-full"
        onClick={handleGoogleLogin}
        disabled={pending !== null}
      >
        {pending === 'google' ? <Spinner className="h-4 w-4" /> : <GoogleIcon />}
        Continuar con Google
      </Button>

      <div className="my-8 flex items-center gap-4 text-xs text-slate-600">
        <span className="h-px flex-1 bg-white/[0.07]" />o con tu correo
        <span className="h-px flex-1 bg-white/[0.07]" />
      </div>

      <form onSubmit={handleEmailLogin} className="space-y-5" noValidate>
        <Field label="Correo electrónico" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
          />
        </Field>
        <Field label="Contraseña" htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>

        <AnimatePresence>
          {error && (
            <motion.p
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-sm text-red-300"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <Button type="submit" size="lg" className="w-full" disabled={pending !== null || !email || !password}>
          {pending === 'email' && <Spinner className="h-4 w-4 border-slate-950/30 border-t-slate-950" />}
          Iniciar sesión
        </Button>
      </form>

      <p className="mt-8 text-sm text-slate-500">
        ¿Aún no tienes cuenta?{' '}
        <Link href="/register" className="text-slate-200 underline decoration-white/20 underline-offset-4 hover:decoration-sky-300">
          Crear una
        </Link>
      </p>
    </div>
  );
}
