import { getAdmin, saveSettings } from '@/lib/admin/actions';
import { SETTINGS_FIELDS } from '@/lib/admin/resources';
import Link from 'next/link';
export default async function Settings({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const a = (await getAdmin())!; if (a.role !== 'admin') return <p className="card p-6">Admins only.</p>;
  const { data } = await a.db.from('site_settings').select('key,value'); const s = Object.fromEntries((data || []).map((r: any) => [r.key, r.value]));
  return (<div className="max-w-2xl"><h1 className="font-display text-3xl font-bold">Settings &amp; AdSense</h1>
    {searchParams.ok && <p className="mt-3 rounded-lg bg-accent2/10 p-3 text-sm text-accent2">{searchParams.ok}</p>}{searchParams.error && <p role="alert" className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{searchParams.error}</p>}
    <form action={saveSettings} className="mt-6 space-y-4">{SETTINGS_FIELDS.map((f) => (<div key={f.key}><label className="label" htmlFor={f.key}>{f.label}</label>
      {f.type === 'textarea' ? <textarea id={f.key} name={f.key} rows={4} defaultValue={s[f.key]} className="input" />
        : f.type === 'bool' ? <span className="flex items-center gap-2 text-sm"><input id={f.key} name={f.key} type="checkbox" defaultChecked={s[f.key] === 'true'} className="h-4 w-4" />{s[f.key] === 'true' ? 'Currently on' : 'Currently off'}</span>
        : <input id={f.key} name={f.key} defaultValue={s[f.key]} className="input" />}
      {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}</div>))}<button className="btn-primary">Save settings</button></form>
    <p className="mt-6 text-sm text-muted">Check what Google sees: <Link className="text-accent underline" href="/ads.txt" target="_blank">/ads.txt</Link> · <Link className="text-accent underline" href="/sitemap.xml" target="_blank">/sitemap.xml</Link> · <Link className="text-accent underline" href="/robots.txt" target="_blank">/robots.txt</Link>. Changes reach public pages within about 5 minutes.</p>
    <p className="mt-2 text-sm text-muted">Preview ad placements on the live site: <Link className="text-accent underline" href="/?adpreview=1" target="_blank">homepage</Link> (append <code>?adpreview=1</code> to any URL).</p></div>);
}
