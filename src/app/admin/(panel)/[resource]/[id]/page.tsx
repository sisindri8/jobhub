import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdmin, saveRecord } from '@/lib/admin/actions';
import { getResource, type Field } from '@/lib/admin/resources';
import ImageField from '@/components/admin/ImageField';
import HtmlField from '@/components/admin/HtmlField';
const toIST = (iso?: string | null) => (iso ? new Date(new Date(iso).getTime() + 5.5 * 36e5).toISOString().slice(0, 16) : '');
export default async function Edit({ params, searchParams }: { params: { resource: string; id: string }; searchParams: Record<string, string | undefined> }) {
  const r = getResource(params.resource); if (!r || r.canEdit === false) notFound(); const a = (await getAdmin())!;
  if (r.role === 'admin' && a.role !== 'admin') return <p className="card p-6">Admins only.</p>;
  const isNew = params.id === 'new'; if (isNew && r.canCreate === false) notFound();
  const idCol = r.idCol || 'id'; const row: any = isNew ? { status: r.key === 'pages' ? 'published' : 'draft', enabled: true, show_salary: true } : (await a.db.from(r.table).select('*').eq(idCol, params.id).maybeSingle()).data;
  if (!row) notFound();
  const fkOpts: Record<string, any[]> = {};
  for (const f of r.fields.filter((x) => x.type === 'fk')) fkOpts[f.name] = (await a.db.from(f.fk!.table).select(`id,${f.fk!.label}`).order(f.fk!.label).limit(500)).data || [];
  const val = (f: Field) => { const v = row[f.name]; if (v == null) return ''; if (f.type === 'list') return (v as string[]).join('\n'); if (f.type === 'faq') return (v as any[]).map((x) => `${x.q} || ${x.a}`).join('\n'); if (f.type === 'datetime') return toIST(v); return String(v); };
  return (<div className="max-w-4xl"><Link href={`/admin/${r.key}`} className="text-sm text-muted hover:text-ink">← {r.title}</Link>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl font-bold">{isNew ? `New ${r.singular}` : `Edit ${r.singular}`}</h1>
      {r.key === 'jobs' && !isNew && <div className="flex gap-2"><Link className="btn-ghost" href={`/admin/preview/${row.id}`} target="_blank">Preview</Link>{row.status === 'published' && <Link className="btn-ghost" href={`/jobs/${row.slug}`} target="_blank">View live ↗</Link>}</div>}</div>
    {searchParams.error && <p role="alert" className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{searchParams.error}</p>}
    <form action={saveRecord} className="mt-6 grid gap-4 md:grid-cols-2"><input type="hidden" name="_resource" value={r.key} /><input type="hidden" name="_id" value={isNew ? 'new' : params.id} />
      {r.fields.map((f) => { const wide = f.wide || f.type === 'html' || f.type === 'textarea' || f.type === 'list' || f.type === 'faq' ? 'md:col-span-2' : '';
        return (<div key={f.name} className={wide}>
          {f.type === 'html' ? <HtmlField name={f.name} label={f.label} value={val(f)} /> : f.type === 'image' ? <ImageField name={f.name} label={f.label} value={val(f)} /> :
            f.type === 'bool' ? <label className="flex items-center gap-2 pt-6 text-sm font-medium"><input type="checkbox" name={f.name} defaultChecked={!!row[f.name]} />{f.label}</label> : (<>
              <label className="label" htmlFor={f.name}>{f.label}{f.required && ' *'}</label>
              {f.type === 'select' ? <select id={f.name} name={f.name} defaultValue={val(f)} className="input">{f.options!.map((o) => <option key={o} value={o}>{o || '—'}</option>)}</select>
                : f.type === 'fk' ? <select id={f.name} name={f.name} defaultValue={val(f)} className="input"><option value="">— none —</option>{fkOpts[f.name].map((o: any) => <option key={o.id} value={o.id}>{o[f.fk!.label]}</option>)}</select>
                : f.type === 'textarea' || f.type === 'list' || f.type === 'faq' ? <textarea id={f.name} name={f.name} rows={f.type === 'textarea' ? 3 : 4} defaultValue={val(f)} className="input" />
                : <input id={f.name} name={f.name} defaultValue={val(f)} required={f.required} className="input" type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'datetime' ? 'datetime-local' : f.type === 'url' ? 'url' : 'text'} />}</>)}
          {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}</div>); })}
      <div className="flex gap-2 md:col-span-2"><button className="btn-primary">Save</button><Link href={`/admin/${r.key}`} className="btn-ghost">Cancel</Link></div></form></div>);
}
