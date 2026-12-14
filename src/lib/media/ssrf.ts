/**
 * @fileoverview SSRF guarded `https://` image fetcher.
 * Validates hostname DNS resolution on the initial request and every redirect hop,
 * blocks loopback, link local, and private IPv4/IPv6 ranges (including IPv4-mapped IPv6),
 * pins the resolved IP on the outbound TLS connection to prevent DNS rebinding,
 * and caps downloads at 10 MB across a shared timeout.
 */

import { lookup } from "node:dns/promises";
import https from "node:https";
import net from "node:net";
import {
  MediaFetchError,
  MediaPayloadTooLargeError,
  MediaValidationError,
} from "./errors";
import { MAX_MEDIA_BYTES } from "./inspect";

const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 15_000;

interface ValidatedTarget {
  url: URL;
  pinnedIp: string;
  family: 4 | 6;
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((part) => Number.parseInt(part, 10));
  if (
    parts.length !== 4 ||
    parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)
  ) {
    return true;
  }

  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link local / metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

/**
 * Parses an IPv6 address (including compressed `::` and dotted IPv4 suffixes)
 * into eight 16-bit words, or returns `null` if malformed.
 */
function parseIpv6Hextets(address: string): number[] | null {
  const zoneIndex = address.indexOf("%");
  const clean = (zoneIndex >= 0 ? address.slice(0, zoneIndex) : address)
    .toLowerCase()
    .trim();

  if (!clean) return null;

  const doubleColonParts = clean.split("::");
  if (doubleColonParts.length > 2) return null;

  const parseSide = (side: string): number[] | null => {
    if (!side) return [];
    const tokens = side.split(":");
    const words: number[] = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (!token) return null;

      if (token.includes(".")) {
        // Dotted IPv4 tail must be the final token
        if (i !== tokens.length - 1 || net.isIP(token) !== 4) return null;
        const octets = token.split(".").map((p) => Number.parseInt(p, 10));
        words.push((octets[0] << 8) | octets[1], (octets[2] << 8) | octets[3]);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
        words.push(Number.parseInt(token, 16));
      }
    }

    return words;
  };

  if (doubleColonParts.length === 2) {
    const left = parseSide(doubleColonParts[0]);
    const right = parseSide(doubleColonParts[1]);
    if (!left || !right) return null;

    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;

    return [...left, ...new Array<number>(missing).fill(0), ...right];
  }

  const words = parseSide(clean);
  if (!words || words.length !== 8) return null;
  return words;
}

function hextetsToIpv4(hi: number, lo: number): string {
  return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

export function isPrivateIp(address: string): boolean {
  const normalized = address.toLowerCase().trim();
  const ipVersion = net.isIP(normalized);

  if (ipVersion === 4) {
    return isPrivateIpv4(normalized);
  }

  if (ipVersion === 6) {
    const words = parseIpv6Hextets(normalized);
    if (!words) return true;

    const isAllZerosPrefix =
      words[0] === 0 &&
      words[1] === 0 &&
      words[2] === 0 &&
      words[3] === 0 &&
      words[4] === 0;

    // Unspecified (::) and loopback (::1)
    if (isAllZerosPrefix && words[5] === 0 && words[6] === 0) {
      if (words[7] === 0 || words[7] === 1) return true;
    }

    // IPv4-mapped IPv6 (::ffff:0:0/96) and IPv4-compatible IPv6 (::/96)
    if (isAllZerosPrefix && (words[5] === 0xffff || words[5] === 0)) {
      return isPrivateIpv4(hextetsToIpv4(words[6], words[7]));
    }

    // Discard-only prefix (100::/64)
    if (
      words[0] === 0x0100 &&
      words[1] === 0 &&
      words[2] === 0 &&
      words[3] === 0
    ) {
      return true;
    }

    // Unique local (fc00::/7), link local (fe80::/10), deprecated site local (fec0::/10), multicast (ff00::/8)
    const first = words[0];
    if ((first & 0xfe00) === 0xfc00) return true;
    if ((first & 0xffc0) === 0xfe80) return true;
    if ((first & 0xffc0) === 0xfec0) return true;
    if ((first & 0xff00) === 0xff00) return true;

    return false;
  }

  return true;
}

/**
 * Validates that a URL uses `https://` and resolves only to public IP addresses,
 * returning the parsed URL and a pinned public IP for the outbound socket.
 */
async function assertSafePublicHttpsUrl(
  rawUrl: string
): Promise<ValidatedTarget> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new MediaValidationError("Invalid URL format.");
  }

  if (parsed.protocol !== "https:") {
    throw new MediaValidationError("Only https:// URLs are allowed.");
  }

  if (parsed.username || parsed.password) {
    throw new MediaValidationError(
      "URLs with embedded credentials are not allowed."
    );
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost")
  ) {
    throw new MediaValidationError("Localhost URLs are not allowed.");
  }

  const literalFamily = net.isIP(hostname);
  if (literalFamily === 4 || literalFamily === 6) {
    if (isPrivateIp(hostname)) {
      throw new MediaValidationError(
        "Private or loopback IP addresses are not allowed."
      );
    }
    return { url: parsed, pinnedIp: hostname, family: literalFamily };
  }

  let resolved: Array<{ address: string; family?: number }>;
  try {
    resolved = await lookup(hostname, { all: true });
  } catch {
    throw new MediaFetchError(`Could not resolve hostname "${hostname}".`);
  }

  if (resolved.length === 0) {
    throw new MediaFetchError(
      `Hostname "${hostname}" did not resolve to any address.`
    );
  }

  for (const entry of resolved) {
    if (isPrivateIp(entry.address)) {
      throw new MediaValidationError(
        "Target URL resolves to a private, loopback, or link local IP address."
      );
    }
  }

  const primary = resolved[0];
  const detectedFamily = net.isIP(primary.address);
  if (detectedFamily !== 4 && detectedFamily !== 6) {
    throw new MediaFetchError(
      `Resolved address "${primary.address}" is not a valid IP.`
    );
  }

  return {
    url: parsed,
    pinnedIp: primary.address,
    family: detectedFamily,
  };
}

