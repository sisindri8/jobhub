import Link from 'next/link';
import { Search, Bookmark } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
export default function Header({ name, cats }: { name: string; cats: any[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="font-display text-2xl font-bold tracking-tight">{name}<span className="text-accent">.</span></Link>
        <nav aria-label="Primary" className="ml-4 hidden gap-5 text-sm font-medium text-muted lg:flex">
          <Link className="hover:text-ink" href="/jobs">All jobs</Link>
          {cats.map((c) => <Link key={c.id} className="hover:text-ink" href={`/category/${c.slug}`}>{c.name.replace(/ Jobs| Opportunities/, '')}</Link>)}
          <Link className="hover:text-ink" href="/articles">Career tips</Link>
        </nav>
        <form action="/jobs" className="ml-auto hidden max-w-xs flex-1 md:block" role="search">
          <label className="sr-only" htmlFor="hq">Search jobs</label>
          <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
            <input id="hq" name="q" placeholder="Search jobs, companies, skills" className="input pl-9" /></div>
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/jobs" aria-label="Search" className="rounded-full p-2 hover:bg-line/50 md:hidden"><Search className="h-5 w-5" /></Link>
          <Link href="/saved" aria-label="Saved jobs" className="rounded-full p-2 hover:bg-line/50"><Bookmark className="h-5 w-5" /></Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
