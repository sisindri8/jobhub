import type { Metadata } from 'next';
import Link from 'next/link';
import { getArticles } from '@/lib/data';
export const revalidate = 60;
export const metadata: Metadata = { title: 'Career resources', description: 'Interview preparation, resume tips and exam updates.', alternates: { canonical: '/articles' }, openGraph: { title: 'Career resources', description: 'Interview preparation, resume tips and exam updates.', url: '/articles' } };
export default async function Page() {
  const arts = await getArticles(60);
  return (<div className="mx-auto max-w-5xl px-4 py-10"><h1 className="font-display text-4xl font-bold">Career resources</h1>
    {arts.length === 0 ? <p className="card mt-6 p-10 text-center text-muted">No articles published yet.</p> :
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{arts.map((a: any) => <Link key={a.id} href={`/articles/${a.slug}`} className="card group p-5 transition hover:border-accent">
        {a.tag && <span className="chip mb-2">{a.tag}</span>}<h2 className="font-display text-xl font-semibold group-hover:text-accent">{a.title}</h2><p className="mt-1 line-clamp-3 text-sm text-muted">{a.excerpt}</p></Link>)}</div>}</div>);
}
