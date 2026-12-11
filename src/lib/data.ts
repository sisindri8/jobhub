import { cache } from 'react';
import { sb } from './supabase/public';
import { today } from './utils';

async function safe<T>(p: PromiseLike<{ data: T | null; error: any }>, fallback: T): Promise<T> {
  try { const { data, error } = await p; if (error) { console.error('[data]', error.message); return fallback; } return data ?? fallback; }
  catch (e: any) { console.error('[data]', e?.message); return fallback; }
}

export const getSettings = cache(async () => {
  const rows = await safe(sb().from('site_settings').select('key,value'), [] as any[]);
  return Object.fromEntries(rows.map((r: any) => [r.key, r.value])) as Record<string, string>;
});
export const getAdSlots = cache(async () => {
  const rows = await safe(sb().from('ad_slots').select('*'), [] as any[]);
  return Object.fromEntries(rows.map((r: any) => [r.key, r])) as Record<string, any>;
});
export const getCategories = cache(async () =>
  safe(sb().from('categories').select('*').order('sort_order'), [] as any[]));
export const getHomeSections = cache(async () =>
  safe(sb().from('homepage_sections').select('*').eq('enabled', true).order('sort_order'), [] as any[]));

export const LIST_COLS =
  'id,slug,title,location,state,city,work_mode,employment_type,sector,is_fresher,is_featured,is_verified,is_walkin,salary_min,salary_max,salary_period,show_salary,deadline,created_at,updated_at,views,experience,vacancies,education_level,status,category_id,company:companies(name,slug,logo_url),category:categories(name,slug)';

export type JobFilters = {
  q?: string; category?: string; sector?: string; type?: string; mode?: string; fresher?: boolean; walkin?: boolean; featured?: boolean;
  state?: string; education?: string; minSalary?: number; sort?: string; page?: number; pageSize?: number;
  companyId?: string; excludeId?: string; ids?: string[]; withinDays?: number;
};
const esc = (s: string) => s.replace(/[%_,()*\\]/g, ' ').trim();

export async function getJobs(f: JobFilters = {}) {
  const db = sb(); const size = f.pageSize ?? 12; const page = Math.max(1, f.page ?? 1);
  let q = db.from('jobs').select(LIST_COLS, { count: 'exact' }).eq('status', 'published').or(`deadline.is.null,deadline.gte.${today()}`);
  if (f.q) for (const w of esc(f.q.toLowerCase()).split(/\s+/).filter(Boolean).slice(0, 6)) q = q.ilike('search_text', `%${w}%`);
  if (f.category) {
    const cats = await getCategories(); const c = cats.find((x: any) => x.slug === f.category);
    if (!c) return { jobs: [] as any[], total: 0, page, pages: 0 };
    q = q.in('category_id', [c.id, ...cats.filter((x: any) => x.parent_id === c.id).map((x: any) => x.id)]);
  }
  if (f.sector) q = q.eq('sector', f.sector);
  if (f.type) q = q.eq('employment_type', f.type);
  if (f.mode) q = q.eq('work_mode', f.mode);
  if (f.fresher !== undefined) q = q.eq('is_fresher', f.fresher);
  if (f.walkin) q = q.eq('is_walkin', true);
  if (f.featured) q = q.eq('is_featured', true);
  if (f.state) q = q.ilike('state', esc(f.state));
  if (f.education) q = q.eq('education_level', f.education);
  if (f.minSalary) q = q.gte('salary_annual_max', f.minSalary);
  if (f.companyId) q = q.eq('company_id', f.companyId);
  if (f.excludeId) q = q.neq('id', f.excludeId);
  if (f.ids) q = q.in('id', f.ids.length ? f.ids : ['00000000-0000-0000-0000-000000000000']);
  switch (f.sort) {
    case 'deadline': q = q.order('deadline', { ascending: true, nullsFirst: false }); break;
    case 'popular': q = q.order('views', { ascending: false }); break;
    case 'salary': q = q.order('salary_annual_max', { ascending: false, nullsFirst: false }); break;
    case 'updated': q = q.order('updated_at', { ascending: false }); break;
    default: q = q.order('created_at', { ascending: false });
  }
  try {
    const { data, count, error } = await q.range((page - 1) * size, page * size - 1);
    if (error) throw error;
    return { jobs: (data || []) as any[], total: count || 0, page, pages: Math.ceil((count || 0) / size) };
  } catch (e: any) { console.error('[jobs]', e?.message); return { jobs: [] as any[], total: 0, page, pages: 0 }; }
}

