import Link from 'next/link';
import { getAdmin } from '@/lib/admin/actions';
import { today } from '@/lib/utils';
export default async function Dashboard() {
  const a = (await getAdmin())!; const db = a.db; const t = today(); const soon = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const cnt = async (q: any) => (await q).count || 0; const head = { count: 'exact' as const, head: true };
  const [pub, draft, exp, expSoon, cats, cos, reports, subs, views, top, recent, slots, settings, logs] = await Promise.all([
    cnt(db.from('jobs').select('id', head).eq('status', 'published')), cnt(db.from('jobs').select('id', head).eq('status', 'draft')),
    cnt(db.from('jobs').select('id', head).or(`status.eq.expired,and(status.eq.published,deadline.lt.${t})`)), cnt(db.from('jobs').select('id', head).eq('status', 'published').gte('deadline', t).lte('deadline', soon)),
    cnt(db.from('categories').select('id', head)), cnt(db.from('companies').select('id', head)), cnt(db.from('job_reports').select('id', head).eq('resolved', false)), cnt(db.from('newsletter_subscribers').select('id', head)),
    db.from('jobs').select('views').limit(10000), db.from('jobs').select('id,title,views').order('views', { ascending: false }).limit(6),
    db.from('jobs').select('id,title,status,created_at').order('created_at', { ascending: false }).limit(6), db.from('ad_slots').select('enabled,ad_slot_id'),
    db.from('site_settings').select('value').eq('key', 'adsense_publisher_id').maybeSingle(), db.from('activity_logs').select('action,resource,created_at').order('created_at', { ascending: false }).limit(8),
  ]);
  const totalViews = (views.data || []).reduce((s: number, r: any) => s + (r.views || 0), 0); const max = Math.max(1, ...(top.data || []).map((j: any) => j.views));
  const enabled = (slots.data || []).filter((s: any) => s.enabled); const live = enabled.filter((s: any) => s.ad_slot_id).length; const hasPub = !!settings.data?.value;
  const Stat = ({ l, v, href }: { l: string; v: number | string; href?: string }) => <Link href={href || '#'} className="card p-4 transition hover:border-accent"><p className="text-xs font-semibold uppercase tracking-wide text-muted">{l}</p><p className="mt-1 font-display text-3xl font-bold tabular-nums">{v}</p></Link>;
  return (<div className="space-y-8"><h1 className="font-display text-3xl font-bold">Dashboard</h1>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat l="Published jobs" v={pub} href="/admin/jobs?status=published" /><Stat l="Drafts" v={draft} href="/admin/jobs?status=draft" /><Stat l="Expired" v={exp} href="/admin/jobs?status=expired" /><Stat l="Expiring in 7 days" v={expSoon} />
      <Stat l="Categories" v={cats} href="/admin/categories" /><Stat l="Companies" v={cos} href="/admin/companies" /><Stat l="Total job views" v={totalViews.toLocaleString('en-IN')} /><Stat l="Open reports" v={reports} href="/admin/reports" /></div>
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card p-5"><h2 className="font-display text-xl font-bold">Most viewed jobs</h2><ul className="mt-3 space-y-3">{(top.data || []).map((j: any) => (<li key={j.id}><div className="flex justify-between text-sm"><Link href={`/admin/jobs/${j.id}`} className="truncate hover:text-accent">{j.title}</Link><span className="tabular-nums text-muted">{j.views}</span></div>
        <div className="mt-1 h-1.5 rounded bg-line"><div className="h-1.5 rounded bg-accent" style={{ width: `${(j.views / max) * 100}%` }} /></div></li>))}{!top.data?.length && <p className="text-sm text-muted">No data yet.</p>}</ul></section>
      <section className="card p-5"><h2 className="font-display text-xl font-bold">Recently created</h2><ul className="mt-3 divide-y divide-line text-sm">{(recent.data || []).map((j: any) => <li key={j.id} className="flex justify-between gap-3 py-2"><Link href={`/admin/jobs/${j.id}`} className="truncate hover:text-accent">{j.title}</Link><span className="chip">{j.status}</span></li>)}{!recent.data?.length && <p className="text-muted">No jobs yet — <Link className="text-accent underline" href="/admin/jobs/new">create the first one</Link>.</p>}</ul></section>
      <section className="card p-5"><h2 className="font-display text-xl font-bold">AdSense status</h2><ul className="mt-3 space-y-1 text-sm"><li>Publisher ID: <strong>{hasPub ? 'configured' : 'not set'}</strong></li><li>Slots enabled: <strong>{enabled.length}</strong> · with slot ID: <strong>{live}</strong></li></ul>
        {a.role === 'admin' && <Link href="/admin/ads" className="btn-ghost mt-3">Manage ad slots</Link>}</section>
      <section className="card p-5"><h2 className="font-display text-xl font-bold">Activity</h2><ul className="mt-3 space-y-1 text-sm text-muted">{(logs.data || []).map((l: any, i: number) => <li key={i}>{l.action} · {l.resource} · {new Date(l.created_at).toLocaleString('en-IN')}</li>)}{!logs.data?.length && <li>{a.role === 'admin' ? 'No activity yet.' : 'Visible to admins only.'}</li>}</ul>
        <p className="mt-2 text-xs text-muted">Subscribers: {subs}</p></section></div></div>);
}
