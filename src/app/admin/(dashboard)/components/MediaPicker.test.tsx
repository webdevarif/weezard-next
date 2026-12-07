import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MediaPicker from "./MediaPicker";

describe("MediaPicker", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "asset-1",
                publicId: "weezard/blog/cover-1",
                url: "http://res.cloudinary.com/demo/cover.png",
                secureUrl: "https://res.cloudinary.com/demo/cover.png",
                filename: "cover.png",
                mimeType: "image/png",
                bytes: 2048,
                width: 800,
                height: 600,
                altText: "Cover image",
                folder: "blog",
                uploadedById: "admin-1",
                createdAt: "2026-12-08T00:00:00.000Z",
                updatedAt: "2026-12-08T00:00:00.000Z",
              },
            ],
            total: 1,
            page: 1,
            pageSize: 12,
            totalPages: 1,
          }),
          { status: 200 }
        )
      )
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens accessible dialog, loads assets, and invokes onSelect when clicked (AC-4)", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <MediaPicker
        open={true}
        onOpenChange={onOpenChange}
        onSelect={onSelect}
        defaultFolder="blog"
      />
    );

    expect(
      screen.getByRole("dialog", { name: /select media asset/i })
    ).toBeInTheDocument();

    const assetButton = await screen.findByRole("button", {
      name: /cover\.png/i,
    });
    await user.click(assetButton);

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "asset-1", filename: "cover.png" })
    );
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("switches to Upload / Import New tab inside the modal (AC-4)", async () => {
    const user = userEvent.setup();

    render(
      <MediaPicker
        open={true}
        onOpenChange={vi.fn()}
        onSelect={vi.fn()}
        defaultFolder="portfolio"
      />
    );

    await user.click(
      screen.getByRole("button", { name: /upload \/ import new/i })
    );

    expect(
      screen.getByRole("heading", { name: /add media/i })
    ).toBeInTheDocument();
  });
});
