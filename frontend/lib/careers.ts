import type { HeroVideoFields } from "@/components/HeroMedia";
// Shared by the Careers page components (client + server) and app/api/careers/apply/route.ts.
// Nothing secret lives here.

// ---------------------------------------------------------------------------
// Sanity data shapes (see the `careersPage` and `jobOpening` schemas in the Studio)

export type Hotspot = { x: number; y: number } | null;

export type CareersPageData = HeroVideoFields & {
  heroEyebrow?: string | null;
  heroHeadingWhite?: string | null;
  heroHeadingBlue?: string | null;
  heroDescription?: string | null;
  heroBackground?: string | null;
  heroBackgroundAlt?: string | null;
  heroHotspot?: Hotspot;

  positionsEyebrow?: string | null;
  positionsHeading?: string | null;
  positionsIntro?: string | null;
  cardButtonLabel?: string | null;
  noPositionsMessage?: string | null;

  applyEyebrow?: string | null;
  applyHeading?: string | null;
  applyDescription?: string | null;
  noteTitle?: string | null;
  noteText?: string | null;
};

export type JobOpening = {
  _id: string;
  title: string;
  employmentType?: string | null;
  locationMode?: string | null;
  summary?: string | null;
  tags?: string[] | null;
};

export type RoleOption = { value: string; label: string };

// ---------------------------------------------------------------------------
// Shown until the "Careers Page" document is published in Sanity
// (each field falls back separately, like the Contact Us page).

export const CAREERS_DEFAULTS = {
  heroEyebrow: "Careers at CII",
  heroHeadingWhite: "Build a safer",
  heroHeadingBlue: "digital environment.",
  heroDescription:
    "Join a specialist team combining intelligence, technology and legal expertise to protect valuable rights worldwide.",
  positionsEyebrow: "Open positions",
  positionsHeading: "Do work that matters.",
  positionsIntro:
    "We are looking for curious, precise and collaborative people who can turn complex digital challenges into focused action.",
  cardButtonLabel: "Apply for this role",
  noPositionsMessage:
    "There are no open positions right now. You can still introduce yourself with the form below.",
  applyEyebrow: "Apply to CII",
  applyHeading: "Start your application.",
  applyDescription:
    "Tell us about your experience and the role that interests you. Fields marked with an asterisk are required.",
  noteTitle: "How we use your details",
  noteText:
    "We use what you share only to assess your application. Please upload your CV as a PDF, DOC or DOCX file.",
} as const;

// ---------------------------------------------------------------------------
// Application form

// Used as the Role value when no position is open ("general application")
export const GENERAL_ROLE = "general";
export const GENERAL_ROLE_LABEL = "General application";

// Vercel serverless functions reject request bodies over 4.5 MB, so the CV limit
// has to stay below that (the rest of the form is only a few KB).
export const CV_MAX_MB = 4;
export const CV_MAX_BYTES = CV_MAX_MB * 1024 * 1024;
export const CV_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;
export const CV_ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const CV_CONTENT_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export const APPLICATION_LIMITS = {
  name: 100,
  email: 254,
  location: 120,
  url: 300,
  message: 4000,
} as const;

export type ApplicationField =
  | "name"
  | "email"
  | "phone"
  | "location"
  | "role"
  | "linkedin"
  | "portfolio"
  | "message"
  | "cv"
  | "consent"
  | "captcha";

export type ApplyResponse = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<ApplicationField, string>>;
};

export const PHONE_RE = /^\+?[\d\s().-]{7,25}$/;

export function fileExtension(name: string) {
  const i = name.lastIndexOf(".");
  return i === -1 ? "" : name.slice(i).toLowerCase();
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns an error message, or null when the file is acceptable. Used in the browser and on the server. */
export function validateCv(file: { name: string; size: number }): string | null {
  if (!(CV_EXTENSIONS as readonly string[]).includes(fileExtension(file.name)))
    return "Please upload your CV as a PDF, DOC or DOCX file.";
  if (file.size === 0) return "This file is empty. Please choose another one.";
  if (file.size > CV_MAX_BYTES)
    return `This file is ${formatBytes(file.size)}. The maximum size is ${CV_MAX_MB} MB.`;
  return null;
}

/** Accepts "linkedin.com/in/me" as well as full links; returns a clean https URL, "" when empty, or null when invalid. */
export function normalizeUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return "";
  if (raw.length > APPLICATION_LIMITS.url) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}
