/**
 * @fileoverview Type definitions for the code-first Service Builder structured field descriptor registry.
 * Reuses and re-exports `FieldDescriptor` and `SectionDescriptor` from `page-builder-registry`.
 */

import type {
  FieldDescriptor,
  SectionDescriptor,
} from "@/lib/cms/page-builder-registry";
import type { ServiceTemplateKey } from "@/lib/validation/templates";

export type {
  CtaLinkFieldDescriptor,
  FieldDescriptor,
  FieldKind,
  ImageRefFieldDescriptor,
  ObjectArrayFieldDescriptor,
  ObjectFieldDescriptor,
  ScalarFieldDescriptor,
  SectionDescriptor,
  StringListFieldDescriptor,
  UrlFieldDescriptor,
} from "@/lib/cms/page-builder-registry";

export type BuilderFieldDescriptor = FieldDescriptor;
export type BuilderSectionDescriptor = SectionDescriptor;

export interface ServiceTemplateRegistryEntry {
  key: ServiceTemplateKey;
  sections: Record<string, BuilderSectionDescriptor>;
  defaultOrder: string[];
}
