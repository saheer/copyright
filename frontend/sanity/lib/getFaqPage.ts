import {cacheLife, cacheTag} from 'next/cache'
import {client} from './client'
import {faqPageQuery} from './queries'

export type FaqPageData = {
  heroTitle?: string | null
  heroSubtitle?: string | null
  heroImage?: string | null
  heroImageAlt?: string | null
  heroHotspot?: {x: number; y: number} | null
  faqs?:
    | {_key: string; question: string; answer: string; defaultOpen?: boolean | null}[]
    | null
} | null

// Cached like the other fetchers; busted by the "faqPage" tag
// (see app/api/revalidate/route.ts). SEO comes from getPageSeo("faqPage").
export async function getFaqPage(): Promise<FaqPageData> {
  'use cache'
  cacheLife('minutes')
  cacheTag('faqPage')

  return client.fetch(faqPageQuery)
}
