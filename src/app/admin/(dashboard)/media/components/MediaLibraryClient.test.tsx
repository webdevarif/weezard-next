import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MediaListResponse } from "../types";
import MediaLibraryClient from "./MediaLibraryClient";

const INITIAL_DATA: MediaListResponse = {
  items: [
    {
      id: "asset-1",
      publicId: "weezard/blog/hero-1234",
      url: "http://res.cloudinary.com/demo/hero.png",
      secureUrl: "https://res.cloudinary.com/demo/hero.png",
      filename: "hero.png",
      mimeType: "image/png",
      bytes: 4096,
      width: 1200,
      height: 630,
      altText: "Initial alt",
      folder: "blog",
      uploadedById: "admin-1",
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
  ],
  total: 1,
  page: 1,
  pageSize: 24,
  totalPages: 1,
};

describe("MediaLibraryClient", () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("inspects an asset, copies URL, updates altText via PATCH, and surfaces 409 usedIn on delete (AC-4, AC-6, AC-7)", async () => {
    const user = userEvent.setup({ delay: null });
    const writeTextSpy = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            item: { ...INITIAL_DATA.items[0], altText: "Updated hero alt" },
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: "Cannot delete media asset because it is currently in use.",
            usedIn: {
              services: 0,
              blogPosts: 1,
              portfolioItems: 0,
              portfolioGallery: 2,
            },
          }),
          { status: 409 }
        )
      );

    vi.stubGlobal("fetch", fetchMock);

    render(
      <MediaLibraryClient
        initialData={INITIAL_DATA}
        isCloudinaryConfigured={false}
      />
    );

    // AC-7: Warning shown when Cloudinary is not configured while listing remains visible
    expect(
      screen.getByText(/cloudinary server environment variables are not configured/i)
    ).toBeInTheDocument();

    // Open asset detail drawer
    await user.click(screen.getByRole("button", { name: /hero\.png/i }));
    expect(
      screen.getByRole("heading", { name: /asset details/i })
    ).toBeInTheDocument();

    // Copy URL
    await user.click(screen.getByRole("button", { name: /copy secure url/i }));
    expect(writeTextSpy).toHaveBeenCalledWith(
      "https://res.cloudinary.com/demo/hero.png"
    );

    // Update altText
    const altInput = screen.getByLabelText(/^alt text$/i);
    await user.clear(altInput);
    await user.type(altInput, "Updated hero alt");
    await user.click(screen.getByRole("button", { name: /save changes/i }));
    expect(await screen.findByText(/metadata saved/i)).toBeInTheDocument();

    // Attempt delete -> 409 usedIn breakdown
    await user.click(screen.getByRole("button", { name: /delete asset/i }));
    await user.click(screen.getByRole("button", { name: /confirm delete/i }));
    expect(await screen.findByText(/blog posts: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/portfolio gallery: 2/i)).toBeInTheDocument();

    // Create a custom folder from the upload panel and verify it appears in filter tabs
    const newFolderButtons = screen.getAllByRole("button", {
      name: /new folder/i,
    });
    await user.click(newFolderButtons[0]);
    await user.type(
      screen.getByLabelText(/new folder name/i),
      "Hero Banners"
    );
    await user.click(screen.getByRole("button", { name: /^add$/i }));
    expect(
      screen.getByRole("tab", { name: /hero-banners/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/target folder/i)).toHaveValue("hero-banners");
  }, 15_000);
});
