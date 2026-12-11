import Link from 'next/link';
export default function Footer({ s, cats }: { s: Record<string, string>; cats: any[] }) {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-5">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-bold">{s.site_name || 'JobHub'}<span className="text-accent">.</span></p>
          <p className="mt-2 max-w-md text-sm text-muted">{s.tagline}</p>
          {s.footer_text && <p className="mt-4 max-w-md text-xs text-muted">{s.footer_text}</p>}
        </div>
        <div><p className="label">Categories</p><ul className="space-y-1.5 text-sm">
          {cats.map((c) => <li key={c.id}><Link className="hover:text-accent" href={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul></div>
        <div><p className="label">Explore</p><ul className="space-y-1.5 text-sm">
          <li><Link className="hover:text-accent" href="/jobs">All jobs</Link></li>
          <li><Link className="hover:text-accent" href="/articles">Career resources</Link></li>
          <li><Link className="hover:text-accent" href="/saved">Saved jobs</Link></li></ul></div>
        <div><p className="label">Company</p><ul className="space-y-1.5 text-sm">
          <li><Link className="hover:text-accent" href="/p/about">About us</Link></li>
          <li><Link className="hover:text-accent" href="/contact">Contact us</Link></li>
          <li><Link className="hover:text-accent" href="/p/privacy-policy">Privacy policy</Link></li>
          <li><Link className="hover:text-accent" href="/p/terms">Terms &amp; conditions</Link></li>
          <li><Link className="hover:text-accent" href="/p/disclaimer">Disclaimer</Link></li></ul></div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">© {new Date().getFullYear()} {s.site_name || 'JobHub'}. We never ask for fees to apply — report suspicious listings.</p>
    </footer>
  );
}
