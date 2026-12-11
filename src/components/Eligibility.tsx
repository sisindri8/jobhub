'use client';
import { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
const RANK: Record<string, number> = { Any: 0, '10th': 1, '12th': 2, ITI: 2, Diploma: 3, Graduate: 4, Postgraduate: 5 };
type Req = { education_level?: string; min_experience_years?: number; min_age?: number | null; max_age?: number | null; skills?: string[] };
export default function Eligibility({ req }: { req: Req }) {
  const [edu, setEdu] = useState(''); const [year, setYear] = useState(''); const [exp, setExp] = useState(''); const [age, setAge] = useState(''); const [skills, setSkills] = useState('');
  const [run, setRun] = useState(false);
  const checks: { label: string; state: 'ok' | 'no' | 'unknown'; note: string }[] = [];
  if (run) {
    if (req.education_level && req.education_level !== 'Any') checks.push(!edu ? { label: 'Education', state: 'unknown', note: `Requires ${req.education_level} or higher` }
      : RANK[edu] >= RANK[req.education_level] ? { label: 'Education', state: 'ok', note: `${edu} meets ${req.education_level}` } : { label: 'Education', state: 'no', note: `Requires ${req.education_level} or higher` });
    if (req.min_experience_years) checks.push(exp === '' ? { label: 'Experience', state: 'unknown', note: `Needs ${req.min_experience_years}+ yrs` }
      : +exp >= req.min_experience_years ? { label: 'Experience', state: 'ok', note: `${exp} yrs ≥ ${req.min_experience_years}` } : { label: 'Experience', state: 'no', note: `Needs ${req.min_experience_years}+ yrs` });
    if (req.min_age || req.max_age) { const r = `${req.min_age ?? '—'} to ${req.max_age ?? '—'} yrs`;
      checks.push(age === '' ? { label: 'Age', state: 'unknown', note: `Limit: ${r} (relaxations may apply)` }
        : (!req.min_age || +age >= req.min_age) && (!req.max_age || +age <= req.max_age) ? { label: 'Age', state: 'ok', note: `Within ${r}` } : { label: 'Age', state: 'no', note: `Limit: ${r} (check category relaxations)` }); }
    if (req.skills?.length) { const have = skills.toLowerCase().split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
      const hit = req.skills.filter((s) => have.some((h) => s.toLowerCase().includes(h) || h.includes(s.toLowerCase())));
      checks.push(!have.length ? { label: 'Skills', state: 'unknown', note: `Listed: ${req.skills.slice(0, 5).join(', ')}` }
        : { label: 'Skills', state: hit.length === req.skills.length ? 'ok' : hit.length ? 'unknown' : 'no', note: `${hit.length}/${req.skills.length} listed skills matched` }); }
  }
  const icon = { ok: <CheckCircle2 className="h-5 w-5 text-accent2" />, no: <XCircle className="h-5 w-5 text-red-500" />, unknown: <HelpCircle className="h-5 w-5 text-muted" /> };
  return (
    <section id="eligibility" className="card p-5 no-print">
      <h2 className="font-display text-2xl font-bold">Check your eligibility</h2>
      <form onSubmit={(e) => { e.preventDefault(); setRun(true); }} className="mt-4 grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="e-edu">Highest education</label>
          <select id="e-edu" className="input" value={edu} onChange={(e) => setEdu(e.target.value)}><option value="">Select</option>{['10th', '12th', 'ITI', 'Diploma', 'Graduate', 'Postgraduate'].map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label className="label" htmlFor="e-year">Graduation year</label><input id="e-year" className="input" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" /></div>
        <div><label className="label" htmlFor="e-exp">Experience (years)</label><input id="e-exp" className="input" type="number" min={0} step="0.5" value={exp} onChange={(e) => setExp(e.target.value)} /></div>
        <div><label className="label" htmlFor="e-age">Age</label><input id="e-age" className="input" type="number" min={14} max={80} value={age} onChange={(e) => setAge(e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="e-sk">Your skills (comma separated)</label><input id="e-sk" className="input" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Java, SQL, communication" /></div>
        <div className="sm:col-span-2"><button className="btn-primary">Check eligibility</button></div>
      </form>
      {run && (checks.length ? <ul className="mt-5 space-y-2" aria-live="polite">{checks.map((c) => <li key={c.label} className="flex items-start gap-3 rounded-xl bg-bg p-3">{icon[c.state]}<div><p className="text-sm font-semibold">{c.label}</p><p className="text-sm text-muted">{c.note}</p></div></li>)}</ul>
        : <p className="mt-4 text-sm text-muted">This listing has no specific requirements configured, so there is nothing to check.</p>)}
      <p className="mt-4 text-xs text-muted">Indicative check only, not an official eligibility decision. Always read the official notification{year ? ` (graduation year ${year} is not scored)` : ''}.</p>
    </section>
  );
}
