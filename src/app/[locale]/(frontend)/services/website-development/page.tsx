import { redirect } from "@/lib/i18n/routing";

interface WebsiteDevelopmentRedirectProps {
  params: Promise<{ locale: string }>;
}

/**
 * Redirect legacy /services/website-development route to /services/web-development
 */
export default async function WebsiteDevelopmentRedirectPage({
  params,
}: WebsiteDevelopmentRedirectProps) {
  const { locale } = await params;
  redirect({ href: "/services/web-development", locale });
}
