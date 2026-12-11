import type { MetadataRoute } from 'next';
import { sb } from '@/lib/supabase/public';
import { SITE_URL } from '@/lib/utils';
export const revalidate = 3600;
// Public, indexable URLs only. /admin, /saved and preview URLs are never listed.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = sb();
  const [jobs, cats, cos, arts, pages] = await Promise.all([
    db.from('jobs').select('slug,updated_at').in('status', ['published']).order('updated_at', { ascending: false }).limit(5000),
    db.from('categories').select('slug'), db.from('companies').select('slug'), db.from('articles').select('slug,updated_at').eq('status', 'published'),
    db.from('pages').select('slug,created_at').eq('status', 'published'),
  ]).catch(() => [{ data: [] }, { data: [] }, { data: [] }, { data: [] }, { data: [] }] as any[]);
  const u = (p: string, d?: string, priority = 0.6) => ({ url: `${SITE_URL}${p}`, lastModified: d ? new Date(d) : undefined, priority });
  return [u('', undefined, 1), u('/jobs', undefined, 0.9), u('/articles', undefined, 0.5), u('/contact', undefined, 0.3),
    ...(cats.data || []).map((c: any) => u(`/category/${c.slug}`, undefined, 0.8)),
    ...(jobs.data || []).map((j: any) => u(`/jobs/${j.slug}`, j.updated_at, 0.7)),
    ...(cos.data || []).map((c: any) => u(`/company/${c.slug}`)),
    ...(arts.data || []).map((a: any) => u(`/articles/${a.slug}`, a.updated_at)),
    ...(pages.data || []).filter((p: any) => p.slug !== 'contact').map((p: any) => u(`/p/${p.slug}`, p.created_at, 0.3))];
}
