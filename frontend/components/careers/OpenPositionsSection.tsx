import { manrope } from "@/app/fonts";
import type { JobOpening } from "@/lib/careers";
import ApplyRoleButton from "./ApplyRoleButton";

type Props = {
  eyebrow: string;
  heading: string;
  intro: string;
  buttonLabel: string;
  emptyMessage: string;
  jobs: JobOpening[];
};

export default function OpenPositionsSection({
  eyebrow,
  heading,
  intro,
  buttonLabel,
  emptyMessage,
  jobs,
}: Props) {
  return (
    <section
      id="open-positions"
      aria-labelledby="open-positions-heading"
      className="scroll-mt-24 bg-white py-16 lg:py-[6.25rem]"
    >
      <div className="mx-auto max-w-[1338px] px-6 lg:px-12">
        <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#38A9EA]">
              {eyebrow}
            </p>
            <h2
              id="open-positions-heading"
              className={`${manrope.className} mt-5 text-4xl font-bold leading-[1.1] tracking-[-0.015em] text-[#0A2A66] lg:text-[3.1rem]`}
            >
              {heading}
            </h2>
          </div>
          <p className="max-w-[500px] text-[17px] leading-[1.65] text-[#17469e] lg:pb-1">
            {intro}
          </p>
        </div>

        {jobs.length > 0 ? (
          <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
            {jobs.map((job, i) => {
              const tags = (job.tags ?? []).filter((t) => t?.trim());
              return (
                <li
                  key={job._id}
                  className="flex flex-col rounded-[22px] border border-[#DCE6F3] bg-[#F4F7FC] p-7 lg:p-8"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      aria-hidden
                      className="text-[11px] font-semibold tracking-[0.2em] text-[#38A9EA]"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {job.employmentType && (
                      <span className="rounded-full border border-[#D5DFEE] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0A2A66]">
                        {job.employmentType}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`${manrope.className} mt-12 text-[1.75rem] font-bold leading-[1.15] tracking-[-0.01em] text-[#0A2A66]`}
                  >
                    {job.title}
                  </h3>
                  {job.locationMode && (
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-brand-blue">
                      {job.locationMode}
                    </p>
                  )}
                  {job.summary && (
                    <p className="mt-6 text-[15px] leading-[1.7] text-[#1B2F66]">
                      {job.summary}
                    </p>
                  )}

                  {tags.length > 0 && (
                    <ul
                      aria-label="Key skills"
                      className="mt-6 flex flex-wrap gap-2"
                    >
                      {tags.map((t) => (
                        <li
                          key={t}
                          className="rounded-full border border-[#E1E8F3] bg-white px-3 py-1.5 text-xs text-[#0A2A66]"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-6">
                    <div className="border-t border-[#D9E4F0] pt-6">
                      <ApplyRoleButton
                        roleId={job._id}
                        roleTitle={job.title}
                        label={buttonLabel}
                        className="flex items-center justify-between text-[15px] font-semibold text-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-12 rounded-[22px] border border-[#DCE6F3] bg-[#F4F7FC] p-8 text-[15px] leading-[1.7] text-[#1B2F66] lg:mt-16">
            {emptyMessage}
          </p>
        )}
      </div>
    </section>
  );
}
