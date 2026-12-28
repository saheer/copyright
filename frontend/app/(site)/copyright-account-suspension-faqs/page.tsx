import type { Metadata } from "next";
import Header from "@/components/Header";
import FaqHero from "@/components/FaqHero";
import FaqPageAccordion from "@/components/FaqPageAccordion";
import { getFaqPage } from "@/sanity/lib/getFaqPage";
import { buildMetadata } from "@/sanity/lib/seo";
import { getPageSeo } from "@/sanity/lib/getPageSeo";
import { DEFAULT_FAQ_HERO_TITLE, DEFAULT_FAQS } from "@/sanity/faqDefaults";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageSeo("faqPage");
  return buildMetadata({
    seo: page?.seo,
    path: "/copyright-account-suspension-faqs",
    fallback: {
      title:
        "Copyright & Account Suspension FAQs | Copyright Integrity International",
      description:
        "Answers to common questions about copyright takedowns, removed content and social media account suspensions.",
    },
  });
}

export default async function CopyrightAccountSuspensionFaqsPage() {
  const data = await getFaqPage();

  // Until the "FAQs" document is published in Studio, show the starter content
  const title = data?.heroTitle?.trim() || DEFAULT_FAQ_HERO_TITLE;
  const faqs =
    data?.faqs && data.faqs.length > 0
      ? data.faqs
      : DEFAULT_FAQS.map((f, i) => ({ _key: `default-${i}`, ...f }));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <Header />
      <main>
        <FaqHero
          video={data}
          title={title}
          subtitle={data?.heroSubtitle}
          image={data?.heroImage}
          imageAlt={data?.heroImageAlt}
          hotspot={data?.heroHotspot}
        />
        <FaqPageAccordion items={faqs} />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
