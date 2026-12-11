'use client';
import { useRef } from 'react';
export default function HtmlField({ name, label, value, rows = 10 }: { name: string; label: string; value?: string; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const wrap = (a: string, b: string) => { const t = ref.current!; const s = t.selectionStart, e = t.selectionEnd; const sel = t.value.slice(s, e) || 'text';
    t.setRangeText(a + sel + b, s, e, 'select'); t.focus(); };
  const btn = 'rounded border border-line px-2 py-1 text-xs font-semibold hover:bg-line/50';
  return (<div><label className="label" htmlFor={name}>{label}</label>
    <div className="mb-1 flex flex-wrap gap-1"><button type="button" className={btn} onClick={() => wrap('<strong>', '</strong>')}>B</button><button type="button" className={btn} onClick={() => wrap('<em>', '</em>')}>I</button>
      <button type="button" className={btn} onClick={() => wrap('<h2>', '</h2>')}>H2</button><button type="button" className={btn} onClick={() => wrap('<ul>\n<li>', '</li>\n</ul>')}>List</button>
      <button type="button" className={btn} onClick={() => { const u = prompt('URL (https://…)'); if (u) wrap(`<a href="${u.replace(/"/g, '')}">`, '</a>'); }}>Link</button></div>
    <textarea ref={ref} id={name} name={name} rows={rows} defaultValue={value} className="input font-mono text-[13px]" />
    <p className="mt-1 text-xs text-muted">HTML is sanitized on save (scripts, styles and event handlers are removed).</p></div>);
}
