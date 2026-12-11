'use server';
import { sb } from './supabase/public';
import { createClient } from '@supabase/supabase-js';
// Public write actions use a no-cache anon client; RLS only allows constrained inserts.
const anon = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
export async function subscribe(_: any, fd: FormData) {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  if (String(fd.get('website') || '')) return { ok: true, msg: 'Subscribed!' }; // honeypot
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return { ok: false, msg: 'Enter a valid email.' };
  const { error } = await anon().from('newsletter_subscribers').insert({ email });
  if (error && error.code !== '23505') return { ok: false, msg: 'Could not subscribe. Try again later.' };
  return { ok: true, msg: 'You’re on the list!' };
}
export async function reportJob(_: any, fd: FormData) {
  const job_id = String(fd.get('job_id') || ''); const reason = String(fd.get('reason') || '').slice(0, 100);
  const details = String(fd.get('details') || '').slice(0, 1000);
  if (String(fd.get('website') || '')) return { ok: true, msg: 'Thanks, we’ll review it.' };
  if (!/^[0-9a-f-]{36}$/.test(job_id) || !reason) return { ok: false, msg: 'Pick a reason.' };
  const { error } = await anon().from('job_reports').insert({ job_id, reason, details });
  return error ? { ok: false, msg: 'Could not send report.' } : { ok: true, msg: 'Thanks, we’ll review it.' };
}
export async function sendContact(_: any, fd: FormData) {
  if (String(fd.get('website') || '')) return { ok: true, msg: 'Thanks — your message has been sent.' }; // honeypot
  const name = String(fd.get('name') || '').trim().slice(0, 100);
  const email = String(fd.get('email') || '').trim().toLowerCase().slice(0, 200);
  const subject = String(fd.get('subject') || '').trim().slice(0, 150);
  const message = String(fd.get('message') || '').trim().slice(0, 5000);
  if (!name) return { ok: false, msg: 'Enter your name.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, msg: 'Enter a valid email so we can reply.' };
  if (message.length < 10) return { ok: false, msg: 'Write a message of at least 10 characters.' };
  const { error } = await anon().from('contact_messages').insert({ name, email, subject: subject || null, message });
  return error ? { ok: false, msg: 'Your message could not be sent. Please email us instead.' } : { ok: true, msg: 'Thanks — your message has been sent. We aim to reply within 2 working days.' };
}
void sb;
