'use client';
import { useEffect, useState } from 'react';
export default function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => { const f = () => { const h = document.documentElement; setP(Math.min(100, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100)); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <div className="no-print fixed left-0 top-0 z-50 h-0.5 bg-accent transition-[width]" style={{ width: `${p}%` }} role="progressbar" aria-label="Reading progress" aria-valuenow={Math.round(p)} />;
}
