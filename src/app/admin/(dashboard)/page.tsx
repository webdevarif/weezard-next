/**
 * @fileoverview Admin overview page (`/admin`) displaying live PostgreSQL counts
 * queried via `Promise.allSettled` with `"—"` fallback on individual query errors.
 */

import type { Metadata } from "next";
import {
  FileText,
  Briefcase,
  PenSquare,
  FolderKanban,
  MessageSquareQuote,
  Inbox,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdminSession } from "@/lib/auth/session";
import OverviewMetricCard from "./components/OverviewMetricCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

function unwrapCount(
  label: string,
  result: PromiseSettledResult<number>
): number | string {
  if (result.status === "fulfilled") {
    return result.value;
  }
  console.error(`[AdminOverview] Failed to load ${label} count:`, result.reason);
  return "—";
}

export default async function AdminOverviewPage() {
  await requireAdminSession("/admin");

  const [
    pagesResult,
    servicesResult,
    blogResult,
    portfolioResult,
    pendingTestimonialsResult,
    newLeadsResult,
  ] = await Promise.allSettled([
    prisma.page.count({ where: { status: { not: "ARCHIVED" } } }),
    prisma.service.count({ where: { status: { not: "ARCHIVED" } } }),
    prisma.blogPost.count({ where: { status: { not: "ARCHIVED" } } }),
    prisma.portfolioItem.count({ where: { status: { not: "ARCHIVED" } } }),
    prisma.testimonial.count({ where: { status: "PENDING" } }),
    prisma.lead.count({ where: { status: "NEW" } }),
  ]);

  const metrics = [
    {
      title: "Pages",
      value: unwrapCount("Pages", pagesResult),
      description: "Active & draft pages",
      href: "/admin/pages",
      icon: <FileText className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "Services",
      value: unwrapCount("Services", servicesResult),
      description: "Active & draft services",
      href: "/admin/services",
      icon: <Briefcase className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "Blog Posts",
      value: unwrapCount("Blog Posts", blogResult),
      description: "Published & draft articles",
      href: "/admin/blog",
      icon: <PenSquare className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "Portfolio Items",
      value: unwrapCount("Portfolio Items", portfolioResult),
      description: "Active case studies",
      href: "/admin/portfolio",
      icon: <FolderKanban className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "Pending Testimonials",
      value: unwrapCount("Pending Testimonials", pendingTestimonialsResult),
      description: "Awaiting moderation",
      href: "/admin/testimonials",
      icon: <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "New Leads",
      value: unwrapCount("New Leads", newLeadsResult),
      description: "Unread contact submissions",
      href: "/admin/leads",
      icon: <Inbox className="h-5 w-5" aria-hidden="true" />,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="text-sm text-secondary">
          Live snapshot of Weezard content, moderation queues, and incoming leads.
        </p>
      </div>

      <section
        aria-label="Site overview metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {metrics.map((metric) => (
          <OverviewMetricCard
            key={metric.title}
            title={metric.title}
            value={metric.value}
            description={metric.description}
            href={metric.href}
            icon={metric.icon}
          />
        ))}
      </section>
    </div>
  );
}
