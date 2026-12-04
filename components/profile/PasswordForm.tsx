'use client';

import { useState } from 'react';
import { updatePassword } from '@/services/auth.service';
import Button from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';

export default function PasswordForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (password !== confirmPassword) return setError('Las contraseñas no coinciden.');

    setSaving(true);
    const { error: updateError } = await updatePassword(password);
    setSaving(false);

    if (updateError) return setError(updateError.message);

    setPassword('');
    setConfirmPassword('');
    setMessage('Contraseña actualizada.');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Nueva contraseña" htmlFor="new-password">
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Field label="Confírmala" htmlFor="confirm-password">
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </Field>
      </div>
      <div className="flex items-center justify-end gap-4">
        {error && <p className="mr-auto text-sm text-red-300">{error}</p>}
        {message && <p className="mr-auto text-sm text-emerald-300">{message}</p>}
        <Button type="submit" variant="secondary" disabled={saving || !password}>
          Cambiar contraseña
        </Button>
      </div>
    </form>
  );
}
