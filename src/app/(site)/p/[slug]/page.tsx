import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { sb } from '@/lib/supabase/public';
import { clean } from '@/lib/sanitize';
export const revalidate = 60;
const get = async (slug: string) => (await sb().from('pages').select('*').eq('slug', slug).eq('status', 'published').maybeSingle()).data as any;
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await get(params.slug); if (!p) return {};
  const title = p.seo_title || p.title; const description = p.seo_description || undefined;
  return { title, description, alternates: { canonical: `/p/${p.slug}` }, openGraph: { title, description, url: `/p/${p.slug}`, type: 'website' } };
}
export default async function Page({ params }: { params: { slug: string } }) {
  const p = await get(params.slug); if (!p) notFound();
  return <article className="mx-auto max-w-3xl px-4 py-10"><h1 className="font-display text-4xl font-bold">{p.title}</h1><div className="prose-job mt-4" dangerouslySetInnerHTML={{ __html: clean(p.body || '') }} /></article>;
}
