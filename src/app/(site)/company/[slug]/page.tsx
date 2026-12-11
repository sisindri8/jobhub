import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { sb } from '@/lib/supabase/public';
import { getJobs } from '@/lib/data';
import { clean } from '@/lib/sanitize';
import JobCard from '@/components/JobCard';
export const revalidate = 60;
const get = async (slug: string) => (await sb().from('companies').select('*').eq('slug', slug).maybeSingle()).data as any;
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = await get(params.slug); if (!c) return {};
  const title = `${c.name} jobs & careers`; const description = `Open positions at ${c.name}${c.industry ? ` (${c.industry})` : ''}, with official apply links.`;
  return { title, description, alternates: { canonical: `/company/${c.slug}` }, openGraph: { title, description, url: `/company/${c.slug}`, images: c.logo_url ? [c.logo_url] : undefined } };
}
export default async function Page({ params }: { params: { slug: string } }) {
  const c = await get(params.slug); if (!c) notFound();
  const { jobs } = await getJobs({ companyId: c.id, pageSize: 24 });
  return (<div className="mx-auto max-w-7xl px-4 py-10">
    <div className="flex items-center gap-4"><div className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border border-line bg-surface font-display text-3xl font-bold text-accent">
      {c.logo_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.logo_url} alt="" className="h-full w-full object-contain" /> : c.name[0]}</div>
      <div><h1 className="font-display text-4xl font-bold">{c.name}</h1><p className="text-muted">{[c.industry, c.headquarters].filter(Boolean).join(' · ')}</p>
        <div className="mt-1 flex gap-3 text-sm">{c.website && <a className="text-accent underline" href={c.website} target="_blank" rel="noopener noreferrer nofollow">Website ↗</a>}{c.careers_url && <a className="text-accent underline" href={c.careers_url} target="_blank" rel="noopener noreferrer nofollow">Careers ↗</a>}</div></div></div>
    {c.description && <div className="prose-job mt-6 max-w-3xl" dangerouslySetInnerHTML={{ __html: clean(c.description) }} />}
    <h2 className="mb-4 mt-10 font-display text-2xl font-bold">Open positions ({jobs.length})</h2>
    {jobs.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{jobs.map((j: any) => <JobCard key={j.id} job={j} />)}</div> : <p className="card p-8 text-center text-muted">No active openings right now.</p>}</div>);
}
