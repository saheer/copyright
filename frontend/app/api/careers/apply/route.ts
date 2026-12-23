import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { newsletterClient } from "@/sanity/lib/newsletterClient";
import { activeJobRolesQuery } from "@/sanity/lib/queries";
import { DEFAULT_GENERAL_EMAIL, EMAIL_RE } from "@/lib/enquiry";
import {
  APPLICATION_LIMITS as LIMITS,
  CV_CONTENT_TYPES,
  CV_MAX_BYTES,
  CV_MAX_MB,
  GENERAL_ROLE,
  GENERAL_ROLE_LABEL,
  PHONE_RE,
  fileExtension,
  normalizeUrl,
  validateCv,
  type ApplicationField,
  type ApplyResponse,
} from "@/lib/careers";

// POST /api/careers/apply  (multipart/form-data, sent by components/careers/ApplicationForm.tsx)
//
// Everything that needs a secret happens here, on the server:
//   1. validation (the browser checks are only for convenience)
//   2. Cloudflare Turnstile verification   -> TURNSTILE_SECRET_KEY
//   3. the CV + answers are stored in the PRIVATE Sanity dataset -> SANITY_API_WRITE_TOKEN
//   4. the application is emailed with the CV attached via Resend -> RESEND_API_KEY,
//      CONTACT_FROM_EMAIL and CAREERS_TO_EMAIL (falls back to CONTACT_GENERAL_TO)
// The application counts as received when at least one of 3 / 4 worked.

const SUCCESS =
  "Thank you! Your application has been received. We will be in touch if your profile matches the role.";

const reply = (body: ApplyResponse, status = 200) =>
  NextResponse.json(body, { status });

const text = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
};

// The file extension alone can be faked, so also check the first bytes of the file
function looksLikeCv(ext: string, b: Buffer) {
  const starts = (sig: number[]) => sig.every((byte, i) => b[i] === byte);
  if (ext === ".pdf") return starts([0x25, 0x50, 0x44, 0x46]); // %PDF
  if (ext === ".docx") return starts([0x50, 0x4b, 0x03, 0x04]); // ZIP container
  if (ext === ".doc") return starts([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  return false;
}

async function verifyCaptcha(
  token: string,
): Promise<"ok" | "failed" | "unavailable"> {
  if (!token) return "failed";
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("[careers] TURNSTILE_SECRET_KEY is not set");
    return "unavailable";
  }
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: token }),
        cache: "no-store",
      },
    );
    const data = (await res.json()) as { success?: boolean };
    return data.success ? "ok" : "failed";
  } catch (error) {
    console.error("[careers] captcha verification request failed", error);
    return "unavailable";
  }
}

type Application = {
  name: string;
  email: string;
  phone: string;
  location: string;
  roleId: string;
  roleTitle: string;
  linkedin: string;
  portfolio: string;
  message: string;
};

type Cv = { buffer: Buffer; filename: string; contentType: string };

// 1) Stored in the PRIVATE Sanity dataset (same one as enquiries and subscribers)
async function saveApplication(a: Application, cv: Cv) {
  const asset = await newsletterClient.assets.upload("file", cv.buffer, {
    filename: cv.filename,
    contentType: cv.contentType,
  });
  await newsletterClient.create({
    _id: `jobApplication.${randomUUID()}`,
    _type: "jobApplication",
    ...a,
    consent: true,
    cv: { _type: "file", asset: { _type: "reference", _ref: asset._id } },
    submittedAt: new Date().toISOString(),
    source: "careers-page",
  });
}

// 2) Emailed through Resend's REST API, CV attached
async function sendApplicationEmail(a: Application, cv: Cv) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from)
    throw new Error("RESEND_API_KEY / CONTACT_FROM_EMAIL not set");

  const to =
    process.env.CAREERS_TO_EMAIL ||
    process.env.CONTACT_GENERAL_TO ||
    DEFAULT_GENERAL_EMAIL;

  const subject =
    `[Careers] ${a.roleTitle} - application from ${a.name}`.replace(
      /[\r\n]+/g,
      " ",
    );
  const body = [
    `Role: ${a.roleTitle}`,
    `Name: ${a.name}`,
    `Email: ${a.email}`,
    `Phone: ${a.phone || "-"}`,
    `Location: ${a.location}`,
    `LinkedIn: ${a.linkedin || "-"}`,
    `Portfolio / website: ${a.portfolio || "-"}`,
    "",
    "Why they would like to join CII:",
    a.message,
    "",
    `CV attached: ${cv.filename}`,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    // reply_to = the candidate, so "Reply" in your inbox answers them directly
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: a.email,
      subject,
      text: body,
      attachments: [
        { filename: cv.filename, content: cv.buffer.toString("base64") },
      ],
    }),
  });
  if (!res.ok)
    throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
}

