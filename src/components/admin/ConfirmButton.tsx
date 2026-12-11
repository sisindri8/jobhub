'use client';
export default function ConfirmButton({ children, message }: { children: React.ReactNode; message: string }) {
  return <button className="btn-primary" onClick={(e) => { const f = e.currentTarget.form; const act = (f?.elements.namedItem('_action') as HTMLSelectElement)?.value;
    if (act === 'delete' && !confirm(message)) e.preventDefault(); }}>{children}</button>;
}
