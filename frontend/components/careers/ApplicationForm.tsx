"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import TurnstileWidget from "@/components/TurnstileWidget";
import {
  CV_ACCEPT,
  CV_MAX_MB,
  formatBytes,
  validateCv,
  type ApplicationField,
  type ApplyResponse,
  type RoleOption,
} from "@/lib/careers";
import { ROLE_SELECT_ID, SELECT_ROLE_EVENT } from "./ApplyRoleButton";

const labelCls = "mb-2 block text-[13px] font-semibold text-[#0B1F5C]";
const inputCls =
  "w-full rounded-lg border border-[#DCE4F0] bg-[#F5F7FB] px-4 text-[15px] text-[#0B1F5C] placeholder:text-[#7C8BA7] transition-colors focus:border-brand-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/25 aria-[invalid=true]:border-red-400";

type Errors = Partial<Record<ApplicationField, string>>;
type Status = { kind: "idle" | "success" | "error"; message: string };

function Label({
  htmlFor,
  required,
  children,
}: {
  htmlFor: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className={labelCls}>
      {children}
      {required && <span aria-hidden> *</span>}
    </label>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-1.5 text-[13px] text-red-600">
      {error}
    </p>
  );
}

function Field({
  uid,
  name,
  label,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  required,
  maxLength,
  error,
}: {
  uid: string;
  name: string;
  label: string;
  placeholder: string;
  type?: string;
  inputMode?: "url" | "tel" | "email" | "text";
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  error?: string;
}) {
  const id = `${uid}-${name}`;
  return (
    <div>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <input
        id={id}
        name={name}
        type={type}
        inputMode={inputMode}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputCls} h-[52px]`}
      />
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

export default function ApplicationForm({ roles }: { roles: RoleOption[] }) {
  const uid = useId();
  const defaultRole = roles[0]?.value ?? "";
  const [role, setRole] = useState(defaultRole);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });
  const [token, setToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // new Turnstile challenge after every submit
  const [pending, setPending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // "Apply for this role" on a card pre-selects that role here
  useEffect(() => {
    function onSelectRole(e: Event) {
      const id = (e as CustomEvent<{ roleId?: string }>).detail?.roleId;
      if (id && roles.some((r) => r.value === id)) setRole(id);
    }
    window.addEventListener(SELECT_ROLE_EVENT, onSelectRole);
    return () => window.removeEventListener(SELECT_ROLE_EVENT, onSelectRole);
  }, [roles]);

  function onFileChange(files: FileList | null) {
    const f = files?.[0] ?? null;
    if (!f) return clearFile();
    const problem = validateCv(f);
    if (problem) {
      // Don't keep an unusable file in the form
      if (fileRef.current) fileRef.current.value = "";
      setFile(null);
      setErrors((prev) => ({ ...prev, cv: problem }));
      return;
    }
    setFile(f);
    setErrors((prev) => ({ ...prev, cv: undefined }));
  }

  function clearFile() {
    if (fileRef.current) fileRef.current.value = "";
    setFile(null);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget; // read before any await

    const cvProblem = file ? validateCv(file) : "Please attach your CV or résumé.";
    if (cvProblem) {
      setErrors({ cv: cvProblem });
      setStatus({ kind: "error", message: "Please check the highlighted fields." });
      return;
    }

    setPending(true);
    setErrors({});
    setStatus({ kind: "idle", message: "" });

    try {
      const res = await fetch("/api/careers/apply", {
        method: "POST",
        body: new FormData(form),
      });
      let data: ApplyResponse | null = null;
      try {
        data = (await res.json()) as ApplyResponse;
      } catch {
        /* not JSON (e.g. the platform rejected an oversized upload) */
      }

      if (res.ok && data?.ok) {
        form.reset();
        clearFile();
        setRole(defaultRole);
        setStatus({ kind: "success", message: data.message });
      } else if (data) {
        setErrors(data.errors ?? {});
        setStatus({ kind: "error", message: data.message });
      } else {
        setStatus({
          kind: "error",
          message:
            res.status === 413
              ? `That file is too large. Please upload a file under ${CV_MAX_MB} MB.`
              : "Something went wrong while sending your application. Please try again in a moment.",
        });
      }
    } catch {
      setStatus({
        kind: "error",
        message:
          "We couldn't reach the server. Please check your connection and try again.",
      });
    } finally {
      setPending(false);
      setAttempt((n) => n + 1);
    }
  }

  const fileId = `${uid}-cv`;
  const consentId = `${uid}-consent`;
  const roleError = errors.role;

  return (
    <form
      onSubmit={onSubmit}
      aria-label="Job application"
      className="rounded-[26px] border border-[#D9E4F0] bg-white p-6 shadow-[0_24px_60px_-40px_rgba(10,26,58,0.35)] sm:p-8 lg:p-10"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field
          uid={uid}
          name="name"
          label="Full name"
          placeholder="Your full name"
          autoComplete="name"
          maxLength={100}
          required
          error={errors.name}
        />
        <Field
          uid={uid}
          name="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          maxLength={254}
          required
          error={errors.email}
        />
        <Field
          uid={uid}
          name="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          placeholder="+91 00000 00000"
          autoComplete="tel"
          maxLength={25}
          error={errors.phone}
        />
        <Field
          uid={uid}
          name="location"
          label="Current location"
          placeholder="City, country"
          autoComplete="address-level2"
          maxLength={120}
          required
          error={errors.location}
        />
      </div>

      {/* Role: same list as the open-position cards */}
      <div className="mt-6">
        <Label htmlFor={ROLE_SELECT_ID} required>
          Role
        </Label>
        <div className="relative">
          <select
            id={ROLE_SELECT_ID}
            name="role"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            aria-invalid={!!roleError}
            aria-describedby={roleError ? `${uid}-role-error` : undefined}
            className={`${inputCls} h-[52px] cursor-pointer appearance-none pr-11`}
          >
            {roles.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B1F5C]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 8 5 5 5-5" />
          </svg>
        </div>
        <FieldError id={`${uid}-role-error`} error={roleError} />
      </div>

      <div className="mt-6 grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field
          uid={uid}
          name="linkedin"
          label="LinkedIn profile"
          type="text"
          inputMode="url"
          placeholder="https://linkedin.com/in/..."
          autoComplete="url"
          maxLength={300}
          error={errors.linkedin}
        />
        <Field
          uid={uid}
          name="portfolio"
          label="Portfolio or website"
          type="text"
          inputMode="url"
          placeholder="https://..."
          autoComplete="off"
          maxLength={300}
          error={errors.portfolio}
        />
      </div>

      <div className="mt-6">
        <Label htmlFor={`${uid}-message`} required>
          Why would you like to join CII?
        </Label>
        <textarea
          id={`${uid}-message`}
          name="message"
          rows={5}
          required
          maxLength={4000}
          placeholder="Tell us about your relevant experience and interest in this role."
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${uid}-message-error` : undefined}
          className={`${inputCls} min-h-[140px] resize-y py-3.5`}
        />
        <FieldError id={`${uid}-message-error`} error={errors.message} />
      </div>

      {/* CV upload: the real input is visually hidden but stays focusable and "required" */}
      <div className="mt-6">
        <Label htmlFor={fileId} required>
          CV or résumé
        </Label>
        <div className="relative">
          <input
            ref={fileRef}
            id={fileId}
            name="cv"
            type="file"
            accept={CV_ACCEPT}
            required
            onChange={(e) => onFileChange(e.target.files)}
            aria-invalid={!!errors.cv}
            aria-describedby={`${fileId}-hint${errors.cv ? ` ${fileId}-error` : ""}`}
            className="peer sr-only"
          />
          <label
            htmlFor={fileId}
            className="flex min-h-[78px] cursor-pointer items-center justify-between gap-4 rounded-xl border border-dashed border-[#B9C9E3] bg-[#F5F8FD] px-5 py-4 transition-colors hover:border-brand-blue hover:bg-[#EEF3FB] peer-focus-visible:border-brand-blue peer-focus-visible:ring-2 peer-focus-visible:ring-brand-blue/25 peer-aria-[invalid=true]:border-red-400"
          >
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold text-[#0B1F5C]">
                {file ? file.name : "Choose a PDF, DOC or DOCX file"}
              </span>
              <span
                id={`${fileId}-hint`}
                className="mt-1 block text-xs text-[#6B7C9B]"
              >
                {file
                  ? `${formatBytes(file.size)} selected`
                  : `Maximum file size: ${CV_MAX_MB} MB`}
              </span>
            </span>
            <span className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand-blue shadow-[0_1px_2px_rgba(10,26,58,0.12)]">
              {file ? "Change" : "Browse"}
            </span>
          </label>
        </div>
        {file && (
          <button
            type="button"
            onClick={clearFile}
            className="mt-2 text-[13px] font-medium text-[#6B7C9B] underline-offset-2 hover:text-[#0B1F5C] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Remove file
          </button>
        )}
        <FieldError id={`${fileId}-error`} error={errors.cv} />
      </div>

      {/* Honeypot: hidden from people and screen readers, bots tend to fill it */}
      <div
        aria-hidden
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor={`${uid}-company-website`}>Company website</label>
        <input
          id={`${uid}-company-website`}
          name="company_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Token from the CAPTCHA widget, verified on the server */}
      <input type="hidden" name="captchaToken" value={token ?? ""} />

      <div className="mt-6">
        <div className="flex items-start gap-3">
          <input
            id={consentId}
            name="consent"
            type="checkbox"
            value="yes"
            required
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${consentId}-error` : undefined}
            className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded border-[#B9C9E3] accent-brand-blue"
          />
          <label
            htmlFor={consentId}
            className="cursor-pointer text-[13px] leading-[1.5] text-[#2B3E73]"
          >
            I confirm that the information provided is accurate and may be used
            to assess my application. <span aria-hidden>*</span>
          </label>
        </div>
        <FieldError id={`${consentId}-error`} error={errors.consent} />
      </div>

      <div className="mt-6">
        <TurnstileWidget
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          resetKey={attempt}
          onToken={setToken}
        />
        {errors.captcha && (
          <p className="mt-1.5 text-[13px] text-red-600">{errors.captcha}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending || !token}
        className="group/submit mt-6 inline-flex h-[52px] items-center gap-3 rounded-full bg-brand-blue px-8 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#123a85] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit Application"}
        {!pending && (
          <span
            aria-hidden
            className="transition-transform duration-300 group-hover/submit:translate-x-1 motion-reduce:transition-none"
          >
            →
          </span>
        )}
      </button>

      {/* Always rendered so the layout doesn't jump when a message appears */}
      <p
        role="status"
        aria-live="polite"
        className={`mt-5 min-h-[1.5rem] text-sm ${
          status.kind === "success"
            ? "text-emerald-700"
            : status.kind === "error"
              ? "text-red-600"
              : "text-transparent"
        }`}
      >
        {status.message}
      </p>
    </form>
  );
}
