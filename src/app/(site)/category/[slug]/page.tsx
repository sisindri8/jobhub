import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JobsListing from '@/components/JobsListing';
import { getCategories } from '@/lib/data';
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = (await getCategories()).find((x: any) => x.slug === params.slug); if (!c) return {};
  const title = c.seo_title || `${c.name} — latest openings`; const description = c.seo_description || c.description || `Latest ${c.name} across India.`;
  return { title, description, alternates: { canonical: `/category/${c.slug}` }, openGraph: { title, description, url: `/category/${c.slug}` } };
}
export default async function Page({ params, searchParams }: { params: { slug: string }; searchParams: Record<string, string | undefined> }) {
  const c = (await getCategories()).find((x: any) => x.slug === params.slug); if (!c) notFound();
  return (<>
    <div className="border-b border-line bg-surface"><div className="mx-auto max-w-7xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="text-xs text-muted"><a href="/">Home</a> / <a href="/jobs">Jobs</a> / {c.name}</nav>
      <h1 className="mt-2 font-display text-4xl font-bold">{c.icon} {c.name}</h1>
      {c.description && <p className="mt-2 max-w-2xl text-muted">{c.description}</p>}</div></div>
    <JobsListing sp={searchParams} base={`/category/${c.slug}`} fixedCategory={c.slug} /></>);
}
