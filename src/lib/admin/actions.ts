'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { serverClient } from '../supabase/server';
import { clean } from '../sanitize';
import { slugify, today } from '../utils';
import { getResource, SETTINGS_FIELDS, type Field } from './resources';
import { normalizePub, normalizeVerification } from '../data';

export async function getAdmin() {
  const db = serverClient(); const { data: { user } } = await db.auth.getUser(); if (!user) return null;
  const { data } = await db.from('admins').select('role').eq('user_id', user.id).maybeSingle();
  return data ? { db, user, role: data.role as 'admin' | 'editor' } : null;
}
const IST = '+05:30';
const rid = () => Math.random().toString(36).slice(2, 7);
function parse(f: Field, fd: FormData): { v: any; err?: string } {
  const raw = fd.get(f.name); const s = typeof raw === 'string' ? raw.trim() : '';
  if (f.required && !s) return { v: null, err: `${f.label} is required` };
  switch (f.type) {
    case 'bool': return { v: raw === 'on' };
    case 'number': { if (s === '') return { v: f.notnull ? 0 : null }; const n = Number(s); return Number.isFinite(n) ? { v: Math.trunc(n) } : { v: null, err: `${f.label} must be a number` }; }
    case 'date': return { v: /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null };
    case 'datetime': { if (!s) return { v: null }; const d = new Date(s + (s.length === 16 ? ':00' : '') + IST); return isNaN(+d) ? { v: null, err: `${f.label} is invalid` } : { v: d.toISOString() }; }
    case 'list': return { v: s.split(/[\n,]/).map((x) => x.trim().slice(0, 100)).filter(Boolean).slice(0, 50) };
    case 'faq': return { v: s.split('\n').map((l) => l.split('||')).filter((p) => p.length >= 2 && p[0].trim()).map((p) => ({ q: p[0].trim().slice(0, 300), a: p.slice(1).join('||').trim().slice(0, 2000) })).slice(0, 30) };
    case 'html': return { v: s ? clean(s) : null };
    case 'url': if (!s) return { v: null }; return /^https?:\/\/\S+$/i.test(s) ? { v: s } : { v: null, err: `${f.label} must start with http:// or https://` };
    case 'image': return { v: /^https:\/\/\S+$/.test(s) ? s : null };
    case 'fk': return { v: /^[0-9a-f-]{36}$/.test(s) ? s : null };
    case 'select': return { v: s === '' ? null : s };
    case 'slug': return { v: s ? slugify(s) : '' };
    default: return { v: s === '' ? null : s.slice(0, 5000) };
  }
}
const back = (key: string, kind: 'error' | 'ok', msg: string, id?: string) => redirect(`/admin/${key}${id ? '/' + id : ''}?${kind}=${encodeURIComponent(msg)}`);

export async function saveRecord(fd: FormData) {
  const key = String(fd.get('_resource')); const id = String(fd.get('_id') || 'new'); const r = getResource(key);
  const a = await getAdmin(); if (!a || !r) redirect('/admin/login'); if (r.role === 'admin' && a.role !== 'admin') back(key, 'error', 'Admins only');
  const payload: Record<string, any> = {};
  for (const f of r.fields) { const { v, err } = parse(f, fd); if (err) back(key, 'error', err, id); payload[f.name] = v; }
  if (r.slugFrom) { if (!payload.slug) payload.slug = slugify(String(payload[r.slugFrom] || 'item')) + (key === 'jobs' || id === 'new' ? '-' + rid() : ''); }
  if (key === 'jobs') {
    let co = ''; if (payload.company_id) co = (await a.db.from('companies').select('name').eq('id', payload.company_id).maybeSingle()).data?.name || '';
    payload.search_text = [payload.title, co, ...(payload.skills || []), payload.location, payload.city, payload.state, payload.education_level, payload.experience, payload.employment_type].filter(Boolean).join(' ').toLowerCase();
    payload.salary_annual_max = payload.salary_max ? payload.salary_max * (payload.salary_period === 'month' ? 12 : 1) : null;
    payload.related_job_ids = (payload.related_job_ids || []).filter((x: string) => /^[0-9a-f-]{36}$/.test(x));
    if (payload.status === 'published' && payload.deadline && payload.deadline < today()) payload.status = 'expired';
  }
  if (key === 'homepage') payload.item_limit = Math.min(24, Math.max(1, payload.item_limit || 6));
  if (key === 'ads' && payload.ad_slot_id && !/^\d+$/.test(payload.ad_slot_id)) back(key, 'error', 'AdSense slot ID must be digits only', id);
  const idCol = r.idCol || 'id';
  const q = id === 'new' ? a.db.from(r.table).insert(payload).select(idCol).single() : a.db.from(r.table).update(payload).eq(idCol, id).select(idCol).single();
  const { data, error } = await q; if (error) back(key, 'error', error.message, id);
  await a.db.from('activity_logs').insert({ user_id: a.user.id, action: id === 'new' ? 'create' : 'update', resource: r.table, record_id: String((data as any)?.[idCol] ?? id) });
  revalidatePath('/', 'layout'); back(key, 'ok', 'Saved');
}

