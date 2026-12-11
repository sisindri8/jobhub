import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, MapPin, Wallet, GraduationCap, Briefcase, Users, Building2, Laptop, Layers, BadgeCheck, AlertTriangle } from 'lucide-react';
import { getJob, getRelated, getArticles } from '@/lib/data';
import { clean } from '@/lib/sanitize';
import { SITE_URL, fmtSalary, fmtDate, isActive, labelMode, daysLeft } from '@/lib/utils';
import AdSlot from '@/components/AdSlot';
import JobCard from '@/components/JobCard';
import JobActions from '@/components/JobActions';
import Eligibility from '@/components/Eligibility';
import Countdown from '@/components/Countdown';
import ReadingProgress from '@/components/ReadingProgress';
import ViewTracker from '@/components/ViewTracker';
import Timeline from '@/components/Timeline';
import ReportForm from '@/components/ReportForm';
import PrintButton from '@/components/PrintButton';
import LocalJobs from '@/components/LocalJobs';
export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const j = await getJob(params.slug); if (!j) return {};
  const title = j.seo_title || `${j.title}${j.company ? ' at ' + j.company.name : ''}`;
  const desc = j.seo_description || `${j.title}${j.location ? ' in ' + j.location : ''}. Eligibility, dates and how to apply.`;
  return { title, description: desc, alternates: { canonical: `/jobs/${j.slug}` },
    openGraph: { title, description: desc, type: 'article', url: `/jobs/${j.slug}`, images: j.featured_image ? [j.featured_image] : undefined, publishedTime: j.created_at, modifiedTime: j.updated_at }, twitter: { card: 'summary_large_image', title, description: desc },
    robots: j.status === 'expired' ? { index: true, follow: true } : undefined };
}
const EMP: Record<string, string> = { 'full-time': 'FULL_TIME', 'part-time': 'PART_TIME', internship: 'INTERN', contract: 'CONTRACTOR', apprenticeship: 'OTHER', freelance: 'CONTRACTOR' };
function ld(j: any) {
  const o: any = { '@context': 'https://schema.org', '@type': 'JobPosting', title: j.title, description: clean(j.description || j.title),
    datePosted: (j.opening_date || j.created_at).slice(0, 10), employmentType: EMP[j.employment_type], directApply: false,
    hiringOrganization: { '@type': 'Organization', name: j.company?.name || 'Employer', sameAs: j.company?.website, logo: j.company?.logo_url },
    identifier: { '@type': 'PropertyValue', name: j.company?.name || 'JobHub', value: j.id } };
  o.url = `${SITE_URL}/jobs/${j.slug}`;
  if (j.featured_image) o.image = j.featured_image;
  if (j.deadline) o.validThrough = `${j.deadline}T23:59:59+05:30`;
  if (j.vacancies) o.totalJobOpenings = j.vacancies;
  if (j.category?.name) o.industry = j.category.name;
  if (j.min_experience_years > 0) o.experienceRequirements = { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: j.min_experience_years * 12 };
  else if (j.is_fresher) o.experienceRequirements = 'no requirements';
  const EDU: Record<string, string> = { '10th': 'high school', '12th': 'high school', Diploma: 'professional certificate', ITI: 'professional certificate', Graduate: 'bachelor degree', Postgraduate: 'postgraduate degree' };
  if (EDU[j.education_level]) o.educationRequirements = { '@type': 'EducationalOccupationalCredential', credentialCategory: EDU[j.education_level] };
  if (j.work_mode === 'remote') { o.jobLocationType = 'TELECOMMUTE'; o.applicantLocationRequirements = { '@type': 'Country', name: 'IN' }; }
  if (j.work_mode !== 'remote' || j.city || j.state) o.jobLocation = { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: j.city || j.location || undefined, addressRegion: j.state || undefined, addressCountry: 'IN' } };
  if (j.show_salary && (j.salary_min || j.salary_max)) o.baseSalary = { '@type': 'MonetaryAmount', currency: 'INR',
    value: { '@type': 'QuantitativeValue', minValue: j.salary_min || undefined, maxValue: j.salary_max || undefined, unitText: j.salary_period === 'month' ? 'MONTH' : 'YEAR' } };
  return JSON.stringify(o).replace(/</g, '\\u003c');
}
function Block({ id, title, html }: { id: string; title: string; html?: string | null }) {
  if (!html?.trim()) return null;
  return <section id={id}><h2 className="font-display text-2xl font-bold">{title}</h2><div className="prose-job mt-2" dangerouslySetInnerHTML={{ __html: clean(html) }} /></section>;
}
function Stat({ icon: I, label, value }: { icon: any; label: string; value?: string | number | null }) {
  if (value === null || value === undefined || value === '') return null;
  return <div className="card flex items-start gap-3 p-4"><I className="mt-0.5 h-5 w-5 shrink-0 text-accent" /><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p><p className="font-semibold">{value}</p></div></div>;
}
export default async function JobPage({ params }: { params: { slug: string } }) {
  const j = await getJob(params.slug); if (!j) notFound();
  const [related, articles] = await Promise.all([getRelated(j), getArticles(3)]);
  const active = isActive(j); const sal = fmtSalary(j); const left = daysLeft(j.deadline);
  const co = j.company?.name || 'Employer';
  const faqs: { q: string; a: string }[] = Array.isArray(j.faq) ? j.faq : [];
  const Apply = ({ id }: { id?: string }) => active ? (
    <div id={id}>
      <a href={j.apply_url} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary w-full py-3.5 text-base">Apply Now on official site <ExternalLink className="h-4 w-4" /></a>
      <p className="mt-2 text-center text-xs text-muted">You will leave {`our website`} and open the official application page. We never charge to apply.</p>
    </div>) : <p className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-center text-sm text-red-600 dark:text-red-400">Applications are closed for this listing.</p>;
  return (
    <>
      <ReadingProgress /><ViewTracker id={j.id} />
      {active && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(j) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL }, { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${SITE_URL}/jobs` },
        { '@type': 'ListItem', position: 3, name: j.title, item: `${SITE_URL}/jobs/${j.slug}` }] }) }} />
      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted no-print"><Link href="/">Home</Link> / <Link href="/jobs">Jobs</Link>{j.category && <> / <Link href={`/category/${j.category.slug}`}>{j.category.name}</Link></>}</nav>
          <div className="flex flex-col gap-5 md:flex-row md:items-start">
            <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-bg font-display text-3xl font-bold text-accent">
              {j.company?.logo_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={j.company.logo_url} alt={`${co} logo`} className="h-full w-full object-contain" /> : co[0]}</div>
            <div className="flex-1">
              <h1 className="font-display text-3xl font-bold leading-tight md:text-5xl">{j.title}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
                {j.company ? <Link href={`/company/${j.company.slug}`} className="font-semibold text-ink hover:text-accent">{co}</Link> : <span>{co}</span>}
                {j.is_verified && <span className="chip border-accent2/40 text-accent2"><BadgeCheck className="h-3.5 w-3.5" />Verified</span>}
                {j.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{j.location}</span>}
                <span>Posted {fmtDate(j.created_at)}</span></p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="chip capitalize">{j.employment_type}</span><span className="chip">{labelMode[j.work_mode]}</span><span className="chip">{j.is_fresher ? 'Freshers' : 'Experienced'}</span>
                {sal && <span className="chip border-accent2/40 font-semibold text-accent2">{sal}</span>}
                {j.deadline && active && <Countdown deadline={j.deadline} />}</div>
              <div className="mt-4 flex flex-wrap items-center gap-2"><JobActions id={j.id} slug={j.slug} title={j.title} compact={false} /><PrintButton /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-8 pb-28 lg:grid-cols-[1fr_320px] lg:pb-8">
        <article className="min-w-0 space-y-10">
          {!active && <div className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 p-4"><AlertTriangle className="h-5 w-5 text-red-500" /><p className="text-sm">This job {left !== null && left < 0 ? `closed on ${fmtDate(j.deadline)}` : 'is no longer active'}. Similar openings are listed below.</p></div>}
          <section aria-labelledby="ov"><h2 id="ov" className="sr-only">Job overview</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <Stat icon={GraduationCap} label="Qualification" value={j.education_level !== 'Any' ? j.education_level : 'Any'} /><Stat icon={Briefcase} label="Experience" value={j.experience} />
              <Stat icon={Layers} label="Employment" value={j.employment_type} /><Stat icon={Laptop} label="Work mode" value={labelMode[j.work_mode]} />
              <Stat icon={Wallet} label="Salary" value={sal} /><Stat icon={Users} label="Vacancies" value={j.vacancies} />
              <Stat icon={MapPin} label="Location" value={j.location} /><Stat icon={Building2} label="Department" value={j.department} /></div>
            {j.skills?.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{j.skills.map((s: string) => <span key={s} className="chip border-accent/30 text-ink">{s}</span>)}</div>}</section>
          <AdSlot slot="job_in_description" />
          {j.company?.description && <Block id="about" title={`About ${co}`} html={j.company.description} />}
          <Block id="desc" title="Job description" html={j.description} />
          <Block id="resp" title="Responsibilities" html={j.responsibilities} />
          <AdSlot slot="mobile_inline" />
          <Block id="qual" title="Required qualifications" html={j.qualifications} />
          {j.preferred_skills?.length > 0 && <section><h2 className="font-display text-2xl font-bold">Preferred skills</h2><div className="mt-2 flex flex-wrap gap-2">{j.preferred_skills.map((s: string) => <span key={s} className="chip">{s}</span>)}</div></section>}
          <Block id="benefits" title="Benefits" html={j.benefits} />
          <Block id="select" title="Selection process" html={j.selection_process} />
          <Block id="docs" title="Documents required" html={j.documents_required} />
          <Timeline items={[{ label: 'Notification', date: j.notification_date }, { label: 'Applications open', date: j.opening_date }, { label: 'Last date to apply', date: j.deadline, hot: true }, { label: 'Exam date', date: j.exam_date }, { label: 'Interview date', date: j.interview_date }]} />
          <AdSlot slot="job_between_sections" />
          <Eligibility req={{ education_level: j.education_level, min_experience_years: j.min_experience_years, min_age: j.min_age, max_age: j.max_age, skills: j.skills }} />
          <AdSlot slot="job_after_eligibility" />
          <AdSlot slot="job_before_guide" />
          <section id="how"><h2 className="font-display text-2xl font-bold">How to apply</h2>
            {j.how_to_apply?.trim() ? <div className="prose-job mt-2" dangerouslySetInnerHTML={{ __html: clean(j.how_to_apply) }} /> :
              <ol className="prose-job mt-2 list-decimal pl-6"><li>Read the official notification carefully.</li><li>Keep your documents and details ready.</li><li>Click “Apply Now” to open the official application page.</li><li>Complete the form and save your confirmation.</li></ol>}
            <ul className="mt-3 space-y-1 text-sm">{j.notification_url && <li><a className="text-accent underline" href={j.notification_url} target="_blank" rel="noopener noreferrer nofollow">Official notification ↗</a></li>}
              {j.company?.careers_url && <li><a className="text-accent underline" href={j.company.careers_url} target="_blank" rel="noopener noreferrer nofollow">Company careers page ↗</a></li>}</ul></section>
          <AdSlot slot="job_after_guide" />
          {faqs.length > 0 && <section><h2 className="font-display text-2xl font-bold">FAQ</h2><div className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">{faqs.map((f, i) => (
            <details key={i} className="group p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-sm text-muted">{f.a}</p></details>))}</div></section>}
          {related.length > 0 && <><AdSlot slot="job_related" /><section><h2 className="font-display text-2xl font-bold">Related opportunities</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{related.map((r: any) => <JobCard key={r.id} job={r} />)}</div></section></>}
          <section className="no-print"><h2 className="font-display text-xl font-bold">Recently viewed</h2><div className="mt-3"><LocalJobs storageKey="recent_jobs" excludeId={j.id} /></div></section>
          {articles.length > 0 && <section className="no-print"><h2 className="font-display text-xl font-bold">Career resources</h2><div className="mt-3 grid gap-3 sm:grid-cols-3">{articles.map((a: any) => <Link key={a.id} href={`/articles/${a.slug}`} className="card p-4 text-sm font-semibold transition hover:border-accent">{a.title}</Link>)}</div></section>}
          <ReportForm jobId={j.id} />
          <div className="mt-6 rounded-2xl border-2 border-accent/30 bg-surface p-6 text-center"><p className="font-display text-xl font-bold">Ready to apply?</p><div className="mx-auto mt-3 max-w-md"><Apply /></div></div>
        </article>
        <aside className="space-y-6 no-print"><div className="lg:sticky lg:top-24 space-y-6">
          <div className="card hidden p-5 lg:block"><Apply id="apply-desktop" />{j.deadline && <p className="mt-3 text-center text-sm text-muted">Last date: <strong className="text-ink">{fmtDate(j.deadline)}</strong></p>}</div>
          <AdSlot slot="sidebar" />
        </div></aside>
      </div>
      {active && <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 p-3 backdrop-blur lg:hidden">
        <a href={j.apply_url} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary w-full">Apply Now <ExternalLink className="h-4 w-4" /></a></div>}
    </>
  );
}
