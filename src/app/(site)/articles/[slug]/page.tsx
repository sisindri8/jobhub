import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sb } from '@/lib/supabase/public';
import { clean } from '@/lib/sanitize';
import { fmtDate, SITE_URL } from '@/lib/utils';
import { getSettings } from '@/lib/data';
import AdSlot from '@/components/AdSlot';
export const revalidate = 60;
const get = async (slug: string) => (await sb().from('articles').select('*').eq('slug', slug).eq('status', 'published').maybeSingle()).data as any;
const descOf = (a: any) => a.seo_description || a.excerpt || undefined;
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await get(params.slug); if (!a) return {};
  const title = a.seo_title || a.title; const description = descOf(a);
  return { title, description, alternates: { canonical: `/articles/${a.slug}` },
    openGraph: { type: 'article', title, description, url: `/articles/${a.slug}`, publishedTime: a.created_at, modifiedTime: a.updated_at, section: a.tag || undefined, images: a.cover_url ? [a.cover_url] : undefined },
    twitter: { card: 'summary_large_image', title, description } };
}
const json = (o: any) => JSON.stringify(o).replace(/</g, '\\u003c');
export default async function Page({ params }: { params: { slug: string } }) {
  const [a, s] = await Promise.all([get(params.slug), getSettings()]); if (!a) notFound();
  const site = s.site_name || 'JobHub'; const url = `${SITE_URL}/articles/${a.slug}`;
  const org = { '@type': 'Organization', name: site, url: SITE_URL };
  const article = { '@context': 'https://schema.org', '@type': 'Article', headline: a.title.slice(0, 110), description: descOf(a), image: a.cover_url ? [a.cover_url] : undefined,
    datePublished: a.created_at, dateModified: a.updated_at || a.created_at, author: org, publisher: org, mainEntityOfPage: { '@type': 'WebPage', '@id': url }, articleSection: a.tag || undefined, inLanguage: 'en-IN' };
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL }, { '@type': 'ListItem', position: 2, name: 'Career resources', item: `${SITE_URL}/articles` },
    { '@type': 'ListItem', position: 3, name: a.title, item: url }] };
  return (<article className="mx-auto max-w-3xl px-4 py-10">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(article) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(crumbs) }} />
    <nav aria-label="Breadcrumb" className="mb-3 text-xs text-muted"><Link href="/">Home</Link> / <Link href="/articles">Career resources</Link></nav>
    <p className="text-sm text-muted">{fmtDate(a.created_at)}{a.tag ? ` · ${a.tag}` : ''}</p>
    <h1 className="mt-1 font-display text-4xl font-bold leading-tight">{a.title}</h1><AdSlot slot="job_in_description" />
    <div className="prose-job" dangerouslySetInnerHTML={{ __html: clean(a.body || '') }} /></article>);
}
