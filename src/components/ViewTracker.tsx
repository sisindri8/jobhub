'use client';
import { useEffect } from 'react';
import { browserClient } from '@/lib/supabase/client';
export default function ViewTracker({ id }: { id: string }) {
  useEffect(() => {
    try {
      const rec: string[] = JSON.parse(localStorage.getItem('recent_jobs') || '[]');
      localStorage.setItem('recent_jobs', JSON.stringify([id, ...rec.filter((x) => x !== id)].slice(0, 12)));
      const k = `viewed_${id}`; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1');
      browserClient().rpc('increment_job_views', { p_id: id }).then(() => {});
    } catch {}
  }, [id]);
  return null;
}
