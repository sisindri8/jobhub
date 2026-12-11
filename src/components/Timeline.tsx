import { fmtDate } from '@/lib/utils';
export default function Timeline({ items }: { items: { label: string; date?: string | null; hot?: boolean }[] }) {
  const rows = items.filter((i) => i.date); if (!rows.length) return null;
  return (
    <section aria-labelledby="dates"><h2 id="dates" className="font-display text-2xl font-bold">Important dates</h2>
      <ol className="mt-4 border-l-2 border-line pl-6">{rows.map((r) => (
        <li key={r.label} className="relative pb-5 last:pb-0"><span className={`absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-bg ${r.hot ? 'bg-accent' : 'bg-accent2'}`} />
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{r.label}</p><p className={`font-semibold ${r.hot ? 'text-accent' : ''}`}>{fmtDate(r.date)}</p></li>))}</ol></section>
  );
}
