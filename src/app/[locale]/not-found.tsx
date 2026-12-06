/**
 * 404 Not Found Page
 *
 * Displayed when a route does not exist under the current locale.
 * Uses BaseLayout with the site Header and secondary ("LET'S TALK!") Footer.
 */

import { BaseLayout } from "@/app/layouts/BaseLayout";
import NotFoundSection from "@/app/[locale]/components/sections/not-found";

export default function NotFound() {
  return (
    <BaseLayout footerVariant="secondary">
      <NotFoundSection />
    </BaseLayout>
  );
}
