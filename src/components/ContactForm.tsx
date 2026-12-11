'use client';
import { useFormState, useFormStatus } from 'react-dom';
import { sendContact } from '@/lib/actions';
function Submit() { const { pending } = useFormStatus(); return <button disabled={pending} className="btn-primary">{pending ? 'Sending…' : 'Send message'}</button>; }
export default function ContactForm() {
  const [st, action] = useFormState(sendContact, null as any);
  if (st?.ok) return <p role="status" className="card p-6 text-accent2">{st.msg}</p>;
  return (
    <form action={action} className="space-y-4">
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">Your name</label><input id="c-name" name="name" required maxLength={100} autoComplete="name" className="input" /></div>
        <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" className="input" /></div>
      </div>
      <div><label className="label" htmlFor="c-subject">Topic</label>
        <select id="c-subject" name="subject" className="input" defaultValue="General question">
          <option>General question</option><option>Correction to a job listing</option><option>Report a suspicious listing</option><option>Employer or recruiter enquiry</option><option>Privacy or data request</option><option>Advertising</option>
        </select></div>
      <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" name="message" required minLength={10} maxLength={5000} rows={6} className="input" placeholder="If this is about a job, include its link." /></div>
      <div className="flex flex-wrap items-center gap-3"><Submit />{st && !st.ok && <p role="alert" className="text-sm text-red-500">{st.msg}</p>}</div>
      <p className="text-xs text-muted">We use your details only to reply. See our <a className="text-accent underline" href="/p/privacy-policy">privacy policy</a>.</p>
    </form>
  );
}
