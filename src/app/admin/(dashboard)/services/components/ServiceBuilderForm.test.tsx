import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SEED_SERVICE_TEMPLATES,
  SEED_SERVICES,
} from "@/lib/seed-data/services";
import type {
  ServiceDetailDto,
  ServiceTemplateDto,
} from "@/lib/validation/services";
import ServiceBuilderForm from "./ServiceBuilderForm";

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

vi.mock("../../components/MediaPicker", () => ({
  default: ({
    open,
    onOpenChange,
    onSelect,
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (asset: {
      id: string;
      secureUrl: string;
      altText: string | null;
      filename: string;
      mimeType: string;
      width: number | null;
      height: number | null;
    }) => void;
  }) =>
    open ? (
      <div role="dialog" aria-label="Mock Media Picker">
        <button
          type="button"
          onClick={() => {
            onSelect({
              id: "media-picked-1",
              secureUrl: "https://res.cloudinary.com/demo/picked-hero.png",
              altText: "Picked Hero",
              filename: "picked-hero.png",
              mimeType: "image/png",
              width: 1200,
              height: 800,
            });
            onOpenChange(false);
          }}
        >
          Pick Mock Asset
        </button>
      </div>
    ) : null,
}));

const WEB_DESIGN_TPL = SEED_SERVICE_TEMPLATES.find(
  (t) => t.key === "web-design"
)!;
const WEB_DEV_TPL = SEED_SERVICE_TEMPLATES.find(
  (t) => t.key === "web-development"
)!;

const TEMPLATES: ServiceTemplateDto[] = [
  {
    id: "tpl-design",
    key: WEB_DESIGN_TPL.key,
    name: WEB_DESIGN_TPL.name,
    description: WEB_DESIGN_TPL.description,
    fieldSchema: WEB_DESIGN_TPL.fieldSchema,
    defaultSections: WEB_DESIGN_TPL.defaultSections,
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
  {
    id: "tpl-dev",
    key: WEB_DEV_TPL.key,
    name: WEB_DEV_TPL.name,
    description: WEB_DEV_TPL.description,
    fieldSchema: WEB_DEV_TPL.fieldSchema,
    defaultSections: WEB_DEV_TPL.defaultSections,
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
];

describe("ServiceBuilderForm (Spec 0006 AC-2, AC-3, AC-4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("switches templates, resets sections, picks and clears heroImageId, and warns on reserved slugs", async () => {
    const user = userEvent.setup({ delay: null });

    render(<ServiceBuilderForm mode="create" templates={TEMPLATES} />);

    // Initial template ("web-design") pre-populates Hero Title
    const heroTitleInput = screen.getByLabelText(/^title/i);
    expect(heroTitleInput).toHaveValue(
      (WEB_DESIGN_TPL.defaultSections.hero as { title: string }).title
    );

    // Switch template to Web Development Service Template -> sections update
    await user.click(
      screen.getByRole("button", { name: /web development service template/i })
    );
    expect(
      screen.getByRole("heading", { name: /web development hero/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^title/i)).toHaveValue(
      (WEB_DEV_TPL.defaultSections.hero as { title: string }).title
    );

    // Edit hero title then reset section to default
    const devHeroTitle = screen.getByLabelText(/^title/i);
    await user.clear(devHeroTitle);
    await user.type(devHeroTitle, "Custom Hero Headline");
    expect(devHeroTitle).toHaveValue("Custom Hero Headline");

    const resetButtons = screen.getAllByRole("button", {
      name: /reset to default/i,
    });
    await user.click(resetButtons[0]);
    expect(devHeroTitle).toHaveValue(
      (WEB_DEV_TPL.defaultSections.hero as { title: string }).title
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      /reset "hero" section to template default/i
    );

    // Pick hero image via MediaPicker and then clear it
    await user.click(
      screen.getByRole("button", { name: /select hero image/i })
    );
    await user.click(
      screen.getByRole("button", { name: /pick mock asset/i })
    );
    expect(screen.getByAltText("Picked Hero")).toBeInTheDocument();
    expect(screen.getByText(/picked-hero\.png/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /clear hero image/i }));
    expect(screen.getByText(/no hero image selected/i)).toBeInTheDocument();

    // Reserved slug warning appears immediately
    const slugInput = screen.getByLabelText(/url slug/i);
    await user.clear(slugInput);
    await user.type(slugInput, "website-development");
    expect(
      screen.getByText(
        /slug “website-development” is reserved and cannot be used/i
      )
    ).toBeInTheDocument();
  }, 30_000);

  it("locks system service slug, hides Delete danger zone, and omits slug/templateId from PATCH payload", async () => {
    const user = userEvent.setup({ delay: null });
    const seedDev = SEED_SERVICES.find((s) => s.slug === "web-development")!;

    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          item: {
            id: "svc-dev",
            slug: "web-development",
            title: "Updated Web Development",
            shortDescription: seedDev.shortDescription,
            status: "PUBLISHED",
            sortOrder: 1,
            seoTitle: null,
            seoDescription: null,
            templateId: "tpl-dev",
            template: {
              id: "tpl-dev",
              key: "web-development",
              name: "Web Development Template",
            },
            heroImageId: null,
            heroImage: null,
            isSystemService: true,
            sections: seedDev.sections,
            createdAt: "2026-12-08T00:00:00.000Z",
            updatedAt: "2026-12-08T00:00:00.000Z",
          },
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const initialService: ServiceDetailDto = {
      id: "svc-dev",
      slug: "web-development",
      title: seedDev.title,
      shortDescription: seedDev.shortDescription,
      status: "PUBLISHED",
      sortOrder: 1,
      seoTitle: seedDev.seoTitle,
      seoDescription: seedDev.seoDescription,
      templateId: "tpl-dev",
      template: {
        id: "tpl-dev",
        key: "web-development",
        name: "Web Development Template",
      },
      heroImageId: null,
      heroImage: null,
      isSystemService: true,
      sections: seedDev.sections,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    };

    render(
      <ServiceBuilderForm
        mode="edit"
        templates={TEMPLATES}
        initialService={initialService}
      />
    );

    const slugInput = screen.getByLabelText(/url slug/i);
    expect(slugInput).toBeDisabled();
    expect(slugInput).toHaveValue("web-development");
    expect(
      screen.getByText(/core system service urls cannot be renamed or deleted/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/template locked after creation/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /delete service/i })
    ).not.toBeInTheDocument();

    const titleInput = screen.getByLabelText(/service title/i);
    await user.clear(titleInput);
    await user.type(titleInput, "Updated Web Development");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      /service changes saved/i
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/services/svc-dev",
      expect.objectContaining({ method: "PATCH" })
    );
    const sentPayload = JSON.parse(
      (fetchMock.mock.calls[0][1] as RequestInit).body as string
    );
    expect(sentPayload.title).toBe("Updated Web Development");
    expect(sentPayload).not.toHaveProperty("slug");
    expect(sentPayload).not.toHaveProperty("templateId");
  }, 30_000);
});
