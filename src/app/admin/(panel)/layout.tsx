import Link from 'next/link';
import { LayoutDashboard, Settings, LogOut } from 'lucide-react';
import { getAdmin, signOut } from '@/lib/admin/actions';
import { RESOURCES } from '@/lib/admin/resources';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const a = await getAdmin();
  if (!a) return (<main className="grid min-h-screen place-items-center px-4"><div className="card max-w-md p-8 text-center"><h1 className="font-display text-2xl font-bold">Not authorized</h1>
    <p className="mt-2 text-sm text-muted">This account has no admin or editor role. Add your user ID to the <code>admins</code> table (see README).</p>
    <form action={signOut} className="mt-4"><button className="btn-ghost">Sign out</button></form></div></main>);
  const groups = ['Content', 'Engagement', 'Site'];
  return (<div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
    <aside className="border-b border-line bg-surface p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <p className="font-display text-xl font-bold">Admin<span className="text-accent">.</span> <span className="chip ml-1 align-middle">{a.role}</span></p>
      <nav aria-label="Admin" className="mt-4 flex flex-wrap gap-1 text-sm lg:block lg:space-y-4">
        <Link href="/admin" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-line/50"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
        {groups.map((g) => (<div key={g}><p className="label mt-2 hidden lg:block">{g}</p>{RESOURCES.filter((r) => r.group === g && (a.role === 'admin' || r.role === 'editor')).map((r) =>
          <Link key={r.key} href={`/admin/${r.key}`} className="block rounded-lg px-2 py-1.5 hover:bg-line/50">{r.title}</Link>)}</div>))}
        {a.role === 'admin' && <Link href="/admin/settings" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-line/50"><Settings className="h-4 w-4" />Settings &amp; AdSense</Link>}
      </nav>
      <div className="mt-4 flex items-center gap-2"><Link href="/" target="_blank" className="text-xs text-accent underline">View site ↗</Link>
        <form action={signOut}><button className="flex items-center gap-1 text-xs text-muted hover:text-ink"><LogOut className="h-3.5 w-3.5" />Sign out</button></form></div>
    </aside><div className="min-w-0 p-4 md:p-8">{children}</div></div>);
}
