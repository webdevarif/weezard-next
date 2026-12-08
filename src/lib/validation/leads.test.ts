import { describe, expect, it } from "vitest";
import {
  DEFAULT_LEADS_PAGE_SIZE,
  MAX_LEADS_PAGE_SIZE,
  formatLeadZodError,
  leadQuerySchema,
  leadUpdateSchema,
  publicLeadSubmissionSchema,
  toLeadDto,
} from "./leads";

describe("leads validation schemas", () => {
  describe("publicLeadSubmissionSchema", () => {
    it("trims strings before maxLength bounds, lowercases email, and normalizes empty optional strings to null", () => {
      const maxName = "A".repeat(120);
      const maxEmail = `${"a".repeat(148)}@example.com`; // 148 + 12 = 160
      const maxPhone = "1".repeat(40);
      const maxCompany = "C".repeat(120);
      const maxService = "S".repeat(120);
      const maxBudget = "B".repeat(80);
      const maxTime = "T".repeat(80);
      const maxMessage = "M".repeat(4000);

      const parsed = publicLeadSubmissionSchema.parse({
        source: "CONTACT_FORM",
        name: `  ${maxName}  `,
        email: `  ${maxEmail.toUpperCase()}  `,
        phone: `  ${maxPhone}  `,
        company: `  ${maxCompany}  `,
        serviceInterest: `  ${maxService}  `,
        budgetRange: `  ${maxBudget}  `,
        preferredContactTime: `  ${maxTime}  `,
        message: `  ${maxMessage}  `,
        honeypot: "",
      });

      expect(parsed).toEqual({
        source: "CONTACT_FORM",
        name: maxName,
        email: maxEmail,
        phone: maxPhone,
        company: maxCompany,
        serviceInterest: maxService,
        budgetRange: maxBudget,
        preferredContactTime: maxTime,
        message: maxMessage,
        honeypot: "",
      });

      const normalizedNulls = publicLeadSubmissionSchema.parse({
        source: "CONSULTATION_MODAL",
        name: "  Jane Doe  ",
        email: "  JANE@Example.COM ",
        phone: "   ",
        company: "",
        serviceInterest: null,
        budgetRange: "",
        preferredContactTime: "   ",
        message: "  Need a redesign.  ",
      });

      expect(normalizedNulls).toEqual({
        source: "CONSULTATION_MODAL",
        name: "Jane Doe",
        email: "jane@example.com",
        phone: null,
        company: null,
        serviceInterest: null,
        budgetRange: null,
        preferredContactTime: null,
        message: "Need a redesign.",
      });
    });

    it("rejects privileged/unknown fields via .strict() and enforces length/content bounds", () => {
      const base = {
        source: "BLOG_SIDEBAR" as const,
        name: "Alex",
        email: "alex@example.com",
        message: "Tell me about SEO.",
      };

      for (const forbidden of [
        { status: "QUALIFIED" },
        { notes: "VIP" },
        { notifiedAt: new Date().toISOString() },
        { id: "lead-1" },
        { createdAt: new Date().toISOString() },
        { updatedAt: new Date().toISOString() },
        { extraField: "nope" },
      ]) {
        expect(
          publicLeadSubmissionSchema.safeParse({ ...base, ...forbidden })
            .success
        ).toBe(false);
      }

      expect(
        publicLeadSubmissionSchema.safeParse({ ...base, name: "   " }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          name: "A".repeat(121),
        }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({ ...base, email: "bad-email" })
          .success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          email: `${"a".repeat(149)}@example.com`,
        }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          phone: "1".repeat(41),
        }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          company: "C".repeat(121),
        }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          serviceInterest: "S".repeat(121),
        }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          budgetRange: "B".repeat(81),
        }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          preferredContactTime: "T".repeat(81),
        }).success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({ ...base, message: "  \n " })
          .success
      ).toBe(false);
      expect(
        publicLeadSubmissionSchema.safeParse({
          ...base,
          message: "M".repeat(4001),
        }).success
      ).toBe(false);
    });
  });

  describe("leadQuerySchema", () => {
    it("applies defaults and trims q filter", () => {
      expect(leadQuerySchema.parse({})).toEqual({
        q: undefined,
        page: 1,
        pageSize: DEFAULT_LEADS_PAGE_SIZE,
      });

      expect(
        leadQuerySchema.parse({
          q: "  acme  ",
          status: "NEW",
          source: "CONTACT_FORM",
          page: "2",
          pageSize: "50",
        })
      ).toEqual({
        q: "acme",
        status: "NEW",
        source: "CONTACT_FORM",
        page: 2,
        pageSize: 50,
      });

      expect(leadQuerySchema.parse({ q: "   " }).q).toBeUndefined();
    });

    it("rejects out-of-range page/pageSize, oversized q, and unknown status/source", () => {
      expect(
        leadQuerySchema.safeParse({ pageSize: MAX_LEADS_PAGE_SIZE + 1 }).success
      ).toBe(false);
      expect(leadQuerySchema.safeParse({ page: 0 }).success).toBe(false);
      expect(
        leadQuerySchema.safeParse({ q: "x".repeat(121) }).success
      ).toBe(false);
      expect(leadQuerySchema.safeParse({ status: "WON" }).success).toBe(false);
      expect(leadQuerySchema.safeParse({ source: "EMAIL" }).success).toBe(
        false
      );
    });
  });

  describe("leadUpdateSchema", () => {
    it("accepts status or notes, normalizes empty notes to null, and requires at least one field", () => {
      expect(leadUpdateSchema.parse({ status: "CONTACTED" })).toEqual({
        status: "CONTACTED",
      });
      expect(leadUpdateSchema.parse({ notes: "   " })).toEqual({ notes: null });
      expect(
        leadUpdateSchema.parse({
          status: "QUALIFIED",
          notes: "  Called back at 3pm  ",
        })
      ).toEqual({
        status: "QUALIFIED",
        notes: "Called back at 3pm",
      });

      expect(leadUpdateSchema.safeParse({}).success).toBe(false);
      expect(
        leadUpdateSchema.safeParse({ notes: "n".repeat(4001) }).success
      ).toBe(false);
      expect(
        leadUpdateSchema.safeParse({ status: "NEW", name: "Hacker" }).success
      ).toBe(false);
    });
  });

  describe("toLeadDto & formatLeadZodError", () => {
    it("serializes Dates cleanly and formats Zod errors", () => {
      const dto = toLeadDto({
        id: "lead-1",
        source: "CONTACT_FORM",
        name: "Sam",
        email: "sam@example.com",
        phone: null,
        company: "Acme",
        serviceInterest: "Web Design",
        budgetRange: null,
        preferredContactTime: "Morning",
        message: "Hello",
        status: "NEW",
        notes: null,
        notifiedAt: new Date("2026-12-08T10:00:00.000Z"),
        createdAt: new Date("2026-12-08T09:00:00.000Z"),
        updatedAt: new Date("2026-12-08T10:00:00.000Z"),
      });

      expect(dto.notifiedAt).toBe("2026-12-08T10:00:00.000Z");
      expect(dto.createdAt).toBe("2026-12-08T09:00:00.000Z");
      expect(dto.updatedAt).toBe("2026-12-08T10:00:00.000Z");

      const bad = publicLeadSubmissionSchema.safeParse({
        source: "CONTACT_FORM",
        name: "",
        email: "bad",
        message: "",
      });
      expect(bad.success).toBe(false);
      if (!bad.success) {
        const msg = formatLeadZodError(bad.error);
        expect(msg).toContain("name:");
        expect(msg).toContain("email:");
        expect(msg).toContain("message:");
      }
    });
  });
});
