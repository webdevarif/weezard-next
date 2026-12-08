/**
 * @fileoverview Type definitions for the code-first Page Builder structured field descriptor registry.
 */

import type { PageTemplateKey } from "@/lib/validation/templates";

export type FieldKind =
  | "text"
  | "textarea"
  | "url"
  | "number"
  | "boolean"
  | "booleanOrText"
  | "imageRef"
  | "ctaLink"
  | "stringList"
  | "object"
  | "objectArray";

interface BaseFieldDescriptor {
  key: string;
  label: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
}

export interface ScalarFieldDescriptor extends BaseFieldDescriptor {
  kind: "text" | "textarea" | "number" | "boolean" | "booleanOrText";
  defaultValue?: string | number | boolean;
}

export interface UrlFieldDescriptor extends BaseFieldDescriptor {
  kind: "url";
  mediaPicker?: boolean;
  defaultValue?: string;
}

export interface ImageRefFieldDescriptor extends BaseFieldDescriptor {
  kind: "imageRef";
}

export interface CtaLinkFieldDescriptor extends BaseFieldDescriptor {
  kind: "ctaLink";
}

export interface StringListFieldDescriptor extends BaseFieldDescriptor {
  kind: "stringList";
  itemLabel?: string;
  minItems?: number;
}

export interface ObjectFieldDescriptor extends BaseFieldDescriptor {
  kind: "object";
  fields: FieldDescriptor[];
}

export interface ObjectArrayFieldDescriptor extends BaseFieldDescriptor {
  kind: "objectArray";
  itemLabel?: string;
  minItems?: number;
  /**
   * When `"imageRef"`, each array element is a `{ src, alt }` object edited with `MediaPicker`.
   * Otherwise `itemFields` describes each object's properties.
   */
  itemKind?: "imageRef";
  itemFields?: FieldDescriptor[];
}

export type FieldDescriptor =
  | ScalarFieldDescriptor
  | UrlFieldDescriptor
  | ImageRefFieldDescriptor
  | CtaLinkFieldDescriptor
  | StringListFieldDescriptor
  | ObjectFieldDescriptor
  | ObjectArrayFieldDescriptor;

export interface SectionDescriptor {
  key: string;
  label: string;
  description?: string;
  kind: "object" | "objectArray";
  fields?: FieldDescriptor[];
  itemFields?: FieldDescriptor[];
  itemLabel?: string;
  minItems?: number;
}

export interface PageTemplateRegistryEntry {
  key: PageTemplateKey;
  sections: Record<string, SectionDescriptor>;
  defaultOrder: string[];
}
