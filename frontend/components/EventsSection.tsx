import Image from "next/image";
import { manrope } from "@/app/fonts";

type EventItem = {
  _key: string;
  status?: "recent" | "upnext" | null;
  statusLabel?: string | null;
  category?: string | null;
  date?: string | null;
  title?: string | null;
  description?: string | null;
  coverageLabel?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  hotspot?: { x: number; y: number } | null;
};

type Props = {
  eyebrow?: string | null;
  headingWhite?: string | null;
  headingBlue?: string | null;
  description?: string | null;
  items?: EventItem[] | null;
};

// "2026-11-22" -> "22 November 2026" (UTC so the day never shifts with the visitor's timezone)
function formatDate(date?: string | null) {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function CalendarIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 text-brand-cyan"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

/**
 * Home Page "recent events" listing. Display cards only: there are no detail
 * pages yet, so nothing here is a link. When an Events detail page is added
 * later, wrap the card in a <Link> and add `slug` to the query projection.
 */
export default function EventsSection({
  eyebrow,
  headingWhite,
  headingBlue,
  description,
  items,
}: Props) {
  const events = (items ?? []).filter((e) => e?.title);
  if (events.length === 0) return null;

  const hasHeading = Boolean(headingWhite || headingBlue);

  return (
    <section
      {...(hasHeading
        ? { "aria-labelledby": "events-heading" }
        : { "aria-label": "Recent events" })}
      className="bg-[#010F2E] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-8 lg:px-15">
        {/* Heading row */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-cyan">
                {eyebrow}
              </p>
            )}
            {hasHeading && (
              <h2
                id="events-heading"
                className={`${manrope.className} mt-4 max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-white lg:text-[3.25rem]`}
              >
                {headingWhite}
                {headingWhite && headingBlue && <br />}
                {headingBlue && (
                  <span className="text-brand-cyan">{headingBlue}</span>
                )}
              </h2>
            )}
          </div>
          {description && (
            <p className="max-w-sm text-base leading-relaxed text-[#B8C2D4] lg:pb-2">
              {description}
            </p>
          )}
        </div>

        {/* Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-8">
          {events.map((event) => {
            const upNext = event.status === "upnext";
            const pill =
              event.statusLabel?.trim() ||
              (upNext ? "Up next" : "Recently covered");
            const footer =
              event.coverageLabel?.trim() ||
              (upNext ? "Upcoming Coverage" : "Event Coverage");
            const date = formatDate(event.date);

            return (
              <article
                key={event._key}
                className={`flex flex-col overflow-hidden rounded-3xl border ${
                  upNext
                    ? "border-brand-cyan/50 bg-[#10294F]"
                    : "border-white/10 bg-[#0B1D45]"
                }`}
              >
                {/* Media */}
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#0B1D45]">
                  {event.image && (
                    <Image
                      src={event.image}
                      alt={event.imageAlt || ""}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                      style={
                        event.hotspot
                          ? {
                              objectPosition: `${event.hotspot.x * 100}% ${event.hotspot.y * 100}%`,
                            }
                          : undefined
                      }
                    />
                  )}
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-950/80 to-transparent"
                  />
                  <span
                    className={`absolute left-4 top-4 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[#0C225E] ${
                      upNext ? "bg-brand-cyan" : "bg-white"
                    }`}
                  >
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full bg-[#0C225E]"
                    />
                    {pill}
                  </span>
                  {event.category && (
                    <span className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[0.25em] text-white">
                      {event.category}
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-6 lg:p-7">
                  {date && (
                    <p className="flex items-center gap-3 text-[15px] text-[#C3CDE0]">
                      <CalendarIcon />
                      <time dateTime={event.date ?? undefined}>{date}</time>
                    </p>
                  )}
                  <h3
                    className={`${manrope.className} ${date ? "mt-4" : ""} text-2xl font-bold leading-tight tracking-tight text-white`}
                  >
                    {event.title}
                  </h3>
                  {event.description && (
                    <p className="mt-4 text-[15px] leading-relaxed text-[#B3BDD0]">
                      {event.description}
                    </p>
                  )}
                  <div className="mt-auto pt-8">
                    <p className="flex items-center gap-3 border-t border-white/10 pt-5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-cyan">
                      <span aria-hidden className="h-px w-6 bg-current" />
                      {footer}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
