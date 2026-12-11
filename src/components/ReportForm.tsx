'use client';
import { useFormState } from 'react-dom';
import { Flag } from 'lucide-react';
import { reportJob } from '@/lib/actions';
export default function ReportForm({ jobId }: { jobId: string }) {
  const [st, action] = useFormState(reportJob, null as any);
  return (
    <details className="no-print rounded-xl border border-line p-3 text-sm">
      <summary className="flex cursor-pointer items-center gap-2 text-muted"><Flag className="h-4 w-4" />Report incorrect or suspicious listing</summary>
      <form action={action} className="mt-3 space-y-2">
        <input type="hidden" name="job_id" value={jobId} /><input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <label className="label" htmlFor="rr">Reason</label>
        <select id="rr" name="reason" required className="input"><option value="">Select</option><option>Wrong or outdated information</option><option>Apply link broken</option><option>Asks for money / suspicious</option><option>Job already closed</option><option>Other</option></select>
        <label className="label" htmlFor="rd">Details (optional)</label><textarea id="rd" name="details" maxLength={1000} rows={3} className="input" />
        <button className="btn-ghost">Send report</button>{st && <p role="status" className={st.ok ? 'text-accent2' : 'text-red-500'}>{st.msg}</p>}
      </form>
    </details>
  );
}
