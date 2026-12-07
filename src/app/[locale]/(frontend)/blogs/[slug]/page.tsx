import { redirect } from "@/lib/i18n/routing";

interface BlogsSlugRedirectProps {
  params: Promise<{ locale: string; slug: string }>;
}

/**
 * Redirect legacy /blogs/[slug] route to /blog/[slug]
 */
export default async function BlogsSlugRedirectPage({
  params,
}: BlogsSlugRedirectProps) {
  const { locale, slug } = await params;
  redirect({ href: `/blog/${slug}`, locale });
}