export async function POST(req: NextRequest) {
  // Cheap early rejection; Vercel itself refuses bodies over 4.5 MB before this runs
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > CV_MAX_BYTES + 256 * 1024) {
    return reply(
      {
        ok: false,
        message: `That file is too large. Please upload a file under ${CV_MAX_MB} MB.`,
        errors: { cv: `The maximum size is ${CV_MAX_MB} MB.` },
      },
      413,
    );
  }

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return reply({ ok: false, message: "We couldn't read your application. Please try again." }, 400);
  }

  // Honeypot: real visitors never see this field, bots usually fill it.
  // Pretend it worked so the bot learns nothing.
  if (text(fd, "company_website") !== "") return reply({ ok: true, message: SUCCESS });

  const v = {
    name: text(fd, "name"),
    email: text(fd, "email").toLowerCase(),
    phone: text(fd, "phone"),
    location: text(fd, "location"),
    role: text(fd, "role"),
    linkedinRaw: text(fd, "linkedin"),
    portfolioRaw: text(fd, "portfolio"),
    message: text(fd, "message"),
    consent: text(fd, "consent") === "yes",
  };
  const file = fd.get("cv");
  const linkedin = normalizeUrl(v.linkedinRaw);
  const portfolio = normalizeUrl(v.portfolioRaw);

  // The chosen role must be a real, active opening (or "general" when none is open)
  const roles = await client
    .fetch<{ _id: string; title: string }[]>(activeJobRolesQuery)
    .catch((error) => {
      console.error("[careers] could not load job openings", error);
      return null;
    });
  const matched = roles?.find((r) => r._id === v.role);
  const roleTitle =
    matched?.title ?? (v.role === GENERAL_ROLE ? GENERAL_ROLE_LABEL : "");

  // ---- validation -------------------------------------------------------
  const errors: Partial<Record<ApplicationField, string>> = {};

  if (v.name.length < 2) errors.name = "Please enter your full name.";
  else if (v.name.length > LIMITS.name)
    errors.name = `Please keep your name under ${LIMITS.name} characters.`;

  if (!v.email) errors.email = "Please enter your email address.";
  else if (v.email.length > LIMITS.email || !EMAIL_RE.test(v.email))
    errors.email = "Please enter a valid email address.";

  if (v.phone && !PHONE_RE.test(v.phone))
    errors.phone = "Please enter a valid phone number.";

  if (!v.location) errors.location = "Please tell us where you are based.";
  else if (v.location.length > LIMITS.location)
    errors.location = `Please keep this under ${LIMITS.location} characters.`;

  if (!roleTitle) errors.role = "Please choose one of the listed roles.";

  if (linkedin === null) errors.linkedin = "Please enter a valid link.";
  if (portfolio === null) errors.portfolio = "Please enter a valid link.";

  if (v.message.length < 20)
    errors.message = "Please tell us a little more (at least 20 characters).";
  else if (v.message.length > LIMITS.message)
    errors.message = `Please keep this under ${LIMITS.message} characters.`;

  if (!v.consent)
    errors.consent = "Please confirm this before submitting your application.";

  let cv: Cv | null = null;
  if (!(file instanceof File) || file.size === 0) {
    errors.cv = "Please attach your CV or résumé.";
  } else {
    const problem = validateCv(file);
    if (problem) {
      errors.cv = problem;
    } else {
      const ext = fileExtension(file.name);
      const buffer = Buffer.from(await file.arrayBuffer());
      if (!looksLikeCv(ext, buffer)) {
        errors.cv = "This file doesn't look like a valid PDF, DOC or DOCX.";
      } else {
        cv = {
          buffer,
          // keep the visible name, drop anything unsafe
          filename: file.name.replace(/[^\w.\- ()]+/g, "_").slice(0, 120),
          contentType: CV_CONTENT_TYPES[ext],
        };
      }
    }
  }

  if (Object.keys(errors).length > 0 || !cv) {
    return reply(
      { ok: false, message: "Please check the highlighted fields.", errors },
      422,
    );
  }

  // ---- CAPTCHA ----------------------------------------------------------
  const captcha = await verifyCaptcha(text(fd, "captchaToken"));
  if (captcha === "failed") {
    return reply(
      {
        ok: false,
        message: "Please confirm that you are not a robot and try again.",
        errors: { captcha: "Verification failed. Please try again." },
      },
      400,
    );
  }
  if (captcha === "unavailable") {
    return reply(
      {
        ok: false,
        message:
          "The application form is unavailable right now. Please email us directly.",
      },
      503,
    );
  }

  // ---- store + notify ---------------------------------------------------
  const application: Application = {
    name: v.name,
    email: v.email,
    phone: v.phone,
    location: v.location,
    roleId: v.role,
    roleTitle,
    linkedin: linkedin ?? "",
    portfolio: portfolio ?? "",
    message: v.message,
  };

  const [saved, emailed] = await Promise.allSettled([
    saveApplication(application, cv),
    sendApplicationEmail(application, cv),
  ]);
  if (saved.status === "rejected")
    console.error("[careers] could not save application", saved.reason);
  if (emailed.status === "rejected")
    console.error("[careers] could not email application", emailed.reason);

  // Success if at least one of the two worked, so an application is never silently lost
  if (saved.status === "rejected" && emailed.status === "rejected") {
    return reply(
      {
        ok: false,
        message:
          "Something went wrong while sending your application. Please try again in a moment.",
      },
      500,
    );
  }

  return reply({ ok: true, message: SUCCESS });
}
