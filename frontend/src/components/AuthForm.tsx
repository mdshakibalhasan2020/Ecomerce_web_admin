'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ErrorNote } from './States';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = mode === 'login'
        ? await login(form.email, form.password)
        : await register(form.name, form.email, form.password);
      router.push(next || (user.role === 'admin' ? '/admin' : '/'));
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  const other = mode === 'login' ? '/register' : '/login';
  const otherHref = next ? `${other}?next=${encodeURIComponent(next)}` : other;

  return (
    <div className="mx-auto max-w-md pt-16">
      <h1 className="text-4xl font-extrabold">{mode === 'login' ? 'Sign in' : 'Create an account'}</h1>
      <p className="mt-2 text-muted">
        {mode === 'login' ? 'Sign in to check out and see your orders.' : 'You need an account to place and track orders.'}
      </p>
      <form onSubmit={submit} className="panel mt-8 space-y-5 p-6">
        {error && <ErrorNote message={error} />}
        {mode === 'register' && (
          <div><label className="label" htmlFor="name">Name</label><input id="name" className="input" required minLength={2} value={form.name} onChange={set('name')} autoComplete="name" /></div>
        )}
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" required value={form.email} onChange={set('email')} autoComplete="email" /></div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" className="input" required minLength={mode === 'register' ? 6 : 1} value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          {mode === 'register' && <p className="mt-1.5 text-xs text-muted">At least 6 characters.</p>}
        </div>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {mode === 'login' ? 'New here? ' : 'Already have an account? '}
        <Link href={otherHref} className="font-semibold text-moss underline">{mode === 'login' ? 'Create an account' : 'Sign in'}</Link>
      </p>
    </div>
  );
}
