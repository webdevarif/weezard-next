import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PageTemplateRefDto } from "@/lib/validation/pages";
import PagesListClient from "./PagesListClient";
import type { PagesListResponse } from "./types";

const TEMPLATES: PageTemplateRefDto[] = [
  { id: "tpl-home", key: "home", name: "Home Page Template" },
  { id: "tpl-blog", key: "blog", name: "Blog Index Template" },
];

const INITIAL_DATA: PagesListResponse = {
  items: [
    {
      id: "pg-home",
      slug: "home",
      title: "Home",
      status: "PUBLISHED",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      publishedAt: "2026-12-08T00:00:00.000Z",
      templateId: "tpl-home",
      template: { id: "tpl-home", key: "home", name: "Home Page Template" },
      isSystemPage: true,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
    {
      id: "pg-custom",
      slug: "summer-campaign",
      title: "Summer Campaign",
      status: "DRAFT",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      publishedAt: null,
      templateId: "tpl-blog",
      template: { id: "tpl-blog", key: "blog", name: "Blog Index Template" },
      isSystemPage: false,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
  ],
  total: 2,
  page: 1,
  pageSize: 20,
  totalPages: 1,
};

describe("PagesListClient (Spec 0005 AC-1, AC-4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders system vs custom badges, filters by status and search, and confirms custom page deletion", async () => {
    const user = userEvent.setup();
    const draftOnlyResponse: PagesListResponse = {
      items: [INITIAL_DATA.items[1]],
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    };
    const searchResponse: PagesListResponse = {
      items: [INITIAL_DATA.items[1]],
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    };
    const afterDeleteResponse: PagesListResponse = {
      items: [],
      total: 0,
      page: 1,
      pageSize: 20,
      totalPages: 0,
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(draftOnlyResponse), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(searchResponse), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true, id: "pg-custom" }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(afterDeleteResponse), { status: 200 })
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<PagesListClient initialData={INITIAL_DATA} templates={TEMPLATES} />);

    // System vs Custom badges and delete button visibility
    expect(screen.getByText("System")).toBeInTheDocument();
    expect(screen.getByText("Custom")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^delete home$/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /delete summer campaign/i })
    ).toBeInTheDocument();

    // Filter by status -> triggers GET /api/admin/pages?page=1&pageSize=20&status=DRAFT
    await user.selectOptions(
      screen.getByLabelText(/filter by status/i),
      "DRAFT"
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/pages?page=1&pageSize=20&status=DRAFT"
      );
    });
    expect(await screen.findByText("1 page")).toBeInTheDocument();

    // Debounced search -> triggers GET with q=summer
    await user.type(
      screen.getByLabelText(/search pages by title or slug/i),
      "summer"
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/pages?page=1&pageSize=20&q=summer&status=DRAFT"
      );
    });

    // Delete custom page with two-step confirmation
    await user.click(
      screen.getByRole("button", { name: /delete summer campaign/i })
    );
    await user.click(screen.getByRole("button", { name: /^confirm$/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/admin/pages/pg-custom", {
        method: "DELETE",
      });
    });
    expect(
      await screen.findByText(/no pages match your filters/i)
    ).toBeInTheDocument();
  });
});