export async function bulkAction(fd: FormData) {
  const key = String(fd.get('_resource')); const act = String(fd.get('_action')); const ids = fd.getAll('ids').map(String).filter((i) => /^[0-9a-f-]{36}$/.test(i)); const r = getResource(key);
  const a = await getAdmin(); if (!a || !r) redirect('/admin/login'); if (r.role === 'admin' && a.role !== 'admin') back(key, 'error', 'Admins only');
  if (!ids.length || !r.bulk?.includes(act)) back(key, 'error', 'Select rows and an action');
  const idCol = r.idCol || 'id'; let error: any = null;
  const set = (p: any) => a.db.from(r.table).update(p).in(idCol, ids);
  if (act === 'delete') ({ error } = await a.db.from(r.table).delete().in(idCol, ids));
  else if (act === 'publish') ({ error } = await set({ status: 'published' }));
  else if (act === 'draft') ({ error } = await set({ status: 'draft' }));
  else if (act === 'expire') ({ error } = await set({ status: 'expired' }));
  else if (act === 'feature') ({ error } = await set({ is_featured: true }));
  else if (act === 'unfeature') ({ error } = await set({ is_featured: false }));
  else if (act === 'verify') ({ error } = await set({ is_verified: true }));
  else if (act === 'duplicate') {
    const { data } = await a.db.from('jobs').select('*').in('id', ids);
    const copies = (data || []).map(({ id: _i, created_at, updated_at, views, ...j }: any) => ({ ...j, title: j.title + ' (copy)', slug: slugify(j.title) + '-' + rid(), status: 'draft', is_featured: false, is_verified: false, views: 0 }));
    ({ error } = await a.db.from('jobs').insert(copies));
  }
  if (error) back(key, 'error', error.message);
  await a.db.from('activity_logs').insert({ user_id: a.user.id, action: `bulk:${act}`, resource: r.table, record_id: ids.slice(0, 5).join(',') });
  revalidatePath('/', 'layout'); back(key, 'ok', `${act} applied to ${ids.length} item(s)`);
}

export async function saveSettings(fd: FormData) {
  const a = await getAdmin(); if (!a || a.role !== 'admin') redirect('/admin/login');
  const rows = SETTINGS_FIELDS.map((f) => ({ key: f.key, value: f.type === 'bool' ? (fd.get(f.key) === 'on' ? 'true' : 'false') : String(fd.get(f.key) || '').trim().slice(0, 5000) }));
  const row = (k: string) => rows.find((r) => r.key === k)!;
  const fail = (m: string) => redirect(`/admin/settings?error=${encodeURIComponent(m)}`);
  const pubRaw = row('adsense_publisher_id').value; const pub = normalizePub(pubRaw);
  if (pubRaw && !pub) fail('Publisher ID must look like ca-pub-1234567890123456');
  row('adsense_publisher_id').value = pub;
  const verRaw = row('google_site_verification').value; const ver = normalizeVerification(verRaw);
  if (verRaw && !ver) fail('Search Console verification: paste the content value of the google-site-verification meta tag');
  row('google_site_verification').value = ver;
  if (row('adsense_enabled').value === 'true' && !pub && !normalizePub(process.env.ADSENSE_PUBLISHER_ID)) fail('Add your AdSense publisher ID before enabling AdSense');
  const { error } = await a.db.from('site_settings').upsert(rows); if (error) redirect(`/admin/settings?error=${encodeURIComponent(error.message)}`);
  await a.db.from('activity_logs').insert({ user_id: a.user.id, action: 'update', resource: 'site_settings' });
  revalidatePath('/', 'layout'); redirect('/admin/settings?ok=Saved');
}
export async function signOut() { await serverClient().auth.signOut(); redirect('/admin/login'); }
