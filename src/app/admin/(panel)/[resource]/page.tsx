import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdmin, bulkAction } from '@/lib/admin/actions';
import { getResource } from '@/lib/admin/resources';
import { fmtDate } from '@/lib/utils';
import ConfirmButton from '@/components/admin/ConfirmButton';
import SelectAll from '@/components/admin/SelectAll';
const get = (o: any, p: string) => p.split('.').reduce((x, k) => x?.[k], o);
export default async function List({ params, searchParams }: { params: { resource: string }; searchParams: Record<string, string | undefined> }) {
  const r = getResource(params.resource); if (!r) notFound(); const a = (await getAdmin())!;
  if (r.role === 'admin' && a.role !== 'admin') return <p className="card p-6">Admins only.</p>;
  const page = Math.max(1, parseInt(searchParams.page || '1') || 1); const size = 25;
  let q = a.db.from(r.table).select(r.select || '*', { count: 'exact' });
  if (searchParams.q && r.searchCols.length) q = q.or(r.searchCols.map((c) => `${c}.ilike.%${searchParams.q!.replace(/[%,()*]/g, ' ')}%`).join(','));
  if (searchParams.status && r.statusFilter?.includes(searchParams.status)) q = q.eq('status', searchParams.status);
  const { data, count, error } = await q.order(r.orderBy, { ascending: !!r.ascending }).range((page - 1) * size, page * size - 1);
  const idCol = r.idCol || 'id'; const pages = Math.ceil((count || 0) / size);
  const link = (p: number) => { const u = new URLSearchParams(); Object.entries(searchParams).forEach(([k, v]) => v && k !== 'page' && u.set(k, v)); u.set('page', String(p)); return `/admin/${r.key}?${u}`; };
  return (<div><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl font-bold">{r.title}</h1>
    {r.canCreate !== false && <Link href={`/admin/${r.key}/new`} className="btn-primary">+ New {r.singular}</Link>}</div>
    {searchParams.ok && <p role="status" className="mt-3 rounded-lg bg-accent2/10 p-3 text-sm text-accent2">{searchParams.ok}</p>}{(searchParams.error || error) && <p role="alert" className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{searchParams.error || error?.message}</p>}
    <form className="mt-4 flex flex-wrap gap-2">{r.searchCols.length > 0 && <input name="q" defaultValue={searchParams.q} placeholder="Search…" aria-label="Search" className="input max-w-xs" />}
      {r.statusFilter && <select name="status" defaultValue={searchParams.status || ''} aria-label="Status" className="input w-auto"><option value="">All statuses</option>{r.statusFilter.map((s) => <option key={s}>{s}</option>)}</select>}
      <button className="btn-ghost">Filter</button></form>
    <form action={bulkAction} className="mt-4"><input type="hidden" name="_resource" value={r.key} />
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface"><table className="w-full text-left text-sm"><thead className="border-b border-line text-xs uppercase text-muted"><tr>
        {r.bulk && <th className="w-8 p-3"><SelectAll /></th>}{r.columns.map((c) => <th key={c.name} className="p-3">{c.label}</th>)}{r.canEdit !== false && <th className="p-3" />}</tr></thead>
        <tbody className="divide-y divide-line">{(data || []).map((row: any) => (<tr key={row[idCol]} className="hover:bg-bg">
          {r.bulk && <td className="p-3"><input type="checkbox" name="ids" value={row[idCol]} aria-label="Select row" /></td>}
          {r.columns.map((c) => { const v = get(row, c.name); return <td key={c.name} className="max-w-[260px] truncate p-3">{c.kind === 'bool' ? (v ? '✓' : '—') : c.kind === 'date' ? fmtDate(v) : c.kind === 'badge' ? <span className="chip">{v}</span> : String(v ?? '')}</td>; })}
          {r.canEdit !== false && <td className="p-3 text-right"><Link className="text-accent underline" href={`/admin/${r.key}/${row[idCol]}`}>Edit</Link></td>}</tr>))}
          {!data?.length && <tr><td colSpan={9} className="p-10 text-center text-muted">Nothing here yet.</td></tr>}</tbody></table></div>
      {r.bulk && <div className="mt-3 flex flex-wrap items-center gap-2"><select name="_action" aria-label="Bulk action" className="input w-auto">{r.bulk.map((b) => <option key={b} value={b}>{b}</option>)}</select>
        <ConfirmButton message="Permanently delete the selected items?">Apply to selected</ConfirmButton></div>}</form>
    {pages > 1 && <div className="mt-4 flex gap-2 text-sm">{page > 1 && <Link className="btn-ghost" href={link(page - 1)}>Prev</Link>}<span className="px-2 py-2 text-muted">Page {page} / {pages}</span>{page < pages && <Link className="btn-ghost" href={link(page + 1)}>Next</Link>}</div>}</div>);
}
