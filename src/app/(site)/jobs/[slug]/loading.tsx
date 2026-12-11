export default function Loading() {
  return <div className="mx-auto max-w-7xl space-y-4 px-4 py-10"><div className="skeleton h-12 w-2/3" /><div className="skeleton h-6 w-1/3" /><div className="grid gap-3 sm:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-20" />)}</div><div className="skeleton h-72" /></div>;
}
