import { redirect } from "@/lib/i18n/routing";

interface BlogsRedirectProps {
  params: Promise<{ locale: string }>;
}

/**
 * Redirect legacy /blogs route to /blog
 */
export default async function BlogsRedirectPage({
  params,
}: BlogsRedirectProps) {
  const { locale } = await params;
  redirect({ href: "/blog", locale });
}
