// Shared by the header dropdown, the /services page and the detail pages.

export type Hotspot = { x: number; y: number } | null | undefined;

export type ServiceMenuItem = {
  _id: string;
  title: string;
  slug: string;
  image?: string | null;
  imageAlt?: string | null;
  // Header dropdown only: short label + tall picture (falls back to `image` in the query)
  menuLabel?: string | null;
  menuImage?: string | null;
  menuImageAlt?: string | null;
  menuImageHotspot?: Hotspot;
};

export type MediaType = "image" | "video";

export type ServiceCardData = ServiceMenuItem & {
  shortDescription?: string | null;
  features?: string[] | null;
  hotspot?: Hotspot;
  // "image" (default, also used by older documents) or "video" (plays on hover)
  cardMediaType?: MediaType | null;
  cardVideo?: string | null;
  cardVideoMime?: string | null;
  // Optional poster for the card video; falls back to `image`
  cardPoster?: string | null;
  cardPosterHotspot?: Hotspot;
  // /services hub card only. All optional: older documents have none of them.
  hubTitle?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
};

// Where a hub card's button goes: the editor's link if it is a site path or an
// https URL, otherwise (empty, or anything else, e.g. javascript:) the service page.
export function resolveCardLink(href: string | null | undefined, slug: string) {
  const value = href?.trim();
  if (value && /^\/(?!\/)/.test(value)) return { href: value, external: false };
  if (value && /^https?:\/\//i.test(value)) return { href: value, external: true };
  return { href: `/services/${slug}`, external: false };
}

// Banner text on /services/[slug]: the big short name and the caption beside it
export type ServiceHeroText = {
  shortTitle?: string | null; // falls back to the service title
  caption?: string | null;
};

// Banner media on /services/[slug]: the page passes these to <ServiceHero>
export type ServiceHeroMedia = {
  mediaType?: MediaType | null;
  video?: string | null;
  videoMime?: string | null;
  // Optional poster for the hero video; falls back to the hero image
  poster?: string | null;
  posterHotspot?: Hotspot;
};

// Used by the header dropdown until the services are published in Sanity
export const SERVICES_FALLBACK: ServiceMenuItem[] = [
  { _id: "fallback-1", title: "Live Stream Anti-Piracy Protection", menuLabel: "Live", slug: "live-stream-anti-piracy-protection" },
  { _id: "fallback-2", title: "Video & Mobile Content Protection", menuLabel: "Video", slug: "video-mobile-content-protection" },
  { _id: "fallback-3", title: "Brand Protection", menuLabel: "Brand", slug: "brand-protection" },
  { _id: "fallback-4", title: "Research & Advisory Services", slug: "research-advisory-services" },
];


// Sanity hotspot -> CSS object-position, so the chosen focal point survives cropping
export function hotspotStyle(h: Hotspot) {
  return h ? { objectPosition: `${h.x * 100}% ${h.y * 100}%` } : undefined;
}