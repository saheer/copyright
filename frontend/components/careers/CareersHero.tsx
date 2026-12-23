import Image from "next/image";
import { manrope } from "@/app/fonts";
import type { Hotspot } from "@/lib/careers";

type Props = {
  eyebrow: string;
  headingWhite: string;
  headingBlue: string;
  description: string;
  image?: string | null;
  imageAlt?: string | null;
  hotspot?: Hotspot;
};

export default function CareersHero({
  eyebrow,
  headingWhite,
  headingBlue,
  description,
  image,
  imageAlt,
  hotspot,
}: Props) {
  const objectPosition = hotspot
    ? `${hotspot.x * 100}% ${hotspot.y * 100}%`
    : undefined;

  return (
    <section className="relative isolate overflow-hidden bg-[#031236]">
      {image ? (
        <>
          <Image
            src={image}
            alt={imageAlt || ""}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            style={{ objectPosition }}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031236]/95 via-[#051A47]/90 to-[#0A2A66]/80" />
        </>
      ) : (
        <>
          {/* Default look (no image uploaded): deep navy gradient, faint grid and rings */}
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(135deg,#020B24_0%,#051A47_50%,#0A2A66_100%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(70%_90%_at_85%_40%,black,transparent)]"
          />
          <svg
            aria-hidden
            viewBox="0 0 440 440"
            fill="none"
            stroke="currentColor"
            className="pointer-events-none absolute -right-16 top-1/2 hidden h-[440px] w-[440px] -translate-y-1/2 text-white/[0.07] md:block lg:right-[4%]"
          >
            <circle cx="220" cy="220" r="219" />
            <circle cx="180" cy="236" r="150" />
          </svg>
        </>
      )}

      <div className="relative z-10 mx-auto max-w-[1338px] px-6 pb-16 pt-36 lg:px-12 lg:pb-20 lg:pt-[8.9rem]">
        <p className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.28em] text-[#38A9EA] motion-reduce:animate-none">
          {eyebrow}
        </p>

        <h1
          style={{ animationDelay: "100ms" }}
          className={`${manrope.className} mt-8 animate-fade-up text-5xl font-bold leading-[1.05] tracking-[-0.015em] text-white motion-reduce:animate-none sm:text-6xl lg:text-[4.5rem]`}
        >
          <span className="block">{headingWhite}</span>
          <span className="block text-[#38A9EA]">{headingBlue}</span>
        </h1>

        <p
          style={{ animationDelay: "200ms" }}
          className="mt-8 max-w-[640px] animate-fade-up text-[17px] leading-[1.7] text-white/75 motion-reduce:animate-none"
        >
          {description}
        </p>
      </div>
    </section>
  );
}
