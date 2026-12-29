import { manrope } from "@/app/fonts";
import ServiceIcon from "@/components/service/ServiceIcon";

type Item = {
  _key: string;
  title?: string | null;
  description?: string | null;
  icon?: string | null;
};

export default function ServiceCoverGrid({
  heading,
  intro,
  items,
}: {
  heading?: string | null;
  intro?: string | null;
  items?: Item[] | null;
}) {
  const cards = (items ?? []).filter((i) => i?.title?.trim());
  if (cards.length === 0) return null;

  return (
    <section
      aria-labelledby="service-cover-heading"
      className="bg-[#F5F7FB] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-12">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
          <h2
            id="service-cover-heading"
            className={`${manrope.className} text-3xl font-bold leading-[1.1] tracking-tight text-[#002060] lg:text-[2.5rem]`}
          >
            {heading || "What we cover"}
          </h2>
          {intro && (
            <p className="max-w-[380px] text-[14px] leading-[1.6] text-[#1E3A72] lg:justify-self-end lg:pb-1">
              {intro}
            </p>
          )}
        </div>

        <ul className="mt-10 grid grid-cols-3 gap-3 lg:grid-cols-5">
          {cards.map((c) => (
            <li
              key={c._key}
              className="group flex min-h-[210px] flex-col items-center justify-center gap-4 rounded-xl bg-[#002060] p-6 text-center text-white transition-[transform,box-shadow,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:bg-[#002b7a] hover:shadow-[0_24px_48px_-20px_rgba(0,32,96,0.45)] focus-within:-translate-y-1.5 focus-within:bg-[#002b7a] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <ServiceIcon src={c.icon} className="h-16 w-16 mb-3" />
              <div>
                <h3 className="text-[15px] font-semibold leading-snug text-white">
                  {c.title}
                </h3>
                {c.description && (
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-white">
                    {c.description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
