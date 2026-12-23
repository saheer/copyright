import LandscapeCard, { type LandscapeCardData } from "./LandscapeCard";

type Props = {
  heading?: string | null;
  description?: string | null;
  cards?: LandscapeCardData[] | null;
};

export default function LandscapeSection({
  heading,
  description,
  cards,
}: Props) {
  const items = (cards ?? []).filter((c) => c?.image && c?.title);
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="landscape-heading"
      className="bg-white pb-14 pt-5 lg:pb-20 lg:pt-8"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
        {/* Heading row */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          {heading && (
            <h2
              id="landscape-heading"
              className="max-w-xl text-4xl font-bold leading-[1.1] tracking-tight text-[#002060] lg:text-5xl"
            >
              {heading}
            </h2>
          )}
          {description && (
            <p className="max-w-md text-base leading-relaxed text-brand-blue lg:mt-3 lg:text-lg">
              {description}
            </p>
          )}
        </div>

        {/* Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-8">
          {items.map((card) => (
            <LandscapeCard key={card._key} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
