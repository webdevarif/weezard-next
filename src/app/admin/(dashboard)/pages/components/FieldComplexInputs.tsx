"use client";

/**
 * @fileoverview Complex structured field inputs (`stringList`, `imageRef`, `ctaLink`) used by `FieldRenderer`.
 */

import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import type {
  CtaLinkFieldDescriptor,
  ImageRefFieldDescriptor,
  StringListFieldDescriptor,
} from "@/lib/cms/page-builder-registry";
import { isPreviewableImageUrl, type MediaPickerCallback } from "./types";

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export function StringListField({
  field,
  value,
  path,
  error,
  errors,
  onChange,
}: {
  field: StringListFieldDescriptor;
  value: unknown;
  path?: string;
  error?: string;
  errors?: Record<string, string>;
  onChange: (nextValue: unknown) => void;
}) {
  const list = Array.isArray(value) ? value.map((item) => String(item ?? "")) : [];
  const minItems = field.minItems ?? 0;

  function updateItem(idx: number, nextStr: string) {
    const next = [...list];
    next[idx] = nextStr;
    onChange(next);
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  }

  return (
    <div className="space-y-2 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-navy">
          {field.label}
          {field.required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        <button
          type="button"
          onClick={() => onChange([...list, ""])}
          className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        >
          <Plus className="h-3 w-3 text-blue" aria-hidden="true" />
          Add {field.itemLabel ?? "Item"}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {list.length === 0 ? (
        <p className="text-xs text-secondary">No entries yet.</p>
      ) : (
        <div className="space-y-2">
          {list.map((entry, idx) => {
            const itemError = path ? errors?.[`${path}.${idx}`] : undefined;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={entry}
                    onChange={(e) => updateItem(idx, e.target.value)}
                    placeholder={`${field.itemLabel ?? "Item"} ${idx + 1}`}
                    aria-label={`${field.label} ${idx + 1}`}
                    className={INPUT_CLASS}
                  />
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label={`Move ${field.itemLabel ?? "item"} ${idx + 1} up`}
                    className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === list.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label={`Move ${field.itemLabel ?? "item"} ${idx + 1} down`}
                    className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={list.length <= minItems}
                    onClick={() => onChange(list.filter((_, i) => i !== idx))}
                    aria-label={`Remove ${field.itemLabel ?? "item"} ${idx + 1}`}
                    className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {itemError && <p className="text-xs text-red-600">{itemError}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ImageRefField({
  field,
  inputId,
  value,
  path,
  errors,
  onChange,
  onOpenMediaPicker,
}: {
  field: ImageRefFieldDescriptor;
  inputId: string;
  value: unknown;
  path: string;
  errors: Record<string, string>;
  onChange: (nextValue: unknown) => void;
  onOpenMediaPicker: (onPicked: MediaPickerCallback) => void;
}) {
  const obj =
    value && typeof value === "object"
      ? (value as { src?: unknown; alt?: unknown })
      : {};
  const src = typeof obj.src === "string" ? obj.src : "";
  const alt = typeof obj.alt === "string" ? obj.alt : "";
  const srcError = errors[`${path}.src`] || errors[path];

  function updateImage(nextSrc: string, nextAlt: string) {
    if (!field.required && !nextSrc.trim() && !nextAlt.trim()) {
      onChange(undefined);
      return;
    }
    onChange({ src: nextSrc, alt: nextAlt });
  }

  return (
    <div className="space-y-2 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-navy">
          {field.label}
          {field.required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        {!field.required && (src || alt) && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-xs font-semibold text-red-600 hover:underline"
          >
            Clear image
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-[88px_1fr]">
        <div className="flex h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-lg border border-solid border-slate-200 bg-white">
          {isPreviewableImageUrl(src) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt} className="h-full w-full object-contain" />
          ) : (
            <ImageIcon className="h-5 w-5 text-slate-300" aria-hidden="true" />
          )}
        </div>
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              id={inputId}
              type="text"
              value={src}
              onChange={(e) => updateImage(e.target.value, alt)}
              placeholder="/seed-assets/... or https://..."
              aria-label={`${field.label} URL`}
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={() =>
                onOpenMediaPicker((asset) =>
                  onChange({
                    src: asset.secureUrl,
                    alt: alt.trim() ? alt : asset.altText || asset.filename || "",
                  })
                )
              }
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <ImageIcon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
              Media
            </button>
          </div>
          <input
            type="text"
            value={alt}
            onChange={(e) => updateImage(src, e.target.value)}
            placeholder="Image alt text"
            aria-label={`${field.label} alt text`}
            className={INPUT_CLASS}
          />
        </div>
      </div>
      {srcError && <p className="text-xs text-red-600">{srcError}</p>}
    </div>
  );
}

export function CtaLinkField({
  field,
  value,
  path,
  errors,
  onChange,
}: {
  field: CtaLinkFieldDescriptor;
  value: unknown;
  path: string;
  errors: Record<string, string>;
  onChange: (nextValue: unknown) => void;
}) {
  const obj =
    value && typeof value === "object"
      ? (value as { label?: unknown; href?: unknown })
      : {};
  const ctaLabel = typeof obj.label === "string" ? obj.label : "";
  const ctaHref = typeof obj.href === "string" ? obj.href : "";

  function updateCta(nextLabel: string, nextHref: string) {
    if (!field.required && !nextLabel.trim() && !nextHref.trim()) {
      onChange(undefined);
      return;
    }
    onChange({ label: nextLabel, href: nextHref });
  }

  return (
    <div className="space-y-2 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-navy">
          {field.label}
          {field.required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        {!field.required && (ctaLabel || ctaHref) && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-xs font-semibold text-red-600 hover:underline"
          >
            Clear CTA
          </button>
        )}
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <input
            type="text"
            value={ctaLabel}
            onChange={(e) => updateCta(e.target.value, ctaHref)}
            placeholder="Button label (e.g. Get Started)"
            aria-label={`${field.label} label`}
            className={INPUT_CLASS}
          />
          {errors[`${path}.label`] && (
            <p className="mt-1 text-xs text-red-600">{errors[`${path}.label`]}</p>
          )}
        </div>
        <div>
          <input
            type="text"
            value={ctaHref}
            onChange={(e) => updateCta(ctaLabel, e.target.value)}
            placeholder="/contact-us or https://..."
            aria-label={`${field.label} URL`}
            className={INPUT_CLASS}
          />
          {errors[`${path}.href`] && (
            <p className="mt-1 text-xs text-red-600">{errors[`${path}.href`]}</p>
          )}
        </div>
      </div>
      {errors[path] && <p className="text-xs text-red-600">{errors[path]}</p>}
    </div>
  );
}
