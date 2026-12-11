'use client';
import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
export default function Countdown({ deadline }: { deadline: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);
  const end = new Date(deadline + 'T23:59:59').getTime();
  if (now === null) return <div className="h-9" />;
  const ms = end - now;
  if (ms <= 0) return <p className="chip border-red-500/40 text-red-500"><Timer className="h-3.5 w-3.5" />Applications closed</p>;
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return <p className={`chip ${d < 3 ? 'border-accent/50 text-accent' : ''}`}><Timer className="h-3.5 w-3.5" /><span className="tabular-nums">{d}d {h}h {m}m left to apply</span></p>;
}
