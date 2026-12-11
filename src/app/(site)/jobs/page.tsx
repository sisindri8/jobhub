import type { Metadata } from 'next';
import JobsListing from '@/components/JobsListing';
export const metadata: Metadata = { title: 'Browse all jobs', description: 'Search active government, IT, fresher, remote and private jobs across India.', alternates: { canonical: '/jobs' }, openGraph: { title: 'Browse all jobs', description: 'Search active government, IT, fresher, remote and private jobs across India.', url: '/jobs' } };
export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <JobsListing sp={searchParams} base="/jobs" />;
}
