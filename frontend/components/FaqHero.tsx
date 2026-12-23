import Image from "next/image";
import { manrope } from "@/app/fonts";

type Props = {
  title: string;
  subtitle?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  hotspot?: { x: number; y: number } | null;
};

/** Dark hero banner for the FAQs page. The image is optional; the dark tint is always there. */
export default function FaqHero({
  title,
  subtitle,
  image,
  imageAlt,
  hotspot,
}: Props) {
  const objectPosition = hotspot
    ? `${hotspot.x * 100}% ${hotspot.y * 100}%`
    : undefined;

  return (
    <section className="relative isolate overflow-hidden bg-[#070D1F]">
      {image && (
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
      )}
      {/* dark overlay keeps the white title readable on any image */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#050A1A]/95 via-[#070D1F]/85 to-[#0B1430]/70" />

      <div className="relative z-10 mx-auto w-full max-w-[960px] px-6 pb-14 pt-36 sm:pt-40 lg:pb-16 lg:pt-44">
        <h1
          className={`${manrope.className} animate-fade-up text-4xl font-bold leading-[1.1] tracking-[-0.01em] text-white motion-reduce:animate-none sm:text-5xl lg:text-[3.25rem]`}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{ animationDelay: "150ms" }}
            className="mt-6 max-w-[640px] animate-fade-up text-base leading-[1.75] text-white/80 motion-reduce:animate-none"
          >
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
