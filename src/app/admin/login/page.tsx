'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { browserClient } from '@/lib/supabase/client';
export default function Login() {
  const r = useRouter(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr(''); const fd = new FormData(e.currentTarget);
    const { error } = await browserClient().auth.signInWithPassword({ email: String(fd.get('email')), password: String(fd.get('password')) });
    setBusy(false); if (error) return setErr('Invalid email or password.'); r.replace('/admin'); r.refresh();
  }
  return (<main className="grid min-h-screen place-items-center px-4"><form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-8">
    <h1 className="font-display text-3xl font-bold">Admin sign in</h1>
    <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="input" /></div>
    <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
    {err && <p role="alert" className="text-sm text-red-500">{err}</p>}<button disabled={busy} className="btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button></form></main>);
}
