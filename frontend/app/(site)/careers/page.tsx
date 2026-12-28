import type { Metadata } from "next";
import Header from "@/components/Header";
import FadeInWhenVisible from "@/components/FadeInWhenVisible";
import CareersHero from "@/components/careers/CareersHero";
import OpenPositionsSection from "@/components/careers/OpenPositionsSection";
import ApplicationSection from "@/components/careers/ApplicationSection";
import {
  CAREERS_DEFAULTS as D,
  GENERAL_ROLE,
  GENERAL_ROLE_LABEL,
  type RoleOption,
} from "@/lib/careers";
import { getCareersPage, getJobOpenings } from "@/sanity/lib/getCareers";
import { getPageSeo } from "@/sanity/lib/getPageSeo";
import { buildMetadata } from "@/sanity/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageSeo("careersPage");
  return buildMetadata({
    seo: page?.seo,
    path: "/careers",
    fallback: {
      title: "Careers | Copyright Integrity International",
      description:
        "Join a specialist team combining intelligence, technology and legal expertise to protect valuable rights worldwide.",
    },
  });
}

export default async function CareersPage() {
  // The "Careers Page" document may not be published yet: every field falls back to
  // the built-in copy instead of showing an error page.
  const [page, jobs] = await Promise.all([getCareersPage(), getJobOpenings()]);
  const data = page ?? {};

  // The Role dropdown lists exactly the open positions shown above it.
  // With no open position, visitors can still send a general application.
  const roles: RoleOption[] =
    jobs.length > 0
      ? jobs.map((j) => ({ value: j._id, label: j.title }))
      : [{ value: GENERAL_ROLE, label: GENERAL_ROLE_LABEL }];

  // Once the document is published, emptying both note fields hides the card.
  const note = page
    ? { title: page.noteTitle, text: page.noteText }
    : { title: D.noteTitle, text: D.noteText };

  return (
    <>
      <Header />
      <main>
        <CareersHero
          video={data}
          eyebrow={data.heroEyebrow || D.heroEyebrow}
          headingWhite={data.heroHeadingWhite || D.heroHeadingWhite}
          headingBlue={data.heroHeadingBlue || D.heroHeadingBlue}
          description={data.heroDescription || D.heroDescription}
          image={data.heroBackground}
          imageAlt={data.heroBackgroundAlt}
          hotspot={data.heroHotspot}
        />

        <FadeInWhenVisible>
          <OpenPositionsSection
            eyebrow={data.positionsEyebrow || D.positionsEyebrow}
            heading={data.positionsHeading || D.positionsHeading}
            intro={data.positionsIntro || D.positionsIntro}
            buttonLabel={data.cardButtonLabel || D.cardButtonLabel}
            emptyMessage={data.noPositionsMessage || D.noPositionsMessage}
            jobs={jobs}
          />
        </FadeInWhenVisible>

        <FadeInWhenVisible>
          <ApplicationSection
            eyebrow={data.applyEyebrow || D.applyEyebrow}
            heading={data.applyHeading || D.applyHeading}
            description={data.applyDescription || D.applyDescription}
            note={note}
            roles={roles}
          />
        </FadeInWhenVisible>
      </main>
    </>
  );
}
