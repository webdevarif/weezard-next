/**
 * @fileoverview Zod validation schemas and safe URL/depth guards for
 * NavigationMenu, NavigationMenuItem, and SiteChromeConfig (Spec 0012).
 */

import { z } from "zod";
import { slugSchema } from "./cms";

export const NAVIGATION_ACTION_TYPES = ["LINK", "CONSULTATION_MODAL"] as const;
export type NavigationActionType = (typeof NAVIGATION_ACTION_TYPES)[number];

export const SOCIAL_PLATFORMS = [
  "facebook",
  "instagram",
  "x",
  "linkedin",
  "youtube",
  "github",
  "tiktok",
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

/**
 * Validates that a navigation link href is either a safe root-relative path
 * (`/path`, excluding `//` and `/\`), an in-page `#anchor`, or a safe
 * `http:`, `https:`, `mailto:`, or `tel:` URL.
 * Rejects `javascript:`, `data:`, `vbscript:`, and protocol-relative URLs.
 */
export function isSafeNavigationHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.startsWith("/\\");
  }
  if (trimmed.startsWith("#")) {
    return trimmed.length > 1;
  }

  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    );
  } catch {
    return false;
  }
}

export const safeNavigationHrefSchema = z
  .string()
  .trim()
  .min(1, "Link URL is required")
  .max(500, "Link URL must be 500 characters or fewer")
  .refine(
    isSafeNavigationHref,
    "Must be a root-relative path (/...), #anchor, or an http, https, mailto, or tel URL"
  );

export const navigationActionTypeSchema = z.enum(NAVIGATION_ACTION_TYPES);

/**
 * Slugifies a menu name into a valid URL-safe slug when the user omits `slug`.
 */
export function slugifyMenuName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export const navigationMenuCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Menu name is required")
    .max(120, "Menu name must be 120 characters or fewer"),
  slug: slugSchema.optional(),
  description: z
    .string()
    .trim()
    .max(300, "Description must be 300 characters or fewer")
    .nullable()
    .optional()
    .transform((val) => (val === undefined ? undefined : val || null)),
});

export const navigationMenuUpdateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Menu name is required")
      .max(120, "Menu name must be 120 characters or fewer")
      .optional(),
    slug: slugSchema.optional(),
    description: z
      .string()
      .trim()
      .max(300, "Description must be 300 characters or fewer")
      .nullable()
      .optional()
      .transform((val) => (val === undefined ? undefined : val || null)),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

const navigationMenuItemBaseSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Item label is required")
    .max(120, "Item label must be 120 characters or fewer"),
  parentId: z
    .string()
    .trim()
    .min(1)
    .nullable()
    .optional()
    .transform((val) => (val === undefined ? undefined : val || null)),
  actionType: navigationActionTypeSchema.default("LINK"),
  href: z
    .string()
    .trim()
    .max(500, "Link URL must be 500 characters or fewer")
    .nullable()
    .optional()
    .transform((val) => (val === undefined ? undefined : val || null)),
  openInNewTab: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const navigationMenuItemCreateSchema = navigationMenuItemBaseSchema.superRefine(
  (data, ctx) => {
    if (data.actionType === "LINK") {
      if (!data.href) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message: "Link URL is required when actionType is LINK",
        });
      } else if (!isSafeNavigationHref(data.href)) {
        ctx.addIssue({
          code: "custom",
          path: ["href"],
          message:
            "Must be a root-relative path (/...), #anchor, or an http, https, mailto, or tel URL",
        });
      }
    }
  }
);

export const navigationMenuItemUpdateSchema = z
  .object({
    label: z
      .string()
      .trim()
      .min(1, "Item label is required")
      .max(120, "Item label must be 120 characters or fewer")
      .optional(),
    parentId: z
      .string()
      .trim()
      .min(1)
      .nullable()
      .optional()
      .transform((val) => (val === undefined ? undefined : val || null)),
    actionType: navigationActionTypeSchema.optional(),
    href: z
      .string()
      .trim()
      .max(500, "Link URL must be 500 characters or fewer")
      .nullable()
      .optional()
      .transform((val) => (val === undefined ? undefined : val || null)),
    openInNewTab: z.boolean().optional(),
    isPublished: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.href !== undefined && data.href !== null && !isSafeNavigationHref(data.href)) {
      ctx.addIssue({
        code: "custom",
        path: ["href"],
        message:
          "Must be a root-relative path (/...), #anchor, or an http, https, mailto, or tel URL",
      });
    }
    if (data.actionType === "LINK" && data.href === null) {
      ctx.addIssue({
        code: "custom",
        path: ["href"],
        message: "Link URL is required when actionType is LINK",
      });
    }
  });

