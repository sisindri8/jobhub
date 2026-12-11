import Link from 'next/link';
import { MapPin, Briefcase, Clock, BadgeCheck, Star } from 'lucide-react';
import JobActions from './JobActions';
import { fmtSalary, fmtDate, daysLeft, labelMode } from '@/lib/utils';

export default function JobCard({ job, row = false }: { job: any; row?: boolean }) {
  const sal = fmtSalary(job); const left = daysLeft(job.deadline);
  const co = job.company?.name || (job.sector === 'government' ? 'Government of India' : 'Company');
  return (
    <article className="group card relative flex h-full flex-col gap-3 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-lg hover:shadow-ink/5">
      <div className="flex items-start gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-bg font-display text-lg font-bold text-accent">
          {job.company?.logo_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={job.company.logo_url} alt="" loading="lazy" className="h-full w-full object-contain" /> : co[0]}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold leading-snug">
            <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 group-hover:text-accent">{job.title}</Link></h3>
          <p className="flex items-center gap-1 truncate text-sm text-muted">{co}{job.is_verified && <BadgeCheck className="h-4 w-4 text-accent2" aria-label="Verified" />}</p>
        </div>
        {job.is_featured && <span className="chip border-accent/40 text-accent"><Star className="h-3 w-3" />Featured</span>}
      </div>
      <ul className={`flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted ${row ? '' : ''}`}>
        {(job.location || job.city) && <li className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location || job.city}</li>}
        {job.experience && <li className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{job.experience}</li>}
        {job.deadline && <li className={`flex items-center gap-1 ${left !== null && left <= 3 && left >= 0 ? 'font-semibold text-accent' : ''}`}><Clock className="h-3.5 w-3.5" />
          {left !== null && left >= 0 ? (left === 0 ? 'Last day today' : `${left} days left`) : `Closed ${fmtDate(job.deadline)}`}</li>}
      </ul>
      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <span className="chip capitalize">{job.employment_type}</span>
        <span className="chip">{labelMode[job.work_mode]}</span>
        <span className="chip">{job.is_fresher ? 'Freshers' : 'Experienced'}</span>
        {job.is_walkin && <span className="chip">Walk-in</span>}
        {sal && <span className="chip border-accent2/40 font-semibold text-accent2">{sal}</span>}
      </div>
      <div className="flex items-center justify-between border-t border-line pt-2 text-xs text-muted">
        <span>Posted {fmtDate(job.created_at)}</span>
        <JobActions id={job.id} slug={job.slug} title={job.title} />
      </div>
    </article>
  );
}
