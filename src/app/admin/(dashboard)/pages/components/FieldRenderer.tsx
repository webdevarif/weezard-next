"use client";

/**
 * @fileoverview Recursive field renderer for all structured Page Builder field kinds.
 */

import { Image as ImageIcon } from "lucide-react";
import type { FieldDescriptor } from "@/lib/cms/page-builder-registry";
import ArrayFieldEditor from "./ArrayFieldEditor";
import {
  CtaLinkField,
  ImageRefField,
  StringListField,
} from "./FieldComplexInputs";
import type { MediaPickerCallback } from "./types";

export interface FieldRendererProps {
  field: FieldDescriptor;
  value: unknown;
  path: string;
  errors: Record<string, string>;
  onChange: (nextValue: unknown) => void;
  onOpenMediaPicker: (onPicked: MediaPickerCallback) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export default function FieldRenderer({
  field,
  value,
  path,
  errors,
  onChange,
  onOpenMediaPicker,
}: FieldRendererProps) {
  const error = errors[path];
  const inputId = `field-${path.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  if (field.kind === "objectArray") {
    return (
      <ArrayFieldEditor
        label={field.label}
        path={path}
        items={Array.isArray(value) ? value : []}
        itemLabel={field.itemLabel}
        minItems={field.minItems}
        itemKind={field.itemKind}
        itemFields={field.itemFields}
        errors={errors}
        onChange={onChange}
        onOpenMediaPicker={onOpenMediaPicker}
        renderField={(args) => (
          <FieldRenderer
            field={args.field}
            value={args.value}
            path={args.path}
            errors={errors}
            onChange={args.onChange}
            onOpenMediaPicker={onOpenMediaPicker}
          />
        )}
      />
    );
  }

  if (field.kind === "object") {
    const record =
      value && typeof value === "object" && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : {};
    return (
      <fieldset className="space-y-3 rounded-xl border border-solid border-slate-200 bg-slate-50/60 p-4">
        <legend className="px-1 text-xs font-bold text-navy">{field.label}</legend>
        {field.fields.map((child) => (
          <FieldRenderer
            key={child.key}
            field={child}
            value={record[child.key]}
            path={`${path}.${child.key}`}
            errors={errors}
            onChange={(nextChildVal) => {
              const updated = { ...record };
              if (nextChildVal === undefined) delete updated[child.key];
              else updated[child.key] = nextChildVal;
              onChange(updated);
            }}
            onOpenMediaPicker={onOpenMediaPicker}
          />
        ))}
      </fieldset>
    );
  }

  if (field.kind === "stringList") {
    return (
      <StringListField
        field={field}
        value={value}
        path={path}
        error={error}
        errors={errors}
        onChange={onChange}
      />
    );
  }

  if (field.kind === "imageRef") {
    return (
      <ImageRefField
        field={field}
        inputId={inputId}
        value={value}
        path={path}
        errors={errors}
        onChange={onChange}
        onOpenMediaPicker={onOpenMediaPicker}
      />
    );
  }

  if (field.kind === "ctaLink") {
    return (
      <CtaLinkField
        field={field}
        value={value}
        path={path}
        errors={errors}
        onChange={onChange}
      />
    );
  }

  if (field.kind === "boolean") {
    return (
      <label className="flex items-center gap-2.5 rounded-lg border border-solid border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy">
        <input
          id={inputId}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-blue focus:ring-blue"
        />
        <span>{field.label}</span>
      </label>
    );
  }

  if (field.kind === "booleanOrText") {
    const mode =
      value === true ? "yes" : value === false ? "no" : typeof value === "string" ? "text" : "unset";
    return (
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-navy">
          {field.label}
          {field.required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["yes", "no", "text"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                if (option === "yes") onChange(true);
                else if (option === "no") onChange(false);
                else onChange(typeof value === "string" ? value : "");
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                mode === option
                  ? "bg-navy text-white"
                  : "border border-solid border-slate-300 bg-white text-secondary hover:text-navy"
              }`}
            >
              {option === "yes" ? "Included (Yes)" : option === "no" ? "Not Included (No)" : "Custom Label"}
            </button>
          ))}
          {!field.required && mode !== "unset" && (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="text-xs font-medium text-secondary hover:text-red-600"
            >
              Clear
            </button>
          )}
        </div>
        {mode === "text" && (
          <input
            type="text"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Custom cell label (e.g. Unlimited)"
            className={INPUT_CLASS}
          />
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  if (field.kind === "textarea") {
    return (
      <div>
        <label htmlFor={inputId} className="mb-1 block text-xs font-semibold text-navy">
          {field.label}
          {field.required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
        <textarea
          id={inputId}
          rows={3}
          value={typeof value === "string" ? value : value == null ? "" : String(value)}
          onChange={(e) => {
            const next = e.target.value;
            onChange(!field.required && next === "" ? undefined : next);
          }}
          placeholder={field.placeholder}
          className={INPUT_CLASS}
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  if (field.kind === "url") {
    const strVal = typeof value === "string" ? value : "";
    return (
      <div>
        <label htmlFor={inputId} className="mb-1 block text-xs font-semibold text-navy">
          {field.label}
          {field.required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
        <div className="flex gap-2">
          <input
            id={inputId}
            type="text"
            value={strVal}
            onChange={(e) => {
              const next = e.target.value;
              onChange(!field.required && next.trim() === "" ? undefined : next);
            }}
            placeholder={field.placeholder ?? "/... or https://..."}
            className={INPUT_CLASS}
          />
          {field.mediaPicker && (
            <button
              type="button"
              onClick={() => onOpenMediaPicker((asset) => onChange(asset.secureUrl))}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <ImageIcon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
              Media
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-xs font-semibold text-navy">
        {field.label}
        {field.required && <span className="ml-0.5 text-red-600">*</span>}
      </label>
      <input
        id={inputId}
        type={field.kind === "number" ? "number" : "text"}
        value={
          value === undefined || value === null
            ? ""
            : typeof value === "string" || typeof value === "number"
              ? String(value)
              : ""
        }
        onChange={(e) => {
          const raw = e.target.value;
          if (field.kind === "number") {
            if (raw === "" && !field.required) onChange(undefined);
            else {
              const parsed = Number(raw);
              onChange(Number.isNaN(parsed) ? 0 : parsed);
            }
          } else {
            onChange(!field.required && raw === "" ? undefined : raw);
          }
        }}
        placeholder={field.placeholder}
        className={INPUT_CLASS}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
