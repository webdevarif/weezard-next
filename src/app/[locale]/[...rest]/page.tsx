/**
 * Catch-All 404 Route for Locale Segment
 *
 * Next.js App Router only renders `src/app/[locale]/not-found.tsx` when
 * `notFound()` is called inside the `[locale]` segment. This catch-all route
 * ensures any unknown path (e.g. `/en/servicesl`) triggers our custom 404 page.
 */

import { notFound } from "next/navigation";

export default function CatchAllPage() {
  notFound();
}
