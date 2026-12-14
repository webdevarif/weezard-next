import { EventEmitter } from "node:events";
import { afterEach, describe, expect, it, vi } from "vitest";

const { mockLookup, mockHttpsRequest } = vi.hoisted(() => ({
  mockLookup: vi.fn(),
  mockHttpsRequest: vi.fn(),
}));

vi.mock("node:dns/promises", () => ({
  lookup: mockLookup,
}));

vi.mock("node:https", () => ({
  default: {
    request: mockHttpsRequest,
  },
}));

import {
  MediaFetchError,
  MediaPayloadTooLargeError,
  MediaValidationError,
} from "./errors";
import { MAX_MEDIA_BYTES } from "./inspect";
import { fetchSafeRemoteImage, isPrivateIp } from "./ssrf";

function mockHttpsSequence(
  responses: Array<{
    status: number;
    headers?: Record<string, string>;
    chunks?: Uint8Array[];
  }>
) {
  let callIdx = 0;
  mockHttpsRequest.mockImplementation(
    (
      options: {
        lookup?: (
          host: string,
          opts: { all?: boolean },
          cb: (err: null, addr: unknown, fam?: number) => void
        ) => void;
      },
      onResponse: (res: EventEmitter & { statusCode: number; headers: Record<string, string>; resume: () => void; destroy: () => void }) => void
    ) => {
      const spec = responses[callIdx++] ?? responses[responses.length - 1];
      const req = new EventEmitter() as EventEmitter & {
        setTimeout: (ms: number, cb: () => void) => void;
        destroy: () => void;
        end: () => void;
      };
      req.setTimeout = vi.fn();
      req.destroy = vi.fn();
      req.end = () => {
        queueMicrotask(() => {
          const res = new EventEmitter() as EventEmitter & {
            statusCode: number;
            headers: Record<string, string>;
            resume: () => void;
            destroy: () => void;
          };
          res.statusCode = spec.status;
          res.headers = spec.headers ?? {};
          res.resume = vi.fn();
          res.destroy = vi.fn();
          onResponse(res);

          for (const chunk of spec.chunks ?? []) {
            res.emit("data", Buffer.from(chunk));
          }
          res.emit("end");
        });
      };
      return req;
    }
  );
}

describe("fetchSafeRemoteImage (SSRF protection)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    mockLookup.mockReset();
    mockHttpsRequest.mockReset();
  });

  it("rejects non-https, localhost, credentials, and private IPv4/IPv6 URLs (AC-2)", async () => {
    await expect(
      fetchSafeRemoteImage("http://example.com/a.png")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://user:pass@example.com/a.png")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://127.0.0.1/test.png")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://169.254.169.254/latest/meta-data")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://localhost/test.png")
    ).rejects.toThrow(MediaValidationError);

    // IPv6 loopback, mapped IPv4, unique local, and link-local
    await expect(
      fetchSafeRemoteImage("https://[::1]/test.png")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://[::ffff:127.0.0.1]/test.png")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://[::ffff:169.254.169.254]/latest/meta-data")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://[fc00::1]/test.png")
    ).rejects.toThrow(MediaValidationError);
    await expect(
      fetchSafeRemoteImage("https://[fe80::1]/test.png")
    ).rejects.toThrow(MediaValidationError);

    expect(isPrivateIp("0:0:0:0:0:0:0:1")).toBe(true);
    expect(isPrivateIp("::7f00:1")).toBe(true);
    expect(isPrivateIp("93.184.216.34")).toBe(false);
  });

  it("rejects private DNS resolutions, redirects to private targets, and > 5 redirects (AC-2)", async () => {
    mockLookup.mockResolvedValueOnce([{ address: "10.0.0.5", family: 4 }]);
    await expect(
      fetchSafeRemoteImage("https://internal.example.com/a.png")
    ).rejects.toThrow(MediaValidationError);

    mockLookup.mockResolvedValueOnce([{ address: "93.184.216.34", family: 4 }]);
    mockHttpsSequence([
      {
        status: 302,
        headers: { location: "https://[::ffff:127.0.0.1]/secret.png" },
      },
    ]);
    await expect(
      fetchSafeRemoteImage("https://public.example.com/redirect.png")
    ).rejects.toThrow(MediaValidationError);

    // Exceeds MAX_REDIRECTS (5)
    mockLookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);
    mockHttpsSequence([
      { status: 302, headers: { location: "https://public.example.com/hop" } },
    ]);
    await expect(
      fetchSafeRemoteImage("https://public.example.com/loop")
    ).rejects.toThrow(MediaFetchError);
  });

  it("pins resolved IP on outbound request, aborts > 10 MB streams without content-length, and handles non-2xx (AC-2)", async () => {
    mockLookup.mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);

    // Streaming overflow without content-length header
    mockHttpsSequence([
      {
        status: 200,
        headers: {},
        chunks: [
          new Uint8Array(6 * 1024 * 1024),
          new Uint8Array(5 * 1024 * 1024),
        ],
      },
    ]);
    await expect(
      fetchSafeRemoteImage("https://cdn.example.com/stream-overflow.png")
    ).rejects.toThrow(MediaPayloadTooLargeError);

    // Non-2xx status
    mockHttpsSequence([{ status: 404, headers: {} }]);
    await expect(
      fetchSafeRemoteImage("https://cdn.example.com/missing.png")
    ).rejects.toThrow(MediaFetchError);

    // Valid PNG + verify lookup pins resolved IP
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    mockHttpsSequence([
      {
        status: 200,
        headers: { "content-length": String(pngBytes.byteLength) },
        chunks: [pngBytes],
      },
    ]);

    const result = await fetchSafeRemoteImage("https://cdn.example.com/hero.png");
    expect(result.filenameHint).toBe("hero.png");
    expect(result.buffer.equals(Buffer.from(pngBytes))).toBe(true);

    const requestOptions = mockHttpsRequest.mock.calls.at(-1)?.[0] as {
      servername?: string;
      lookup?: (
        h: string,
        o: { all?: boolean },
        cb: (e: null, a: unknown, f?: number) => void
      ) => void;
    };
    expect(requestOptions.servername).toBe("cdn.example.com");
    await new Promise<void>((resolve) => {
      requestOptions.lookup?.("cdn.example.com", { all: false }, (_e, ip, fam) => {
        expect(ip).toBe("93.184.216.34");
        expect(fam).toBe(4);
        resolve();
      });
    });
    expect(MAX_MEDIA_BYTES).toBe(10 * 1024 * 1024);
  });
});
