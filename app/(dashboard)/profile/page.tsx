'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { profileService } from '@/services/profile.service';
import PasswordForm from '@/components/profile/PasswordForm';
import Container from '@/components/shared/Container';
import PageHeader from '@/components/shared/PageHeader';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Loader';

export default function ProfilePage() {
  const { user, profile, isAdmin } = useAuth();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  // Últimos valores guardados, para saber si hay cambios pendientes.
  const [baseline, setBaseline] = useState({ name: '', bio: '', location: '' });

  useEffect(() => {
    if (profile) {
      const next = { name: profile.name || '', bio: profile.bio || '', location: profile.location || '' };
      setName(next.name);
      setBio(next.bio);
      setLocation(next.location);
      setBaseline(next);
    }
  }, [profile]);

  const dirty = name !== baseline.name || bio !== baseline.bio || location !== baseline.location;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user?.uid) return;
    try {
      setSaving(true);
      setFeedback(null);
      const next = { name: name.trim(), bio: bio.trim(), location: location.trim() };
      await profileService.updateProfile(user.uid, next);
      setBaseline(next);
      setName(next.name);
      setBio(next.bio);
      setLocation(next.location);
      setFeedback({ type: 'success', message: 'Cambios guardados' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback({ type: 'error', message: (err as Error).message || 'No se pudieron guardar los cambios.' });
    } finally {
      setSaving(false);
    }
  };

  const avatar = profile?.avatar_url || profile?.photoURL || user?.photoURL;
  const displayName = profile?.name || user?.displayName || 'Tu perfil';
  const hasPassword = user?.providerData.some((p) => p.providerId === 'password');

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <PageHeader eyebrow="Perfil" title="Tu cuenta" />

      <div className="mt-12 flex items-center gap-5">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="" referrerPolicy="no-referrer" className="h-16 w-16 rounded-full object-cover ring-1 ring-white/10" />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-xl font-medium text-slate-300 ring-1 ring-white/10">
            {displayName.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-lg font-medium text-slate-50">{displayName}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="truncate text-sm text-slate-500">{user?.email}</span>
            <Badge tone={isAdmin ? 'amber' : 'sky'}>{isAdmin ? 'Administrador' : 'Turista'}</Badge>
          </div>
        </div>
      </div>

      <section className="mt-14 border-t border-white/[0.06] pt-10">
        <h2 className="text-sm font-medium text-slate-300">Datos personales</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="name">
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Desde dónde nos visitas" htmlFor="location">
              <Input
                id="location"
                placeholder="Puebla, CDMX, Tlaxcala…"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Lo que te gusta descubrir" htmlFor="bio">
            <Textarea
              id="bio"
              rows={3}
              placeholder="Haciendas, ecoturismo, gastronomía, ferias…"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </Field>

          <div className="flex items-center justify-end gap-4">
            <AnimatePresence>
              {feedback && (
                <motion.p
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mr-auto flex items-center gap-1.5 text-sm ${feedback.type === 'success' ? 'text-emerald-300' : 'text-red-300'}`}
                >
                  {feedback.type === 'success' && <Check className="h-4 w-4" />}
                  {feedback.message}
                </motion.p>
              )}
            </AnimatePresence>
            <Button type="submit" disabled={saving || !dirty}>
              {saving && <Spinner className="h-4 w-4 border-slate-950/30 border-t-slate-950" />}
              Guardar cambios
            </Button>
          </div>
        </form>
      </section>

      {hasPassword && (
        <section className="mt-14 border-t border-white/[0.06] pt-10">
          <h2 className="text-sm font-medium text-slate-300">Contraseña</h2>
          <div className="mt-6">
            <PasswordForm />
          </div>
        </section>
      )}
    </Container>
  );
}
