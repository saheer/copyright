"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { manrope } from "@/app/fonts";

type Faq = {
  _key: string;
  question: string;
  answer: string;
  defaultOpen?: boolean | null;
};

// Numbers are added automatically, so drop any "1." the editor typed themselves
const clean = (q: string) => q.replace(/^\s*\d+\s*[.)]\s*/, "");

export default function FaqPageAccordion({ items }: { items: Faq[] }) {
  const uid = useId();
  // Questions toggle independently; the ones marked "open when the page loads" start open
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(items.filter((i) => i.defaultOpen).map((i) => i._key)),
  );
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  if (items.length === 0) return null;

  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // Enter / Space come free from <button>; arrows, Home and End move between questions
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = items.length - 1;
    const target =
      e.key === "ArrowDown"
        ? i === last
          ? 0
          : i + 1
        : e.key === "ArrowUp"
          ? i === 0
            ? last
            : i - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (target === null) return;
    e.preventDefault();
    buttons.current[target]?.focus();
  };

  return (
    <section
      aria-label="Frequently asked questions"
      className="bg-white py-14 lg:py-24"
    >
      <div className="mx-auto max-w-[1080px] px-6">
        <div className="border-t border-[#E3E9F3]">
          {items.map((f, i) => {
            const isOpen = open.has(f._key);
            const buttonId = `${uid}-q-${i}`;
            const panelId = `${uid}-a-${i}`;
            const paragraphs = f.answer.split(/\n{2,}/).filter(Boolean);

            return (
              <div key={f._key} className="border-b border-[#E3E9F3]">
                <h2>
                  <button
                    ref={(el) => {
                      buttons.current[i] = el;
                    }}
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(f._key)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className="flex w-full items-center justify-between gap-6 py-7 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-blue"
                  >
                    <span
                      className={`${manrope.className} text-[17px] font-bold leading-snug text-[#0C2268] lg:text-lg`}
                    >
                      {i + 1}. {clean(f.question)}
                    </span>
                    {/* + turns into × when open */}
                    <span
                      aria-hidden
                      className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[#0C2268] transition-colors duration-300 ${
                        isOpen
                          ? "border-brand-blue bg-brand-blue/10"
                          : "border-[#D5DFEE]"
                      }`}
                    >
                      <span
                        className={`absolute inset-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                          isOpen ? "rotate-45" : "rotate-0"
                        }`}
                      >
                        <span className="absolute left-1/2 top-1/2 h-px w-3.5 -translate-x-1/2 -translate-y-1/2 bg-current" />
                        <span className="absolute left-1/2 top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-current" />
                      </span>
                    </span>
                  </button>
                </h2>

                {/* grid-rows 0fr -> 1fr animates the height without measuring it */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="max-w-[700px] space-y-4 pb-8 pr-12 text-[15px] leading-[1.8] text-[#2A4879] lg:text-base lg:leading-[1.8]">
                      {paragraphs.map((p, n) => (
                        <p key={n} className="whitespace-pre-line">
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
