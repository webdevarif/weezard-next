import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockUploadStream, mockDestroy, mockCreate } = vi.hoisted(() => ({
  mockUploadStream: vi.fn(),
  mockDestroy: vi.fn(),
  mockCreate: vi.fn(),
}));

vi.mock("cloudinary", () => ({
  v2: {
    config: vi.fn(),
    uploader: {
      upload_stream: mockUploadStream,
      destroy: mockDestroy,
    },
  },
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    mediaAsset: {
      create: mockCreate,
    },
  },
}));

import { MediaConfigError } from "./errors";
import { ingestImageBuffer } from "./ingest";

const PNG_BUFFER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("ingestImageBuffer", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.CLOUDINARY_API_KEY = "demo-key";
    process.env.CLOUDINARY_API_SECRET = "demo-secret";
    mockUploadStream.mockReset();
    mockDestroy.mockReset();
    mockCreate.mockReset();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("throws MediaConfigError (503) when Cloudinary env vars are missing (AC-7)", async () => {
    delete process.env.CLOUDINARY_API_SECRET;

    await expect(
      ingestImageBuffer({
        buffer: PNG_BUFFER,
        rawFilename: "hero.png",
        fallbackBaseName: "upload",
        folder: "general",
        uploadedById: "admin-1",
      })
    ).rejects.toThrow(MediaConfigError);
  });

  it("rolls back Cloudinary asset if PostgreSQL insert fails after upload (AC-7)", async () => {
    mockUploadStream.mockImplementation((opts, callback) => {
      return {
        end: () => {
          callback(null, {
            public_id: opts.public_id,
            url: "http://res.cloudinary.com/demo/image/upload/test.png",
            secure_url: "https://res.cloudinary.com/demo/image/upload/test.png",
            bytes: PNG_BUFFER.byteLength,
            width: 100,
            height: 80,
          });
        },
      };
    });
    mockCreate.mockRejectedValueOnce(new Error("DB write failed"));
    mockDestroy.mockResolvedValueOnce({ result: "ok" });

    await expect(
      ingestImageBuffer({
        buffer: PNG_BUFFER,
        rawFilename: "hero.png",
        fallbackBaseName: "upload",
        folder: "blog",
        uploadedById: "admin-1",
      })
    ).rejects.toThrow("DB write failed");

    expect(mockDestroy).toHaveBeenCalledWith(
      expect.stringMatching(/^weezard\/blog\/hero-[a-f0-9]{8}$/),
      expect.objectContaining({ resource_type: "image" })
    );
  });
});
