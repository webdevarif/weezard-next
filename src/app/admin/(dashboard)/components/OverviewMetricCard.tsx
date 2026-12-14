/**
 * @fileoverview Atomic overview metric card displaying a live database count and module link.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface OverviewMetricCardProps {
  title: string;
  value: number | string;
  description: string;
  href: string;
  icon: React.ReactNode;
}

export default function OverviewMetricCard({
  title,
  value,
  description,
  href,
  icon,
}: OverviewMetricCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col justify-between rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-secondary">{title}</p>
          <p className="font-dm-sans text-3xl font-bold tracking-tight text-navy">
            {value}
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-navy transition-colors group-hover:bg-blue/10 group-hover:text-blue">
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-solid border-slate-100 pt-3 text-xs text-secondary">
        <span>{description}</span>
        <ArrowRight
          className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
