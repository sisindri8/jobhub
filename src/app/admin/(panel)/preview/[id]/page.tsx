import { notFound } from 'next/navigation';
import { getAdmin } from '@/lib/admin/actions';
import { clean } from '@/lib/sanitize';
import { fmtDate, fmtSalary } from '@/lib/utils';
// Simplified draft preview rendered with the editor's session (public pages cannot see drafts).
export default async function Preview({ params }: { params: { id: string } }) {
  const a = (await getAdmin())!; const { data: j } = await a.db.from('jobs').select('*, company:companies(name)').eq('id', params.id).maybeSingle(); if (!j) notFound();
  const B = ({ t, h }: { t: string; h?: string | null }) => h ? <section><h2 className="font-display text-2xl font-bold">{t}</h2><div className="prose-job" dangerouslySetInnerHTML={{ __html: clean(h) }} /></section> : null;
  return (<div className="mx-auto max-w-3xl space-y-6"><p className="rounded-lg bg-accent/10 p-3 text-sm text-accent">Preview · status: <strong>{j.status}</strong>. Layout is simplified; the live page adds ads, eligibility checker and related jobs.</p>
    <h1 className="font-display text-4xl font-bold">{j.title}</h1><p className="text-muted">{j.company?.name} · {j.location} · {fmtSalary(j) || 'Salary not shown'} · Deadline {fmtDate(j.deadline) || '—'}</p>
    <B t="Description" h={j.description} /><B t="Responsibilities" h={j.responsibilities} /><B t="Qualifications" h={j.qualifications} /><B t="Benefits" h={j.benefits} /><B t="Selection process" h={j.selection_process} /><B t="Documents" h={j.documents_required} />
    <p className="text-sm">Apply URL: <a className="text-accent underline" href={j.apply_url} target="_blank" rel="noopener noreferrer nofollow">{j.apply_url}</a></p></div>);
}
