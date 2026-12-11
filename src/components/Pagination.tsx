import Link from 'next/link';
export default function Pagination({ page, pages, base, params }: { page: number; pages: number; base: string; params: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => { const u = new URLSearchParams(); Object.entries(params).forEach(([k, v]) => v && k !== 'page' && u.set(k, v)); if (p > 1) u.set('page', String(p)); const s = u.toString(); return s ? `${base}?${s}` : base; };
  const nums = Array.from(new Set([1, page - 1, page, page + 1, pages])).filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link className="btn-ghost" href={href(page - 1)} rel="prev">Previous</Link>}
      {nums.map((n, i) => (<span key={n} className="flex items-center gap-2">{i > 0 && n - nums[i - 1] > 1 && <span className="text-muted">…</span>}
        <Link href={href(n)} aria-current={n === page ? 'page' : undefined} className={n === page ? 'btn bg-ink text-bg' : 'btn-ghost'}>{n}</Link></span>))}
      {page < pages && <Link className="btn-ghost" href={href(page + 1)} rel="next">Next</Link>}
    </nav>
  );
}
