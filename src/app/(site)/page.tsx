import type { Metadata } from 'next';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { getHomeSections, getSettings, getCategories } from '@/lib/data';
import HomeSection from '@/components/HomeSection';
import AdSlot from '@/components/AdSlot';
export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: '/' }, openGraph: { url: '/' } };
export default async function Home() {
  const [sections, s, cats] = await Promise.all([getHomeSections(), getSettings(), getCategories()]);
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center md:py-24">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">{s.tagline || 'Jobs across India'}</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] md:text-6xl">Find the opening that fits your <em className="text-accent">next chapter</em>.</h1>
          <form action="/jobs" role="search" className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-3xl border border-line bg-surface p-2 shadow-sm sm:flex-row">
            <label htmlFor="hero-q" className="sr-only">Search</label>
            <div className="relative flex-1"><Search className="absolute left-4 top-3.5 h-5 w-5 text-muted" />
              <input id="hero-q" name="q" placeholder="Job title, company, skill or qualification" className="w-full rounded-2xl bg-transparent py-3 pl-12 pr-3 outline-none" /></div>
            <button className="btn-primary py-3">Search jobs</button>
          </form>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {[['Freshers', '/jobs?exp=fresher'], ['Government', '/jobs?sector=government'], ['Remote', '/jobs?mode=remote'], ['Internships', '/jobs?type=internship']].map(([l, h]) => <Link key={l} href={h} className="chip hover:border-accent hover:text-accent">{l}</Link>)}
            {cats.filter((c: any) => c.is_featured).slice(0, 3).map((c: any) => <Link key={c.id} href={`/category/${c.slug}`} className="chip hover:border-accent hover:text-accent">{c.name}</Link>)}
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4"><AdSlot slot="home_top" /></div>
      {sections.length === 0 && <p className="py-20 text-center text-muted">No homepage sections are enabled. Configure them in the admin panel.</p>}
      {sections.map((sec: any, i: number) => (
        <div key={sec.id}>
          <HomeSection s={sec} />
          {(i + 1) % 3 === 0 && i < sections.length - 1 && <div className="mx-auto max-w-7xl px-4"><AdSlot slot="home_between" /></div>}
        </div>
      ))}
    </>
  );
}
