'use client';

import { useState } from 'react';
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

export default function RegisterPage() {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<'email' | 'google' | null>(null);

  const handleEmailRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setPending('email');
    try {
      const { user } = await authService.register(email.trim(), password, name.trim());
      await profileService.updateProfile(user.uid, {
        name: name.trim(),
        email: user.email,
        createdAt: new Date().toISOString(),
      });
      router.push('/dashboard');
    } catch (err) {
      setError(authErrorMessage(err));
      setPending(null);
    }
  };

  // Usa el mismo flujo que /login: crea o actualiza el perfil y redirige.
  const handleGoogleRegister = async () => {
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
      <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Crea tu cuenta</h1>
      <p className="mt-2 text-sm text-slate-400">Guarda lugares, sigue rutas y úsalo sin conexión.</p>

      <Button
        variant="secondary"
        size="lg"
        className="mt-8 w-full"
        onClick={handleGoogleRegister}
        disabled={pending !== null}
      >
        {pending === 'google' ? <Spinner className="h-4 w-4" /> : <GoogleIcon />}
        Continuar con Google
      </Button>

      <div className="my-8 flex items-center gap-4 text-xs text-slate-600">
        <span className="h-px flex-1 bg-white/[0.07]" />o con tu correo
        <span className="h-px flex-1 bg-white/[0.07]" />
      </div>

      <form onSubmit={handleEmailRegister} className="space-y-5" noValidate>
        <Field label="Nombre" htmlFor="name">
          <Input
            id="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Juan Pérez"
          />
        </Field>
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
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Contraseña" htmlFor="password">
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6"
            />
          </Field>
          <Field label="Confírmala" htmlFor="confirm">
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••"
            />
          </Field>
        </div>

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

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={pending !== null || !name || !email || !password || !confirmPassword}
        >
          {pending === 'email' && <Spinner className="h-4 w-4 border-slate-950/30 border-t-slate-950" />}
          Crear cuenta
        </Button>
      </form>

      <p className="mt-8 text-sm text-slate-500">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="text-slate-200 underline decoration-white/20 underline-offset-4 hover:decoration-sky-300">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