export const navigationMenuItemsReorderSchema = z.object({
  parentId: z
    .string()
    .trim()
    .min(1)
    .nullable()
    .optional()
    .transform((val) => val ?? null),
  orderedIds: z
    .array(z.string().trim().min(1))
    .min(1, "orderedIds must contain at least one item ID"),
});

export const footerSocialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  label: z
    .string()
    .trim()
    .min(1, "Social label is required")
    .max(60, "Social label must be 60 characters or fewer"),
  url: safeNavigationHrefSchema,
});

export const siteChromeUpdateSchema = z
  .object({
    headerLogoId: z.string().trim().min(1).nullable().optional(),
    headerLogoAlt: z
      .string()
      .trim()
      .min(1, "Header logo alt text is required")
      .max(120),
    headerMenuId: z.string().trim().min(1).nullable().optional(),
    headerCtaLabel: z
      .string()
      .trim()
      .min(1, "Header CTA label is required")
      .max(80),
    headerCtaAction: navigationActionTypeSchema,
    headerCtaHref: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional()
      .transform((val) => (val === undefined ? undefined : val || null)),
    footerCol1Title: z.string().trim().min(1).max(80),
    footerCol1MenuId: z.string().trim().min(1).nullable().optional(),
    footerCol2Title: z.string().trim().min(1).max(80),
    footerCol2MenuId: z.string().trim().min(1).nullable().optional(),
    footerLegalMenuId: z.string().trim().min(1).nullable().optional(),
    footerProposalTitle: z.string().trim().min(1).max(200),
    footerProposalPlaceholder: z.string().trim().min(1).max(120),
    footerProposalButtonLabel: z.string().trim().min(1).max(80),
    footerLetsTalkLabel: z.string().trim().min(1).max(80),
    footerLetsTalkHref: safeNavigationHrefSchema,
    footerContactTitle: z.string().trim().min(1).max(80),
    footerAddress: z.string().trim().min(1).max(200),
    footerAddressUrl: safeNavigationHrefSchema,
    footerEmail: z
      .string()
      .trim()
      .email("Valid footer contact email is required")
      .max(160),
    footerPhone: z.string().trim().min(1).max(60),
    footerWhatsappUrl: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional()
      .transform((val) => (val === undefined ? undefined : val || null)),
    footerSocialLinks: z.array(footerSocialLinkSchema).max(10),
    footerCopyright: z.string().trim().min(1).max(200),
  })
  .superRefine((data, ctx) => {
    if (data.headerCtaAction === "LINK") {
      if (!data.headerCtaHref) {
        ctx.addIssue({
          code: "custom",
          path: ["headerCtaHref"],
          message: "Header CTA link is required when CTA action is LINK",
        });
      } else if (!isSafeNavigationHref(data.headerCtaHref)) {
        ctx.addIssue({
          code: "custom",
          path: ["headerCtaHref"],
          message: "Header CTA link must be a safe URL or relative path",
        });
      }
    }
    if (
      data.footerWhatsappUrl &&
      !isSafeNavigationHref(data.footerWhatsappUrl)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["footerWhatsappUrl"],
        message: "WhatsApp URL must be a valid safe URL",
      });
    }
  });

export type NavigationMenuCreateInput = z.infer<
  typeof navigationMenuCreateSchema
>;
export type NavigationMenuUpdateInput = z.infer<
  typeof navigationMenuUpdateSchema
>;
export type NavigationMenuItemCreateInput = z.infer<
  typeof navigationMenuItemCreateSchema
>;
export type NavigationMenuItemUpdateInput = z.infer<
  typeof navigationMenuItemUpdateSchema
>;
export type NavigationMenuItemsReorderInput = z.infer<
  typeof navigationMenuItemsReorderSchema
>;
export type FooterSocialLink = z.infer<typeof footerSocialLinkSchema>;
export type SiteChromeUpdateInput = z.infer<typeof siteChromeUpdateSchema>;
