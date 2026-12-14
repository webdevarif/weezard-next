/**
 * @fileoverview Reusable Coming Soon placeholder surface for unbuilt Slice 1 to 4 admin modules.
 */

import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";

interface ModulePlaceholderProps {
  title: string;
  sliceLabel: string;
  description: string;
}

export default function ModulePlaceholder({
  title,
  sliceLabel,
  description,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <span className="inline-flex items-center rounded-full bg-blue/10 px-2.5 py-0.5 text-xs font-semibold text-blue">
          {sliceLabel}
        </span>
        <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          {title}
        </h1>
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-navy">
          <Construction className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-dm-sans text-lg font-semibold text-navy">
          Coming soon
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-secondary">
          {description}
        </p>
        <div className="mt-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
