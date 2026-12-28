"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { manrope } from "@/app/fonts";

type Stat = {
  _key: string;
  eyebrow?: string | null;
  value?: string | null;
  label?: string | null;
};

type Props = {
  items?: Stat[] | null;
  note?: string | null;
};

/* ---------- Counter settings (edit these) ---------- */
const DURATION_MS = 2000; // every counter finishes together
// Custom starting values, keyed by the exact text typed in Sanity.
// Numbers are in the same unit as shown (50M+ -> 28 means "28M").
const START_OVERRIDES: Record<string, number> = {
  "200,000+": 110000,
  "1000+": 550,
  "50M+": 28,
};
// Any statistic NOT listed above starts at this share of its final number.
const DEFAULT_START_RATIO = 0.55;
/* --------------------------------------------------- */

// Used when the label field is empty in Sanity. Matched on the stat's own
// wording (not its position), so reordering in Studio keeps labels correct.
function fallbackEyebrow(label: string) {
  if (/brand/i.test(label)) return "Brand Protection";
  if (/event/i.test(label)) return "Live Event Protection";
  if (/content|vod/i.test(label)) return "Content Protection";
  return "";
}

// Fast start, soft landing – matches the reference video
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

type Parsed = {
  prefix: string;
  suffix: string;
  start: number;
  end: number;
  decimals: number;
  grouped: boolean;
};

// "200,000+" -> {prefix: '', end: 200000, suffix: '+', grouped: true}
function parseStat(text: string): Parsed | null {
  const m = text.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const [, prefix, num, suffix] = m;
  const end = parseFloat(num.replace(/,/g, ""));
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  const start = START_OVERRIDES[text] ?? end * DEFAULT_START_RATIO;
  return { prefix, suffix, start, end, decimals, grouped: num.includes(",") };
}

function format(n: number, p: Parsed) {
  return (
    p.prefix +
    n.toLocaleString("en-US", {
      minimumFractionDigits: p.decimals,
      maximumFractionDigits: p.decimals,
      useGrouping: p.grouped,
    }) +
    p.suffix
  );
}

export default function StatsSection({ items, note }: Props) {
  const stats = (items ?? [])
    .filter((s) => s?.value && s?.label)
    .map((s) => ({
      ...s,
      eyebrow: s.eyebrow?.trim() || fallbackEyebrow(s.label as string),
    }));
  // Only reserve the label row when at least one stat has an eyebrow.
  const hasEyebrow = stats.some((s) => s.eyebrow);
  const sectionRef = useRef<HTMLElement>(null);
  // 1 = final numbers (server render, no-JS, reduced motion)
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    let raf = 0;
    let started = false;

    const run = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - t0) / DURATION_MS, 1);
        setProgress(easeOutCubic(t));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (started) return;
        if (entry.isIntersecting) {
          started = true;
          observer.disconnect();
          run();
        } else {
          setProgress(0); // below the fold: park at the starting values
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  if (stats.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Key statistics"
      className="bg-white py-14 lg:py-20"
    >
      <div className="mx-auto max-w-[1280] px-6 lg:px-12">
        <div className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(105deg,#0c2161_0%,#244598_58%,#28598b_100%)] px-7 pb-7 pt-9 text-white shadow-[0_24px_60px_-20px_rgba(12,34,94,0.35)] sm:px-10 lg:px-16 lg:pb-7 lg:pt-12">
          {/* decorative concentric rings (right side) */}
          <svg
            aria-hidden
            viewBox="0 0 800 400"
            preserveAspectRatio="xMaxYMid slice"
            className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-3/4 md:w-2/3"
          >
            <g fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5">
              <circle cx="575" cy="130" r="190" />
              <circle cx="575" cy="130" r="265" />
              <circle cx="575" cy="130" r="345" />
            </g>
          </svg>

          <div
            style={{ "--cols": stats.length } as CSSProperties}
            className="grid grid-cols-1 gap-12 md:gap-8 md:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))] lg:gap-14"
          >
            {stats.map((stat) => {
              const text = stat.value as string;
              const parsed = parseStat(text);
              const shown = parsed
                ? format(
                    parsed.start + (parsed.end - parsed.start) * progress,
                    parsed,
                  )
                : text;
              const { eyebrow } = stat;

              return (
                <div key={stat._key} className="group flex flex-col">
                  {hasEyebrow && (
                    <p className="flex min-h-5 items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-white sm:text-[13px]">
                      {eyebrow && (
                        <>
                          <span
                            aria-hidden
                            className="h-2 w-2 shrink-0 rounded-full bg-brand-cyan"
                          />
                          {eyebrow}
                        </>
                      )}
                    </p>
                  )}
                  <p
                    aria-label={text}
                    className={`${manrope.className} ${hasEyebrow ? "mt-8 lg:mt-11" : ""} text-5xl font-bold leading-none tracking-tight tabular-nums md:text-[2.6rem] lg:text-6xl xl:text-[4rem]`}
                  >
                    <span aria-hidden>{shown}</span>
                  </p>
                  <p className="mt-4 text-base font-semibold text-white lg:text-lg">
                    {stat.label}
                  </p>
                  <span
                    aria-hidden
                    className="mt-7 h-[3px] w-10 rounded-full bg-brand-cyan transition-[width] duration-300 ease-out group-hover:w-20 motion-reduce:transition-none lg:mt-10"
                  />
                </div>
              );
            })}
          </div>

          {note && (
            <p className="mt-9 border-t border-white/15 pt-5 text-sm text-white/85 lg:mt-12 lg:pt-6 lg:text-base">
              {note}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
