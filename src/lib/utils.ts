export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 80);
export const today = () => new Date().toISOString().slice(0, 10);
export const fmtDate = (d?: string | null) =>
  d ? new Date(d + (d.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
export const daysLeft = (d?: string | null) =>
  d ? Math.ceil((new Date(d + 'T23:59:59').getTime() - Date.now()) / 86400000) : null;
const lakh = (n: number) => (n >= 100000 ? `${+(n / 100000).toFixed(2)}L` : n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : `${n}`);
export function fmtSalary(j: any): string | null {
  if (!j.show_salary || (!j.salary_min && !j.salary_max)) return null;
  const per = j.salary_period === 'month' ? '/mo' : '/yr';
  const a = j.salary_min, b = j.salary_max;
  const range = a && b ? (a === b ? lakh(a) : `${lakh(a)} – ${lakh(b)}`) : lakh((a || b) as number);
  return `₹${range} ${per}`;
}
export const isActive = (j: any) => j.status === 'published' && (!j.deadline || j.deadline >= today());
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');
export const labelMode: Record<string, string> = { onsite: 'On-site', remote: 'Remote', hybrid: 'Hybrid' };
