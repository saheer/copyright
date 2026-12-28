import Image from "next/image";
import { manrope } from "@/app/fonts";

type EventItem = {
  _id: string;
  title?: string | null;
  excerpt?: string | null;
  eventDate?: string | null;
  statusBadge?: string | null;
  categoryTag?: string | null;
  footerLabel?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  hotspot?: { x: number; y: number } | null;
};

type Props = {
  eyebrow?: string | null;
  headingWhite?: string | null;
  headingBlue?: string | null;
  description?: string | null;
  footnote?: string | null;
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
 * Home Page "recent events" cards. Events have no detail pages, so nothing here
 * is a link.
 */
export default function EventsSection({
  eyebrow,
  headingWhite,
  headingBlue,
  description,
  footnote,
  items,
}: Props) {
  const events = (items ?? []).filter((e) => e?.title);
  if (events.length === 0) return null;

  // Empty Studio fields fall back to the design wording
  const white = headingWhite?.trim();
  const blue = headingBlue?.trim();
  const useDefault = !white && !blue;
  const titleWhite = useDefault ? "Most recent" : white;
  const titleBlue = useDefault ? "events covered." : blue;

  return (
    <section
      aria-labelledby="events-heading"
      className="bg-[#010F2E] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1280] px-6 lg:px-12">
        {/* Heading row */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-cyan">
              {eyebrow?.trim() || "In the field. On the pulse."}
            </p>
            <h2
              id="events-heading"
              className={`${manrope.className} mt-4 max-w-2xl text-4xl font-extrabold leading-[1.1] tracking-tight text-white lg:text-[3.25rem]`}
            >
              {titleWhite}
              {titleWhite && titleBlue && <br />}
              {titleBlue && (
                <span className="text-brand-cyan">{titleBlue}</span>
              )}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[#B8C2D4] lg:max-w-[420px] lg:pb-2">
            {description?.trim() ||
              "A look at the latest events we’ve helped protect — and what’s coming next."}
          </p>
        </div>

        {/* Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {events.map((event) => {
            // The badge is free text, so the highlight follows its wording
            const badge = event.statusBadge?.trim();
            const upNext = /up\s*next|upcoming/i.test(badge ?? "");
            const footer =
              event.footerLabel?.trim() ||
              (upNext ? "Upcoming Coverage" : "Event Coverage");
            const date = formatDate(event.eventDate);

            return (
              <article
                key={event._id}
                className={`flex flex-col overflow-hidden rounded-2xl border ${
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
                  {badge && (
                    <span
                      className={`absolute left-4 top-4 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[#0C225E] ${
                        upNext ? "bg-brand-cyan" : "bg-white"
                      }`}
                    >
                      <span
                        aria-hidden
                        className="h-2 w-2 rounded-full bg-[#0C225E]"
                      />
                      {badge}
                    </span>
                  )}
                  {event.categoryTag && (
                    <span className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[0.25em] text-white">
                      {event.categoryTag}
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-6 lg:p-7">
                  {date && (
                    <p className="flex items-center gap-3 text-[15px] text-[#C3CDE0]">
                      <CalendarIcon />
                      <time dateTime={event.eventDate ?? undefined}>
                        {date}
                      </time>
                    </p>
                  )}
                  <h3
                    className={`${manrope.className} ${date ? "mt-4" : ""} text-2xl font-bold leading-tight tracking-tight text-white`}
                  >
                    {event.title}
                  </h3>
                  {event.excerpt && (
                    <p className="mt-4 text-[15px] leading-relaxed text-[#B3BDD0]">
                      {event.excerpt}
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

        {footnote?.trim() && (
          <p className="mt-6 text-sm text-[#B8C2D4]">{footnote}</p>
        )}
      </div>
    </section>
  );
}
