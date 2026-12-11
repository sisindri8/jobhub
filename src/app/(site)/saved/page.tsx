import type { Metadata } from 'next';
import LocalJobs from '@/components/LocalJobs';
export const metadata: Metadata = { title: 'Saved jobs', robots: { index: false } };
export default function Saved() {
  return <div className="mx-auto max-w-4xl px-4 py-10"><h1 className="font-display text-4xl font-bold">Saved jobs</h1>
    <p className="mb-6 mt-1 text-sm text-muted">Saved on this device. No account needed.</p><LocalJobs storageKey="saved_jobs" empty="You haven’t saved any jobs yet." /></div>;
}
