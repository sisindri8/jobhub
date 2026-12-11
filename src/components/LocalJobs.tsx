'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { browserClient } from '@/lib/supabase/client';
import { Bookmark } from 'lucide-react';
export default function LocalJobs({ storageKey, excludeId, empty }: { storageKey: 'recent_jobs' | 'saved_jobs'; excludeId?: string; empty?: string }) {
  const [jobs, setJobs] = useState<any[] | null>(null);
  useEffect(() => {
    let ids: string[] = []; try { ids = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch {}
    ids = ids.filter((i) => i !== excludeId && /^[0-9a-f-]{36}$/.test(i)).slice(0, 12);
    if (!ids.length) { setJobs([]); return; }
    browserClient().from('jobs').select('id,slug,title,location,deadline,company:companies(name)').in('id', ids).eq('status', 'published')
      .then(({ data }) => setJobs((data || []).sort((a: any, b: any) => ids.indexOf(a.id) - ids.indexOf(b.id))));
  }, [storageKey, excludeId]);
  if (jobs === null) return <div className="skeleton h-24" />;
  if (!jobs.length) return empty ? <div className="card flex flex-col items-center p-10 text-center"><Bookmark className="h-8 w-8 text-muted" /><p className="mt-2 text-muted">{empty}</p><Link href="/jobs" className="btn-primary mt-4">Browse jobs</Link></div> : null;
  return <ul className="grid gap-2 sm:grid-cols-2">{jobs.map((j: any) => (
    <li key={j.id}><Link href={`/jobs/${j.slug}`} className="card block p-3 transition hover:border-accent"><p className="font-semibold leading-snug">{j.title}</p>
      <p className="text-xs text-muted">{j.company?.name} {j.location ? `· ${j.location}` : ''}</p></Link></li>))}</ul>;
}
