import { manrope } from "@/app/fonts";
import type { RoleOption } from "@/lib/careers";
import ApplicationForm from "./ApplicationForm";
import { APPLY_SECTION_ID } from "./ApplyRoleButton";

type Props = {
  eyebrow: string;
  heading: string;
  description: string;
  note?: { title?: string | null; text?: string | null } | null;
  roles: RoleOption[];
};

export default function ApplicationSection({
  eyebrow,
  heading,
  description,
  note,
  roles,
}: Props) {
  const hasNote = !!(note?.title?.trim() || note?.text?.trim());

  return (
    <section
      id={APPLY_SECTION_ID}
      aria-labelledby="apply-heading"
      className="scroll-mt-24 bg-[#F3F6FB] py-16 lg:py-[6.25rem]"
    >
      <div className="mx-auto grid max-w-[1338px] items-start gap-12 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16 lg:px-12">
        <div className="lg:pt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#38A9EA]">
            {eyebrow}
          </p>
          <h2
            id="apply-heading"
            className={`${manrope.className} mt-5 max-w-[420px] text-4xl font-bold leading-[1.1] tracking-[-0.015em] text-[#0A2A66] lg:text-[3.1rem]`}
          >
            {heading}
          </h2>
          <p className="mt-6 max-w-[400px] text-[16px] leading-[1.65] text-[#17469e]">
            {description}
          </p>

          {hasNote && (
            <aside className="mt-8 max-w-[372px] rounded-xl border border-[#E1E8F3] bg-white p-5">
              {note?.title?.trim() && (
                <h3 className="text-[13px] font-bold text-[#0B1F5C]">
                  {note.title}
                </h3>
              )}
              {note?.text?.trim() && (
                <p className="mt-2 text-[13px] leading-[1.55] text-[#4A5C85]">
                  {note.text}
                </p>
              )}
            </aside>
          )}
        </div>

        <ApplicationForm roles={roles} />
      </div>
    </section>
  );
}
