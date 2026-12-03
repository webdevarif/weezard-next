import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

interface ContactUsPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate metadata for the Contact Us page.
 */
export async function generateMetadata({
  params,
}: ContactUsPageProps): Promise<Metadata> {
  const { locale } = await params;

  return generatePageMetadata(
    {
      title: "Contact Us",
      description:
        "Contact Weezard to get managed IT services, web design, development, and digital marketing tailored for small businesses.",
      path: "/contact-us",
      keywords: [
        "contact weezard",
        "managed IT services",
        "small business web design",
        "digital marketing",
        "consultation",
      ],
    },
    locale
  );
}

/**
 * Contact Us Page
 *
 * Route: /[locale]/contact-us
 */
export default function ContactUsPage() {
  return (
    <BaseLayout footerVariant="secondary">
      <PageContent />
    </BaseLayout>
  );
}
