'use client';
import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, Link2, Share2 } from 'lucide-react';
import { SITE_URL } from '@/lib/utils';

export function getSaved(): string[] { try { return JSON.parse(localStorage.getItem('saved_jobs') || '[]'); } catch { return []; } }
export default function JobActions({ id, slug, title, compact = true }: { id: string; slug: string; title: string; compact?: boolean }) {
  const [saved, setSaved] = useState(false); const [copied, setCopied] = useState(false);
  useEffect(() => setSaved(getSaved().includes(id)), [id]);
  const url = `${SITE_URL}/jobs/${slug}`;
  const toggle = (e: React.MouseEvent) => {
    e.preventDefault(); const cur = getSaved(); const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur].slice(0, 100);
    try { localStorage.setItem('saved_jobs', JSON.stringify(next)); } catch {}
    setSaved(next.includes(id));
  };
  const copy = async (e: React.MouseEvent) => { e.preventDefault(); try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} };
  const wa = `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`;
  const b = 'relative z-10 inline-flex items-center gap-1.5 rounded-full p-2 text-muted transition hover:bg-line/60 hover:text-ink';
  return (
    <div className="flex items-center gap-0.5">
      <button onClick={toggle} aria-pressed={saved} aria-label={saved ? 'Remove bookmark' : 'Save job'} className={b}>
        {saved ? <BookmarkCheck className="h-[18px] w-[18px] text-accent" /> : <Bookmark className="h-[18px] w-[18px]" />}{!compact && <span className="text-sm">{saved ? 'Saved' : 'Save'}</span>}</button>
      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" className={b}><Share2 className="h-[18px] w-[18px]" />{!compact && <span className="text-sm">WhatsApp</span>}</a>
      <button onClick={copy} aria-label="Copy link" className={b}><Link2 className="h-[18px] w-[18px]" />{(!compact || copied) && <span className="text-sm">{copied ? 'Copied' : 'Copy link'}</span>}</button>
    </div>
  );
}