interface PinnedResponse {
  status: number;
  location: string | null;
  buffer: Buffer;
}

/**
 * Issues an HTTPS GET request pinned to the validated IP address while keeping
 * `servername` set to the original hostname for TLS SNI and certificate validation.
 */
function requestPinnedHttps(
  target: ValidatedTarget,
  timeoutMs: number
): Promise<PinnedResponse> {
  return new Promise((resolve, reject) => {
    const hostname = target.url.hostname.replace(/^\[|\]$/g, "");
    const port = target.url.port ? Number.parseInt(target.url.port, 10) : 443;
    let settled = false;

    const finishError = (err: Error) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    const req = https.request(
      {
        protocol: "https:",
        hostname,
        port,
        path: `${target.url.pathname}${target.url.search}`,
        method: "GET",
        servername: net.isIP(hostname) === 0 ? hostname : undefined,
        headers: {
          Host: target.url.host,
          Accept:
            "image/avif,image/webp,image/png,image/jpeg,image/svg+xml,*/*;q=0.8",
        },
        lookup: (_host, opts, cb) => {
          const callback = typeof opts === "function" ? opts : cb;
          const wantAll =
            typeof opts === "object" &&
            opts !== null &&
            "all" in opts &&
            Boolean(opts.all);

          if (wantAll) {
            (
              callback as (
                err: null,
                addresses: Array<{ address: string; family: number }>
              ) => void
            )(null, [{ address: target.pinnedIp, family: target.family }]);
          } else {
            (
              callback as (err: null, address: string, family: number) => void
            )(null, target.pinnedIp, target.family);
          }
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const locationHeader = res.headers.location;
        const location = Array.isArray(locationHeader)
          ? locationHeader[0] ?? null
          : locationHeader ?? null;

        if (status >= 300 && status < 400) {
          res.resume();
          if (!settled) {
            settled = true;
            resolve({ status, location, buffer: Buffer.alloc(0) });
          }
          return;
        }

        const contentLengthHeader = res.headers["content-length"];
        if (contentLengthHeader) {
          const rawLen = Array.isArray(contentLengthHeader)
            ? contentLengthHeader[0]
            : contentLengthHeader;
          const contentLength = Number.parseInt(rawLen, 10);
          if (!Number.isNaN(contentLength) && contentLength > MAX_MEDIA_BYTES) {
            res.destroy();
            req.destroy();
            finishError(new MediaPayloadTooLargeError());
            return;
          }
        }

        const chunks: Buffer[] = [];
        let totalBytes = 0;

        res.on("data", (chunk: Buffer | Uint8Array | string) => {
          const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          totalBytes += buf.byteLength;
          if (totalBytes > MAX_MEDIA_BYTES) {
            res.destroy();
            req.destroy();
            finishError(new MediaPayloadTooLargeError());
            return;
          }
          chunks.push(buf);
        });

        res.on("end", () => {
          if (settled) return;
          settled = true;
          resolve({
            status,
            location,
            buffer: Buffer.concat(chunks, totalBytes),
          });
        });

        res.on("error", (err) => {
          finishError(
            new MediaFetchError(`Failed to read remote image: ${err.message}`)
          );
        });
      }
    );

    req.setTimeout(Math.max(1, timeoutMs), () => {
      req.destroy(new Error("Request timed out"));
    });

    req.on("error", (err) => {
      finishError(
        new MediaFetchError(`Failed to fetch remote image: ${err.message}`)
      );
    });

    req.end();
  });
}

/**
 * Fetches an external `https://` image safely, validating every redirect hop
 * and pinning each hop to its validated IP within a shared timeout.
 */
export async function fetchSafeRemoteImage(rawUrl: string): Promise<{
  buffer: Buffer;
  filenameHint: string;
}> {
  const deadline = Date.now() + FETCH_TIMEOUT_MS;
  let target = await assertSafePublicHttpsUrl(rawUrl);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      throw new MediaFetchError(
        "Failed to fetch remote image: Request timed out."
      );
    }

    const response = await requestPinnedHttps(target, remainingMs);

    if (response.status >= 300 && response.status < 400) {
      if (!response.location) {
        throw new MediaFetchError(
          "Remote server returned a redirect without a Location header."
        );
      }
      if (hop === MAX_REDIRECTS) {
        throw new MediaFetchError(
          "Too many redirects while fetching remote image."
        );
      }
      const nextUrl = new URL(response.location, target.url).toString();
      target = await assertSafePublicHttpsUrl(nextUrl);
      continue;
    }

    if (response.status < 200 || response.status >= 300) {
      throw new MediaFetchError(
        `Remote server responded with HTTP ${response.status}.`
      );
    }

    if (response.buffer.byteLength === 0) {
      throw new MediaFetchError("Remote server returned an empty response body.");
    }

    const pathSegment =
      target.url.pathname.split("/").filter(Boolean).pop() ?? "";
    return {
      buffer: response.buffer,
      filenameHint: pathSegment,
    };
  }

  throw new MediaFetchError("Failed to fetch remote image.");
}