export const SOURCES: Record<string, JobFilters> = {
  latest: { sort: 'latest' }, popular: { sort: 'popular' }, government: { sector: 'government' }, private: { sector: 'private' },
  international: { sector: 'international' }, it: { category: 'it-software-jobs' }, fresher: { fresher: true }, remote: { mode: 'remote' },
  internship: { type: 'internship' }, walkin: { walkin: true }, updated: { sort: 'updated' }, featured: { featured: true },
};

export async function getJob(slug: string) {
  const { data } = await sb().from('jobs')
    .select('*, company:companies(id,name,slug,logo_url,website,description,careers_url,industry,headquarters), category:categories(id,name,slug)')
    .eq('slug', slug).maybeSingle();
  return data as any;
}
export async function getRelated(job: any) {
  const ids = job.related_job_ids || [];
  const manual = ids.length ? (await getJobs({ ids, pageSize: 6 })).jobs : [];
  const auto = job.category_id ? (await getJobs({ category: job.category?.slug, excludeId: job.id, pageSize: 6 })).jobs : [];
  const same = job.company_id ? (await getJobs({ companyId: job.company_id, excludeId: job.id, pageSize: 4 })).jobs : [];
  const seen = new Set<string>(); const out: any[] = [];
  for (const j of [...manual, ...same, ...auto]) if (!seen.has(j.id) && j.id !== job.id) { seen.add(j.id); out.push(j); }
  return out.slice(0, 6);
}
export const getCompanies = (limit = 12, popularOnly = true) => {
  let q = sb().from('companies').select('id,name,slug,logo_url,industry');
  if (popularOnly) q = q.eq('is_popular', true);
  return safe(q.order('name').limit(limit), [] as any[]);
};
export const getArticles = (limit = 6) =>
  safe(sb().from('articles').select('id,slug,title,excerpt,cover_url,tag,created_at').eq('status', 'published').order('created_at', { ascending: false }).limit(limit), [] as any[]);
export const getStates = cache(async () => {
  const rows = await safe(sb().from('jobs').select('state').eq('status', 'published').not('state', 'is', null).limit(1000), [] as any[]);
  return Array.from(new Set(rows.map((r: any) => r.state))).sort() as string[];
});

// ===== Google / AdSense config (admin settings first, env vars as fallback) =====
const PUB_RE = /^ca-pub-\d{8,20}$/;
/** Accepts "ca-pub-123…", "pub-123…" or bare digits and returns "ca-pub-123…" (or '' if invalid). */
export const normalizePub = (v?: string | null) => {
  const s = (v || '').trim().replace(/^ca-/, '').replace(/^pub-/, '');
  return /^\d{8,20}$/.test(s) ? `ca-pub-${s}` : '';
};
/** Accepts the raw token or a pasted <meta name="google-site-verification" content="…"> tag. */
export const normalizeVerification = (v?: string | null) => {
  const s = (v || '').trim(); const m = s.match(/content\s*=\s*["']([^"']+)["']/i);
  const t = (m ? m[1] : s).trim();
  return /^[A-Za-z0-9_\-]{10,100}$/.test(t) ? t : '';
};
export const getGoogleConfig = cache(async () => {
  const s = await getSettings();
  const pub = normalizePub(s.adsense_publisher_id) || normalizePub(process.env.ADSENSE_PUBLISHER_ID);
  const verification = normalizeVerification(s.google_site_verification) || normalizeVerification(process.env.GOOGLE_SITE_VERIFICATION);
  // Toggle: admin setting wins when present; otherwise the env var (ADSENSE_ENABLED=true) decides. Never on without a valid publisher ID.
  const flag = s.adsense_enabled !== undefined && s.adsense_enabled !== '' ? s.adsense_enabled : (process.env.ADSENSE_ENABLED || 'false');
  const adsEnabled = PUB_RE.test(pub) && flag === 'true';
  return { pub, verification, adsEnabled };
});
