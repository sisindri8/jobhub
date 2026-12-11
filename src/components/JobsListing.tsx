import Link from 'next/link';
import { Search, X, SearchX } from 'lucide-react';
import { getJobs, getCategories, getStates } from '@/lib/data';
import JobCard from './JobCard';
import Pagination from './Pagination';
import AdSlot from './AdSlot';
import RecentSearches from './RecentSearches';

const EDU = ['10th', '12th', 'ITI', 'Diploma', 'Graduate', 'Postgraduate'];
export default async function JobsListing({ sp, base, fixedCategory }: { sp: Record<string, string | undefined>; base: string; fixedCategory?: string }) {
  const page = Math.max(1, parseInt(sp.page || '1') || 1);
  const f = {
    q: sp.q, category: fixedCategory || sp.category, sector: sp.sector, type: sp.type, mode: sp.mode, state: sp.state, education: sp.education,
    fresher: sp.exp === 'fresher' ? true : sp.exp === 'experienced' ? false : undefined, minSalary: sp.salary ? parseInt(sp.salary) : undefined, sort: sp.sort, page, pageSize: 12,
  };
  const [{ jobs, total, pages }, cats, states] = await Promise.all([getJobs(f), getCategories(), getStates()]);
  const chips: [string, string][] = [];
  const add = (k: string, label?: string) => sp[k] && chips.push([k, label || sp[k]!]);
  add('q', `“${sp.q}”`); add('sector'); add('type'); add('mode'); add('state'); add('education'); add('exp', sp.exp === 'fresher' ? 'Freshers' : 'Experienced');
  add('salary', `₹${(parseInt(sp.salary || '0') / 100000).toFixed(0)}L+`); if (!fixedCategory) add('category', cats.find((c: any) => c.slug === sp.category)?.name);
  const without = (k: string) => { const u = new URLSearchParams(); Object.entries(sp).forEach(([a, v]) => v && a !== k && a !== 'page' && u.set(a, v)); const s = u.toString(); return s ? `${base}?${s}` : base; };
  const Sel = ({ name, label, opts }: { name: string; label: string; opts: [string, string][] }) => (
    <div><label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={sp[name] || ''} className="input"><option value="">Any</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>);
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[280px_1fr]">
      <aside className="no-print">
        <details className="card p-4 lg:open:block" open>
          <summary className="cursor-pointer list-none font-display text-lg font-semibold lg:pointer-events-none">Search &amp; filters</summary>
          <form action={base} className="mt-4 space-y-4">
            <div><label className="label" htmlFor="q">Keyword</label>
              <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
                <input id="q" name="q" list="sugg" defaultValue={sp.q} placeholder="Title, company, skill, qualification" className="input pl-9" autoComplete="off" /></div>
              <datalist id="sugg">{cats.slice(0, 25).map((c: any) => <option key={c.id} value={c.name} />)}</datalist></div>
            {!fixedCategory && <Sel name="category" label="Category" opts={cats.filter((c: any) => !c.parent_id).map((c: any) => [c.slug, c.name])} />}
            <Sel name="sector" label="Sector" opts={[['government', 'Government'], ['private', 'Private'], ['international', 'International']]} />
            <Sel name="exp" label="Experience" opts={[['fresher', 'Freshers'], ['experienced', 'Experienced']]} />
            <Sel name="type" label="Employment type" opts={['full-time', 'part-time', 'internship', 'contract', 'apprenticeship', 'freelance'].map((x) => [x, x])} />
            <Sel name="mode" label="Work mode" opts={[['onsite', 'On-site'], ['remote', 'Remote'], ['hybrid', 'Hybrid']]} />
            <Sel name="education" label="Education" opts={EDU.map((x) => [x, x])} />
            <Sel name="state" label="State" opts={states.map((x) => [x, x])} />
            <Sel name="salary" label="Minimum salary" opts={[['300000', '₹3L+'], ['600000', '₹6L+'], ['1000000', '₹10L+'], ['2000000', '₹20L+']]} />
            <Sel name="sort" label="Sort by" opts={[['latest', 'Latest'], ['deadline', 'Deadline soon'], ['popular', 'Most viewed'], ['salary', 'Highest salary'], ['updated', 'Recently updated']]} />
            <div className="flex gap-2"><button className="btn-primary flex-1">Apply</button><Link href={base} className="btn-ghost">Clear all</Link></div>
          </form>
          <RecentSearches current={sp.q} base={base} />
        </details>
        <div className="hidden lg:block"><AdSlot slot="sidebar" /></div>
      </aside>
      <section aria-live="polite">
        <p className="text-sm text-muted">{total.toLocaleString('en-IN')} active {total === 1 ? 'job' : 'jobs'}</p>
        {chips.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{chips.map(([k, l]) => (
          <Link key={k} href={without(k)} className="chip border-accent/40 text-accent" aria-label={`Remove filter ${l}`}>{l}<X className="h-3 w-3" /></Link>))}</div>}
        {jobs.length === 0 ? (
          <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
            <SearchX className="h-10 w-10 text-muted" /><p className="mt-3 font-display text-xl">No jobs match these filters</p>
            <p className="mt-1 max-w-sm text-sm text-muted">Try removing a filter, checking spelling, or browse a category below.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">{cats.slice(0, 6).map((c: any) => <Link key={c.id} href={`/category/${c.slug}`} className="chip">{c.icon} {c.name}</Link>)}</div>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
            {jobs.map((j: any, i: number) => (
              <div key={j.id} className="contents">
                <JobCard job={j} />
                {(i + 1) % 6 === 0 && i + 1 < jobs.length && <div className="col-span-full"><AdSlot slot="listing_inline" /></div>}
              </div>))}
          </div>
        )}
        <Pagination page={page} pages={pages} base={base} params={sp} />
      </section>
    </div>
  );
}
