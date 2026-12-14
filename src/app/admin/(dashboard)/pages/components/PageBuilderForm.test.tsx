import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_PAGE_TEMPLATES, SEED_PAGES } from "@/lib/seed-data/pages";
import type { PageDetailDto, PageTemplateDto } from "@/lib/validation/pages";
import PageBuilderForm from "./PageBuilderForm";

const { mockPush, mockRefresh } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

const BLOG_SEED = SEED_PAGE_TEMPLATES.find((t) => t.key === "blog")!;
const PORTFOLIO_SEED = SEED_PAGE_TEMPLATES.find((t) => t.key === "portfolio")!;
const HOME_SEED = SEED_PAGE_TEMPLATES.find((t) => t.key === "home")!;

const TEMPLATES: PageTemplateDto[] = [
  {
    id: "tpl-blog",
    key: BLOG_SEED.key,
    name: BLOG_SEED.name,
    description: BLOG_SEED.description,
    fieldSchema: BLOG_SEED.fieldSchema,
    defaultSections: BLOG_SEED.defaultSections,
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
  {
    id: "tpl-portfolio",
    key: PORTFOLIO_SEED.key,
    name: PORTFOLIO_SEED.name,
    description: PORTFOLIO_SEED.description,
    fieldSchema: PORTFOLIO_SEED.fieldSchema,
    defaultSections: PORTFOLIO_SEED.defaultSections,
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
  {
    id: "tpl-home",
    key: HOME_SEED.key,
    name: HOME_SEED.name,
    description: HOME_SEED.description,
    fieldSchema: HOME_SEED.fieldSchema,
    defaultSections: HOME_SEED.defaultSections,
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
];

describe("PageBuilderForm (Spec 0005 AC-2, AC-3, AC-4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("pre-populates sections on template selection, resets edited section to default, and warns on reserved slugs", async () => {
    const user = userEvent.setup({ delay: null });

    render(<PageBuilderForm mode="create" templates={TEMPLATES} />);

    // Initial template ("blog") pre-populates Hero Title
    const blogTitleInput = screen.getByLabelText(/^title/i);
    expect(blogTitleInput).toHaveValue(
      (BLOG_SEED.defaultSections.hero as { title: string }).title
    );

    // Switch template to Portfolio Index Template -> sections update to portfolio defaults
    await user.click(
      screen.getByRole("button", { name: /portfolio index template/i })
    );
    expect(
      screen.getByRole("heading", { name: /portfolio hero/i })
    ).toBeInTheDocument();

    const portfolioTitleInput = screen.getByLabelText(/^title/i);
    expect(portfolioTitleInput).toHaveValue(
      (PORTFOLIO_SEED.defaultSections.hero as { title: string }).title
    );

    // Edit the hero title then click "Reset to default" on the first section
    await user.clear(portfolioTitleInput);
    await user.type(portfolioTitleInput, "Temporary Custom Heading");
    expect(portfolioTitleInput).toHaveValue("Temporary Custom Heading");

    const resetButtons = screen.getAllByRole("button", {
      name: /reset to default/i,
    });
    await user.click(resetButtons[0]);

    expect(portfolioTitleInput).toHaveValue(
      (PORTFOLIO_SEED.defaultSections.hero as { title: string }).title
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      /reset "hero" section to template default/i
    );

    // Entering a reserved slug shows the reserved-slug warning immediately
    const slugInput = screen.getByLabelText(/url slug/i);
    await user.clear(slugInput);
    await user.type(slugInput, "pricing");

    expect(
      screen.getByText(/slug “pricing” is reserved and cannot be used/i)
    ).toBeInTheDocument();
  });

  it("locks system page slug, hides Delete danger zone, and omits slug from PATCH payload in edit mode", async () => {
    const user = userEvent.setup({ delay: null });
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          item: {
            id: "pg-blog",
            slug: "blog",
            title: "Updated Blog Title",
            status: "PUBLISHED",
            seoTitle: null,
            seoDescription: null,
            ogImageUrl: null,
            publishedAt: "2026-12-08T00:00:00.000Z",
            templateId: "tpl-blog",
            template: {
              id: "tpl-blog",
              key: "blog",
              name: "Blog Index Template",
            },
            isSystemPage: true,
            sections: SEED_PAGES.find((p) => p.slug === "blog")!.sections,
            createdAt: "2026-12-08T00:00:00.000Z",
            updatedAt: "2026-12-08T00:00:00.000Z",
          },
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const systemBlogPage: PageDetailDto = {
      id: "pg-blog",
      slug: "blog",
      title: "Blog",
      status: "PUBLISHED",
      seoTitle: "Blog SEO",
      seoDescription: "Blog description",
      ogImageUrl: "/seed-assets/blog/hero/hero-bg.webp",
      publishedAt: "2026-12-08T00:00:00.000Z",
      templateId: "tpl-blog",
      template: {
        id: "tpl-blog",
        key: "blog",
        name: "Blog Index Template",
      },
      isSystemPage: true,
      sections: SEED_PAGES.find((p) => p.slug === "blog")!.sections,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    };

    render(
      <PageBuilderForm
        mode="edit"
        templates={TEMPLATES}
        initialPage={systemBlogPage}
      />
    );

    const slugInput = screen.getByLabelText(/url slug/i);
    expect(slugInput).toBeDisabled();
    expect(slugInput).toHaveValue("blog");
    expect(
      screen.getByText(/core system page urls cannot be renamed or deleted/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/template locked after creation/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /delete page/i })
    ).not.toBeInTheDocument();

    // Update page title and save changes
    const titleInput = screen.getByLabelText(/page title/i);
    await user.clear(titleInput);
    await user.type(titleInput, "Updated Blog Title");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      /page changes saved/i
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/pages/pg-blog",
      expect.objectContaining({ method: "PATCH" })
    );
    const sentPayload = JSON.parse(
      (fetchMock.mock.calls[0][1] as RequestInit).body as string
    );
    expect(sentPayload.title).toBe("Updated Blog Title");
    expect(sentPayload).not.toHaveProperty("slug");
    expect(sentPayload).not.toHaveProperty("templateId");
  });

  it("supports adding, editing, removing, and validating Bullet Items on Home coreServices cards", async () => {
    const user = userEvent.setup({ delay: null });
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          item: {
            id: "pg-home",
            slug: "home",
            title: "Home",
            status: "PUBLISHED",
            seoTitle: null,
            seoDescription: null,
            ogImageUrl: null,
            publishedAt: "2026-12-08T00:00:00.000Z",
            templateId: "tpl-home",
            template: {
              id: "tpl-home",
              key: "home",
              name: HOME_SEED.name,
            },
            isSystemPage: true,
            sections: SEED_PAGES.find((p) => p.slug === "home")!.sections,
            createdAt: "2026-12-08T00:00:00.000Z",
            updatedAt: "2026-12-08T00:00:00.000Z",
          },
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const homePage: PageDetailDto = {
      id: "pg-home",
      slug: "home",
      title: "Home",
      status: "PUBLISHED",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      publishedAt: "2026-12-08T00:00:00.000Z",
      templateId: "tpl-home",
      template: {
        id: "tpl-home",
        key: "home",
        name: HOME_SEED.name,
      },
      isSystemPage: true,
      sections: SEED_PAGES.find((p) => p.slug === "home")!.sections,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    };

    render(
      <PageBuilderForm
        mode="edit"
        templates={TEMPLATES}
        initialPage={homePage}
      />
    );

    // Expand only the Core Services section so its Service Card editors are visible
    fireEvent.click(screen.getByRole("button", { name: /core services/i }));

    // Add a new bullet to the first Service Card (each of the 3 cards starts with 6 bullets)
    const addBulletButtons = screen.getAllByRole("button", {
      name: /add bullet/i,
    });
    fireEvent.click(addBulletButtons[0]);

    // Submitting with the newly added blank bullet shows an inline error without calling fetch
    fireEvent.click(screen.getByRole("button", { name: /save changes/i }));
    expect(fetchMock).not.toHaveBeenCalled();

    const card1Bullet7 = screen.getAllByLabelText("Bullet Items 7")[0];
    fireEvent.change(card1Bullet7, {
      target: { value: "Custom Growth Guarantee" },
    });

    // Edit the first bullet on Card 1
    const card1Bullet1 = screen.getAllByLabelText("Bullet Items 1")[0];
    fireEvent.change(card1Bullet1, {
      target: { value: "Tailored UI Architecture" },
    });

    // Remove the second bullet on Card 1
    const removeBullet2 = screen.getAllByRole("button", {
      name: /remove bullet 2/i,
    })[0];
    fireEvent.click(removeBullet2);

    fireEvent.click(screen.getByRole("button", { name: /save changes/i }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      /page changes saved/i
    );

    const sentPayload = JSON.parse(
      (fetchMock.mock.calls[0][1] as RequestInit).body as string
    );
    const savedFeatures = sentPayload.sections.coreServices.items[0]
      .features as string[];
    expect(savedFeatures[0]).toBe("Tailored UI Architecture");
    expect(savedFeatures).toContain("Custom Growth Guarantee");
    expect(savedFeatures).toHaveLength(6);
  }, 30000);
});
