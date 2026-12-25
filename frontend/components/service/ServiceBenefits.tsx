import { manrope } from "@/app/fonts";
import ServiceIcon from "@/components/service/ServiceIcon";

type Item = {
  _key: string;
  title?: string | null;
  description?: string | null;
  icon?: string | null;
};

// Desktop card widths. The list is a wrapping, centered flex row (gap-5 = 1.25rem), so
// the layout follows the real number of cards and never leaves an empty slot:
//   4 or more cards -> four equal cards per row (a short last row is centered)
//   3, 2 or 1 cards -> the three-column width: 3 fill the row, 2 and 1 sit centered
// Full class names are written out so Tailwind can see them.
const DESKTOP_4 = "lg:w-[calc((100%_-_3.75rem)/4)]";
const DESKTOP_3 = "lg:w-[calc((100%_-_2.5rem)/3)]";
// Tablet: two per row (a lone last card is centered). Mobile: one per row.
const TABLET_2 = "sm:w-[calc((100%_-_1.25rem)/2)]";

export default function ServiceBenefits({
  heading,
  items,
}: {
  heading: string;
  items?: Item[] | null;
}) {
  const cards = (items ?? []).filter((i) => i?.title?.trim());
  if (cards.length === 0) return null;

  const desktopWidth = cards.length >= 4 ? DESKTOP_4 : DESKTOP_3;

  return (
    <section
      aria-labelledby="service-benefits-heading"
      className="bg-[linear-gradient(180deg,#061A4D_0%,#030F33_100%)] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1338px] px-6 lg:px-12">
        <h2
          id="service-benefits-heading"
          className={`${manrope.className} max-w-[640px] text-3xl font-bold leading-[1.15] tracking-tight text-white lg:text-[2.25rem]`}
        >
          {heading}
        </h2>

        <ul className="mt-10 flex flex-wrap justify-center gap-5">
          {cards.map((c) => (
            <li
              key={c._key}
              className={`flex w-full flex-col items-center rounded-xl border border-white/10 bg-white/[0.04] px-7 py-9 text-center transition-colors duration-300 hover:border-brand-cyan/40 hover:bg-white/[0.07] ${TABLET_2} ${desktopWidth}`}
            >
              <ServiceIcon src={c.icon} className="h-12 w-12" />
              <h3
                className={`${manrope.className} mt-5 text-xl font-bold leading-tight text-white`}
              >
                {c.title}
              </h3>
              {c.description && (
                <p className="mt-3 text-[13px] leading-[1.65] text-[#8FA0C4]">
                  {c.description}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
