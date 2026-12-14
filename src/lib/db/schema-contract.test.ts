import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma");
const schemaContent = fs.readFileSync(schemaPath, "utf8");

function getBlock(kind: "model" | "enum", name: string): string {
  const regex = new RegExp(
    `${kind}\\s+${name}\\s*\\{([\\s\\S]*?)\\n\\}`,
    "m"
  );
  const match = schemaContent.match(regex);
  if (!match) {
    throw new Error(`Missing ${kind} ${name} in prisma/schema.prisma`);
  }
  return match[1];
}

describe("Prisma schema contract (Spec 0001)", () => {
  const expectedModels = [
    "AdminUser",
    "Session",
    "Account",
    "Verification",
    "MediaAsset",
    "PageTemplate",
    "Page",
    "ServiceTemplate",
    "Service",
    "BlogPost",
    "PricingPlan",
    "PortfolioItem",
    "PortfolioMedia",
    "Testimonial",
    "Lead",
    "NavigationMenu",
    "NavigationMenuItem",
    "SiteChromeConfig",
  ] as const;

  it("configures PostgreSQL datasource and prisma-client generator into src/generated/prisma", () => {
    expect(schemaContent).toMatch(
      /generator\s+client\s*\{[\s\S]*provider\s*=\s*"prisma-client"[\s\S]*output\s*=\s*"\.\.\/src\/generated\/prisma"/
    );
    expect(schemaContent).toMatch(
      /datasource\s+db\s*\{[\s\S]*provider\s*=\s*"postgresql"/
    );
  });

  it("declares all 15 CMS & Auth models with String @id @default(cuid())", () => {
    const modelMatches = Array.from(
      schemaContent.matchAll(/^model\s+(\w+)\s*\{/gm)
    ).map((m) => m[1]);

    expect(modelMatches).toHaveLength(18);
    expect(modelMatches).toEqual(expect.arrayContaining([...expectedModels]));

    for (const modelName of expectedModels) {
      const body = getBlock("model", modelName);
      expect(body).toMatch(/\bid\s+String\s+@id\s+@default\(cuid\(\)\)/);
    }
  });

  it("restricts AdminRole to ADMIN only and defines canonical CMS enums", () => {
    const adminRoleValues = getBlock("enum", "AdminRole")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    expect(adminRoleValues).toEqual(["ADMIN"]);

    expect(getBlock("enum", "PublishStatus")).toMatch(
      /DRAFT[\s\S]*PUBLISHED[\s\S]*ARCHIVED/
    );
    expect(getBlock("enum", "TestimonialSource")).toMatch(
      /MANUAL[\s\S]*GOOGLE/
    );
    expect(getBlock("enum", "TestimonialStatus")).toMatch(
      /PENDING[\s\S]*APPROVED[\s\S]*HIDDEN/
    );
    expect(getBlock("enum", "LeadSource")).toMatch(
      /CONTACT_FORM[\s\S]*CONSULTATION_MODAL[\s\S]*BLOG_SIDEBAR/
    );
    expect(getBlock("enum", "LeadStatus")).toMatch(
      /NEW[\s\S]*CONTACTED[\s\S]*QUALIFIED[\s\S]*ARCHIVED/
    );
  });

  it("enforces onDelete: Restrict on Page.template, Service.template, and PortfolioMedia.mediaAsset", () => {
    const pageBody = getBlock("model", "Page");
    expect(pageBody).toMatch(
      /template\s+PageTemplate\s+@relation\(fields:\s*\[templateId\],\s*references:\s*\[id\],\s*onDelete:\s*Restrict\)/
    );

    const serviceBody = getBlock("model", "Service");
    expect(serviceBody).toMatch(
      /template\s+ServiceTemplate\s+@relation\(fields:\s*\[templateId\],\s*references:\s*\[id\],\s*onDelete:\s*Restrict\)/
    );

    const portfolioMediaBody = getBlock("model", "PortfolioMedia");
    expect(portfolioMediaBody).toMatch(
      /mediaAsset\s+MediaAsset\s+@relation\(fields:\s*\[mediaAssetId\],\s*references:\s*\[id\],\s*onDelete:\s*Restrict\)/
    );
  });

  it("enforces Cascade and SetNull referential actions across auth and media relations", () => {
    expect(getBlock("model", "Session")).toMatch(
      /user\s+AdminUser\s+@relation\(fields:\s*\[userId\],\s*references:\s*\[id\],\s*onDelete:\s*Cascade\)/
    );
    expect(getBlock("model", "Account")).toMatch(
      /user\s+AdminUser\s+@relation\(fields:\s*\[userId\],\s*references:\s*\[id\],\s*onDelete:\s*Cascade\)/
    );
    expect(getBlock("model", "PortfolioMedia")).toMatch(
      /portfolioItem\s+PortfolioItem\s+@relation\(fields:\s*\[portfolioItemId\],\s*references:\s*\[id\],\s*onDelete:\s*Cascade\)/
    );

    expect(getBlock("model", "MediaAsset")).toMatch(
      /uploadedBy\s+AdminUser\?\s+@relation\(fields:\s*\[uploadedById\],\s*references:\s*\[id\],\s*onDelete:\s*SetNull\)/
    );
    expect(getBlock("model", "Service")).toMatch(
      /heroImage\s+MediaAsset\?\s+@relation\(fields:\s*\[heroImageId\],\s*references:\s*\[id\],\s*onDelete:\s*SetNull\)/
    );
    expect(getBlock("model", "BlogPost")).toMatch(
      /coverImage\s+MediaAsset\?\s+@relation\(fields:\s*\[coverImageId\],\s*references:\s*\[id\],\s*onDelete:\s*SetNull\)/
    );
    expect(getBlock("model", "BlogPost")).toMatch(
      /author\s+AdminUser\?\s+@relation\(fields:\s*\[authorId\],\s*references:\s*\[id\],\s*onDelete:\s*SetNull\)/
    );
    expect(getBlock("model", "PortfolioItem")).toMatch(
      /thumbnail\s+MediaAsset\?\s+@relation\(fields:\s*\[thumbnailId\],\s*references:\s*\[id\],\s*onDelete:\s*SetNull\)/
    );
  });

  it("stores Testimonial.rating as Float and enforces unique identifiers", () => {
    const testimonialBody = getBlock("model", "Testimonial");
    expect(testimonialBody).toMatch(/rating\s+Float\s+@default\(5\.0\)/);
    expect(testimonialBody).toMatch(/externalId\s+String\?\s+@unique/);

    expect(getBlock("model", "AdminUser")).toMatch(/email\s+String\s+@unique/);
    expect(getBlock("model", "Session")).toMatch(/token\s+String\s+@unique/);
    expect(getBlock("model", "Account")).toMatch(
      /@@unique\(\[providerId,\s*accountId\]\)/
    );
    expect(getBlock("model", "MediaAsset")).toMatch(
      /publicId\s+String\s+@unique/
    );
    expect(getBlock("model", "PageTemplate")).toMatch(/key\s+String\s+@unique/);
    expect(getBlock("model", "Page")).toMatch(/slug\s+String\s+@unique/);
    expect(getBlock("model", "ServiceTemplate")).toMatch(
      /key\s+String\s+@unique/
    );
    expect(getBlock("model", "Service")).toMatch(/slug\s+String\s+@unique/);
    expect(getBlock("model", "BlogPost")).toMatch(/slug\s+String\s+@unique/);
    expect(getBlock("model", "PricingPlan")).toMatch(/slug\s+String\s+@unique/);
    expect(getBlock("model", "PortfolioItem")).toMatch(
      /slug\s+String\s+@unique/
    );
  });

  it("declares all Spec 0001 @@index definitions across auth and CMS models", () => {
    expect(getBlock("model", "Session")).toMatch(/@@index\(\[userId\]\)/);
    expect(getBlock("model", "Account")).toMatch(/@@index\(\[userId\]\)/);
    expect(getBlock("model", "Verification")).toMatch(
      /@@index\(\[identifier\]\)/
    );

    const mediaAsset = getBlock("model", "MediaAsset");
    expect(mediaAsset).toMatch(/@@index\(\[uploadedById\]\)/);
    expect(mediaAsset).toMatch(/@@index\(\[folder\]\)/);
    expect(mediaAsset).toMatch(/@@index\(\[createdAt\]\)/);

    const page = getBlock("model", "Page");
    expect(page).toMatch(/@@index\(\[status\]\)/);
    expect(page).toMatch(/@@index\(\[templateId\]\)/);

    const service = getBlock("model", "Service");
    expect(service).toMatch(/@@index\(\[status,\s*sortOrder\]\)/);
    expect(service).toMatch(/@@index\(\[templateId\]\)/);

    const blogPost = getBlock("model", "BlogPost");
    expect(blogPost).toMatch(/@@index\(\[status,\s*publishedAt\]\)/);
    expect(blogPost).toMatch(/@@index\(\[category,\s*status\]\)/);
    expect(blogPost).toMatch(/@@index\(\[authorId\]\)/);

    expect(getBlock("model", "PricingPlan")).toMatch(
      /@@index\(\[status,\s*sortOrder\]\)/
    );
    expect(getBlock("model", "PortfolioItem")).toMatch(
      /@@index\(\[status,\s*isFeatured,\s*sortOrder\]\)/
    );
    expect(getBlock("model", "PortfolioMedia")).toMatch(
      /@@index\(\[portfolioItemId,\s*sortOrder\]\)/
    );

    const testimonial = getBlock("model", "Testimonial");
    expect(testimonial).toMatch(/@@index\(\[status,\s*isFeatured,\s*sortOrder\]\)/);
    expect(testimonial).toMatch(/@@index\(\[category,\s*status\]\)/);

    expect(getBlock("model", "Lead")).toMatch(
      /@@index\(\[status,\s*createdAt\]\)/
    );
  });
});
