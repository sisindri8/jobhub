'use client';
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (<main className="mx-auto max-w-lg px-4 py-24 text-center">
    <p className="font-display text-3xl">Something went wrong</p><p className="mt-2 text-muted">Please try again in a moment.</p>
    <button onClick={reset} className="btn-primary mt-6">Retry</button></main>);
}
