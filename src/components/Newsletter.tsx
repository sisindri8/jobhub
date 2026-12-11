'use client';
import { useFormState } from 'react-dom';
import { subscribe } from '@/lib/actions';
export default function Newsletter({ title, subtitle }: { title: string; subtitle?: string }) {
  const [st, action] = useFormState(subscribe, null as any);
  return (
    <div className="rounded-3xl bg-ink p-8 text-bg md:p-12">
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      {subtitle && <p className="mt-1 text-bg/70">{subtitle}</p>}
      <form action={action} className="mt-5 flex max-w-md flex-col gap-2 sm:flex-row">
        <label htmlFor="nl" className="sr-only">Email</label>
        <input id="nl" name="email" type="email" required placeholder="you@example.com" className="input flex-1 border-transparent text-ink" />
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <button className="btn-primary">Subscribe</button>
      </form>
      {st && <p role="status" className={`mt-3 text-sm ${st.ok ? 'text-accent2' : 'text-red-400'}`}>{st.msg}</p>}
    </div>
  );
}
