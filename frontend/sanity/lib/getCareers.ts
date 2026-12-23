import {cacheLife, cacheTag} from 'next/cache'
import {client} from './client'
import {careersPageQuery, jobOpeningsQuery} from './queries'
import type {CareersPageData, JobOpening} from '@/lib/careers'

// Cached like the other fetchers; busted by the "careers" tag
// (see app/api/revalidate/route.ts). The page copy and the job openings share the tag.
export async function getCareersPage() {
  'use cache'
  cacheLife('minutes')
  cacheTag('careers')

  return client.fetch<CareersPageData | null>(careersPageQuery)
}

export async function getJobOpenings() {
  'use cache'
  cacheLife('minutes')
  cacheTag('careers')

  return client.fetch<JobOpening[]>(jobOpeningsQuery)
}
