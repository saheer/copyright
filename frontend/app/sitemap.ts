import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { groq } from "next-sanity";
import { client } from "@/sanity/lib/client";
import { SITE_URL } from "@/sanity/lib/seo";

// SITE_URL comes from NEXT_PUBLIC_SITE_URL, then the Vercel production domain,
// then http://localhost:3000 (see sanity/lib/seo.ts).
const BASE_URL = SITE_URL.replace(/\/+$/, "");

// Every static page under app/(site)/, with the Sanity document type holding its
// SEO settings. Add new pages here.
const STATIC_ROUTES = [
  { path: "/", type: "home" },
  { path: "/about-us", type: "about" },
  { path: "/services", type: "servicesPage" },
  { path: "/our-technology", type: "ourTechnology" },
  { path: "/digital-digest", type: "digestPage" },
  { path: "/digital-footprint", type: "digitalFootprintPage" },
  { path: "/contact-us", type: "contact" },
  { path: "/copyright-account-suspension-faqs", type: "faqPage" },
  { path: "/careers", type: "careersPage" },
];

// Anything marked "Hide from search engines" in Sanity is left out
const sitemapQuery = groq`{
  "hiddenTypes": *[_type in $types && seo.noIndex == true]._type,
  "posts": *[_type == "post" && defined(slug.current) && seo.noIndex != true]
    | order(publishedAt desc){"slug": slug.current, _updatedAt}
}`;

type SitemapData = {
  hiddenTypes: string[];
  posts: { slug: string; _updatedAt?: string }[];
};

// Cached like the other fetchers; the Sanity webhook refreshes both tags
async function getSitemapData(): Promise<SitemapData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("digitalDigest", "seo");

  return client.fetch(sitemapQuery, {
    types: STATIC_ROUTES.map((r) => r.type),
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { hiddenTypes, posts } = await getSitemapData();

  const pages = STATIC_ROUTES.filter((r) => !hiddenTypes.includes(r.type)).map(
    (r) => ({ url: `${BASE_URL}${r.path}` }),
  );

  const articles = posts.map((p) => ({
    url: `${BASE_URL}/digital-digest/${encodeURIComponent(p.slug)}`,
    lastModified: p._updatedAt,
  }));

  return [...pages, ...articles];
}
