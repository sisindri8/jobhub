import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Clock, ShieldAlert } from 'lucide-react';
import { getSettings } from '@/lib/data';
import ContactForm from '@/components/ContactForm';
export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Contact the JobHub team about job listings, corrections, privacy requests or partnerships.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact us', description: 'Get in touch with the JobHub editorial and support team.', url: '/contact' },
};
export default async function Contact() {
  const s = await getSettings(); const email = (s.contact_email || '').trim(); const name = s.site_name || 'JobHub';
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold">Contact us</h1>
      <p className="mt-2 max-w-2xl text-muted">Questions about a listing, a correction, or a privacy request — write to the {name} team and a person will read it.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <section aria-labelledby="form-h"><h2 id="form-h" className="sr-only">Send a message</h2><div className="card p-6"><ContactForm /></div></section>
        <aside className="space-y-4 text-sm">
          {email && <div className="card flex gap-3 p-4"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" /><div><p className="font-semibold">Email</p><a className="break-all text-accent underline" href={`mailto:${email}`}>{email}</a></div></div>}
          <div className="card flex gap-3 p-4"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" /><div><p className="font-semibold">Response time</p><p className="text-muted">We aim to reply within 2 working days (Monday–Friday, IST).</p></div></div>
          <div className="card flex gap-3 p-4"><ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-accent" /><div><p className="font-semibold">We are not the employer</p><p className="text-muted">We can’t check application status or forward CVs. Contact the recruiting organisation through the official link on each job. We never charge fees to apply.</p></div></div>
          <p className="text-muted">Read more: <Link className="text-accent underline" href="/p/about">About us</Link>, <Link className="text-accent underline" href="/p/disclaimer">Disclaimer</Link>.</p>
        </aside>
      </div>
    </div>
  );
}
