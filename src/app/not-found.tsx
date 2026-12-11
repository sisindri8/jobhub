import Link from 'next/link';
export default function NotFound() {
  return (<main className="mx-auto max-w-lg px-4 py-24 text-center">
    <p className="font-display text-6xl">404</p><p className="mt-3 text-muted">We couldn’t find that page. The job may have been removed.</p>
    <Link href="/jobs" className="btn-primary mt-6">Browse all jobs</Link></main>);
}
