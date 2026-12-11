import Link from 'next/link';
import { getJobs, getCategories, getCompanies, getArticles, SOURCES } from '@/lib/data';
import JobCard from './JobCard';
import Newsletter from './Newsletter';
import { cx } from '@/lib/utils';

const wrap = (layout: string) => cx(layout === 'grid' && 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3', layout === 'list' && 'grid gap-3 lg:grid-cols-2',
  layout === 'scroll' && '-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 [&>*]:w-[300px] [&>*]:shrink-0 [&>*]:snap-start');
function Head({ s, href }: { s: any; href?: string }) {
  return (<div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="font-display text-2xl font-bold md:text-3xl">{s.title}</h2>
    {s.subtitle && <p className="text-sm text-muted">{s.subtitle}</p>}</div>{href && <Link href={href} className="shrink-0 text-sm font-semibold text-accent hover:underline">View all →</Link>}</div>);
}
export default async function HomeSection({ s }: { s: any }) {
  if (s.type === 'newsletter') return <section className="mx-auto max-w-7xl px-4 py-8"><Newsletter title={s.title} subtitle={s.subtitle} /></section>;
  if (s.type === 'categories') {
    const cats = (await getCategories()).filter((c: any) => !c.parent_id).slice(0, s.item_limit);
    return (<section className="mx-auto max-w-7xl px-4 py-8"><Head s={s} href="/jobs" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{cats.map((c: any) => (
        <Link key={c.id} href={`/category/${c.slug}`} className="card group p-4 transition hover:-translate-y-0.5 hover:border-accent">
          <span className="text-2xl transition group-hover:scale-110 inline-block">{c.icon}</span><p className="mt-2 text-sm font-semibold leading-tight">{c.name}</p></Link>))}</div></section>);
  }
  if (s.type === 'companies') {
    const cos = await getCompanies(s.item_limit); if (!cos.length) return null;
    return (<section className="mx-auto max-w-7xl px-4 py-8"><Head s={s} /><div className={wrap('scroll').replace('[&>*]:w-[300px]', '[&>*]:w-[160px]')}>{cos.map((c: any) => (
      <Link key={c.id} href={`/company/${c.slug}`} className="card flex flex-col items-center gap-2 p-4 text-center transition hover:border-accent">
        <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-bg font-display text-xl font-bold text-accent">
          {c.logo_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.logo_url} alt="" loading="lazy" className="h-full w-full object-contain" /> : c.name[0]}</div>
        <span className="text-sm font-semibold">{c.name}</span>{c.industry && <span className="text-xs text-muted">{c.industry}</span>}</Link>))}</div></section>);
  }
  if (s.type === 'articles') {
    const arts = await getArticles(s.item_limit); if (!arts.length) return null;
    return (<section className="mx-auto max-w-7xl px-4 py-8"><Head s={s} href="/articles" /><div className={wrap('grid')}>{arts.map((a: any) => (
      <Link key={a.id} href={`/articles/${a.slug}`} className="card group p-5 transition hover:border-accent">
        {a.tag && <span className="chip mb-2">{a.tag}</span>}<h3 className="font-display text-lg font-semibold group-hover:text-accent">{a.title}</h3>
        <p className="mt-1 line-clamp-3 text-sm text-muted">{a.excerpt}</p></Link>))}</div></section>);
  }
  const base: any = { ...(SOURCES[s.source || 'latest'] || {}) };
  if (s.category_id) { const c = (await getCategories()).find((x: any) => x.id === s.category_id); if (c) base.category = c.slug; }
  const { jobs } = await getJobs({ ...base, pageSize: s.item_limit });
  if (!jobs.length) return null;
  const href = `/jobs?${new URLSearchParams(Object.fromEntries(Object.entries({ sector: base.sector, mode: base.mode, type: base.type, category: base.category, sort: base.sort, exp: base.fresher ? 'fresher' : '' }).filter(([, v]) => v) as [string, string][]))}`;
  return (<section className="mx-auto max-w-7xl px-4 py-8"><Head s={s} href={href} /><div className={wrap(s.layout)}>{jobs.map((j: any) => <JobCard key={j.id} job={j} />)}</div></section>);
}
