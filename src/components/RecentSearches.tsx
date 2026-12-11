'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
export default function RecentSearches({ current, base }: { current?: string; base: string }) {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    let l: string[] = []; try { l = JSON.parse(localStorage.getItem('recent_searches') || '[]'); } catch {}
    if (current && current.trim()) { l = [current.trim(), ...l.filter((x) => x !== current.trim())].slice(0, 6); try { localStorage.setItem('recent_searches', JSON.stringify(l)); } catch {} }
    setList(l);
  }, [current]);
  if (!list.length) return null;
  return (<div className="mt-5 border-t border-line pt-4"><p className="label">Recent searches</p>
    <div className="flex flex-wrap gap-1.5">{list.map((s) => <Link key={s} className="chip" href={`${base}?q=${encodeURIComponent(s)}`}>{s}</Link>)}</div>
    <button onClick={() => { try { localStorage.removeItem('recent_searches'); } catch {} setList([]); }} className="mt-2 text-xs text-muted underline">Clear history</button></div>);
}
