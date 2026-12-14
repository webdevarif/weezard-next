import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ServiceTemplateRefDto } from "@/lib/validation/services";
import ServicesListClient from "./ServicesListClient";
import type { ServicesListResponse } from "./types";

const TEMPLATES: ServiceTemplateRefDto[] = [
  { id: "tpl-design", key: "web-design", name: "Web Design Template" },
  {
    id: "tpl-dev",
    key: "web-development",
    name: "Web Development Template",
  },
];

const INITIAL_DATA: ServicesListResponse = {
  items: [
    {
      id: "svc-design",
      slug: "web-design",
      title: "Web Design",
      shortDescription: "Custom UI/UX design",
      status: "PUBLISHED",
      sortOrder: 0,
      seoTitle: null,
      seoDescription: null,
      templateId: "tpl-design",
      template: {
        id: "tpl-design",
        key: "web-design",
        name: "Web Design Template",
      },
      heroImageId: "media-1",
      heroImage: {
        id: "media-1",
        secureUrl: "https://res.cloudinary.com/demo/design.png",
        altText: "Web Design Hero",
        filename: "design.png",
        mimeType: "image/png",
        width: 800,
        height: 600,
      },
      isSystemService: true,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
    {
      id: "svc-custom",
      slug: "technical-seo",
      title: "Technical SEO",
      shortDescription: "Crawlability & speed",
      status: "DRAFT",
      sortOrder: 3,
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
      isSystemService: false,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
  ],
  total: 2,
  page: 1,
  pageSize: 20,
  totalPages: 1,
};

describe("ServicesListClient (Spec 0006 AC-1, AC-4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders system vs custom badges, status/template info, filters by status/template/search, and confirms custom deletion", async () => {
    const user = userEvent.setup();

    const draftResponse: ServicesListResponse = {
      items: [INITIAL_DATA.items[1]],
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    };
    const templateResponse: ServicesListResponse = {
      items: [INITIAL_DATA.items[1]],
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    };
    const searchResponse: ServicesListResponse = {
      items: [INITIAL_DATA.items[1]],
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    };
    const afterDeleteResponse: ServicesListResponse = {
      items: [],
      total: 0,
      page: 1,
      pageSize: 20,
      totalPages: 0,
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(draftResponse), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(templateResponse), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(searchResponse), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true, id: "svc-custom" }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(afterDeleteResponse), { status: 200 })
      );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ServicesListClient initialData={INITIAL_DATA} templates={TEMPLATES} />
    );

    // Badges, hero preview, and system delete button protection
    const table = screen.getByRole("table");
    expect(within(table).getByText("System")).toBeInTheDocument();
    expect(within(table).getByText("Custom")).toBeInTheDocument();
    expect(within(table).getByText("Published")).toBeInTheDocument();
    expect(within(table).getByText("Draft")).toBeInTheDocument();
    expect(within(table).getByAltText("Web Design Hero")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^delete web design$/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /delete technical seo/i })
    ).toBeInTheDocument();

    // Status filter
    await user.selectOptions(
      screen.getByLabelText(/filter by status/i),
      "DRAFT"
    );
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/services?page=1&pageSize=20&status=DRAFT",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });
    expect(await screen.findByText("1 service")).toBeInTheDocument();

    // Template filter
    await user.selectOptions(
      screen.getByLabelText(/filter by template/i),
      "web-development"
    );
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/services?page=1&pageSize=20&status=DRAFT&templateKey=web-development",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });

    // Debounced search
    await user.type(
      screen.getByLabelText(/search services by title or slug/i),
      "seo"
    );
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/services?page=1&pageSize=20&q=seo&status=DRAFT&templateKey=web-development",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });

    // Two-step delete confirmation
    await user.click(
      screen.getByRole("button", { name: /delete technical seo/i })
    );
    await user.click(screen.getByRole("button", { name: /^confirm$/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/admin/services/svc-custom", {
        method: "DELETE",
      });
    });
    expect(
      await screen.findByText(/no services match your filters/i)
    ).toBeInTheDocument();
  });

  it("supports Next/Previous pagination, steps back from page > 1 when deleting the last item, and displays API error banners", async () => {
    const user = userEvent.setup();

    const paginatedInitial: ServicesListResponse = {
      items: [INITIAL_DATA.items[0]],
      total: 2,
      page: 1,
      pageSize: 1,
      totalPages: 2,
    };
    const page2Data: ServicesListResponse = {
      items: [INITIAL_DATA.items[1]],
      total: 2,
      page: 2,
      pageSize: 1,
      totalPages: 2,
    };
    const page1AfterDelete: ServicesListResponse = {
      items: [INITIAL_DATA.items[0]],
      total: 1,
      page: 1,
      pageSize: 1,
      totalPages: 1,
    };

    const fetchMock = vi
      .fn()
      // Next -> page 2
      .mockResolvedValueOnce(
        new Response(JSON.stringify(page2Data), { status: 200 })
      )
      // Previous -> page 1
      .mockResolvedValueOnce(
        new Response(JSON.stringify(paginatedInitial), { status: 200 })
      )
      // Next -> page 2 again
      .mockResolvedValueOnce(
        new Response(JSON.stringify(page2Data), { status: 200 })
      )
      // Delete last item on page 2
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true, id: "svc-custom" }), {
          status: 200,
        })
      )
      // Steps back to page 1
      .mockResolvedValueOnce(
        new Response(JSON.stringify(page1AfterDelete), { status: 200 })
      )
      // Status filter triggers API error -> displays role="alert"
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Database connection lost" }), {
          status: 500,
        })
      );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ServicesListClient initialData={paginatedInitial} templates={TEMPLATES} />
    );

    const prevButton = screen.getByRole("button", { name: /previous/i });
    const nextButton = screen.getByRole("button", { name: /next/i });
    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    // Next -> page 2
    await user.click(nextButton);
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/services?page=2&pageSize=1",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });
    expect(await screen.findByText("Page 2 of 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();

    // Previous -> page 1
    await user.click(screen.getByRole("button", { name: /previous/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/services?page=1&pageSize=1",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });
    expect(await screen.findByText("Page 1 of 2")).toBeInTheDocument();

    // Go back to page 2 and delete the sole item -> steps back to page 1
    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(await screen.findByText("Technical SEO")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /delete technical seo/i })
    );
    await user.click(screen.getByRole("button", { name: /^confirm$/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/admin/services/svc-custom", {
        method: "DELETE",
      });
    });
    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/admin/services?page=1&pageSize=1",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });
    expect(await screen.findByText("Web Design")).toBeInTheDocument();

    // API error banner display
    await user.selectOptions(
      screen.getByLabelText(/filter by status/i),
      "PUBLISHED"
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Database connection lost"
    );
  });
});
