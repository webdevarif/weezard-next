/**
 * @fileoverview Server side image inspection (magic bytes, size limit, and SVG sanitization).
 * Never trusts client provided MIME types.
 */

import { MediaPayloadTooLargeError, MediaValidationError } from "./errors";

export const MAX_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
] as const;

export type SupportedImageMime = (typeof SUPPORTED_IMAGE_MIMES)[number];

/**
 * Checks whether a buffer looks like an AVIF ISO Base Media File (`ftyp` box).
 */
function isAvifBuffer(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  if (buffer.toString("ascii", 4, 8) !== "ftyp") return false;

  const majorBrand = buffer.toString("ascii", 8, 12);
  if (majorBrand === "avif" || majorBrand === "avis") return true;

  // Check compatible brands list starting at byte 16 within the ftyp box
  const boxSize = Math.min(buffer.readUInt32BE(0), buffer.length, 64);
  for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
    const brand = buffer.toString("ascii", offset, offset + 4);
    if (brand === "avif" || brand === "avis") return true;
  }

  return false;
}

/**
 * Checks whether a buffer is an SVG XML document.
 */
function isSvgBuffer(buffer: Buffer): boolean {
  const sample = buffer
    .subarray(0, 2048)
    .toString("utf8")
    .replace(/^\uFEFF/, "")
    .trimStart();

  if (!sample.startsWith("<")) return false;

  // Strip optional XML prolog, comments, and DOCTYPE before checking for <svg
  const stripped = sample
    .replace(/^<\?xml[\s\S]*?\?>\s*/i, "")
    .replace(/^(?:<!--[\s\S]*?-->\s*)+/g, "")
    .replace(/^<!DOCTYPE\s+svg[^>]*>\s*/i, "")
    .replace(/^(?:<!--[\s\S]*?-->\s*)+/g, "");

  return /^<svg(?:\s|>|\/)/i.test(stripped);
}

/**
 * Detects an allowed image MIME type from raw file bytes.
 */
export function detectImageMimeType(buffer: Buffer): SupportedImageMime {
  if (buffer.length === 0) {
    throw new MediaValidationError("Uploaded file is empty.");
  }

  if (buffer.length > MAX_MEDIA_BYTES) {
    throw new MediaPayloadTooLargeError();
  }

  // JPEG: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ....ftypavif / compatible brand
  if (isAvifBuffer(buffer)) {
    return "image/avif";
  }

  // SVG: XML/text starting with <svg
  if (isSvgBuffer(buffer)) {
    return "image/svg+xml";
  }

  throw new MediaValidationError(
    "Unsupported or invalid image file. Allowed formats: JPEG, PNG, WebP, AVIF, and SVG."
  );
}

const DANGEROUS_SVG_TAGS = [
  "script",
  "foreignObject",
  "iframe",
  "embed",
  "object",
  "applet",
  "frame",
  "frameset",
  "meta",
  "link",
  "base",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "audio",
  "video",
  "canvas",
  "handler",
  "listener",
  "set",
  "animate",
  "animateMotion",
  "animateTransform",
  "animateColor",
];

const URI_ATTRS = new Set([
  "href",
  "xlink:href",
  "src",
  "action",
  "formaction",
  "poster",
  "data",
]);

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#([0-9]+);?/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&colon;/gi, ":")
    .replace(/&tab;/gi, "\t")
    .replace(/&newline;/gi, "\n")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, "&");
}

function isSafeSvgUri(rawValue: string): boolean {
  const decoded = decodeXmlEntities(rawValue)
    .replace(/[\s\u0000-\u001f\u007f]+/g, "")
    .toLowerCase();

  if (!decoded || decoded.startsWith("#")) return true;
  if (decoded.startsWith("https://") || decoded.startsWith("http://")) {
    return true;
  }
  if (/^data:image\/(?:png|jpeg|jpg|webp|avif|gif);base64,/i.test(decoded)) {
    return true;
  }
  return false;
}

function sanitizeTagAttributes(rawAttrs: string): string {
  const kept: string[] = [];
  let i = 0;
  const len = rawAttrs.length;

  while (i < len) {
    while (i < len && /\s/.test(rawAttrs[i])) i++;
    if (i >= len) break;

    if (rawAttrs[i] === "/") {
      i++;
      continue;
    }

    const nameStart = i;
    while (i < len && !/[\s=/>]/.test(rawAttrs[i])) i++;
    const name = rawAttrs.slice(nameStart, i);
    if (!name) {
      i++;
      continue;
    }

    while (i < len && /\s/.test(rawAttrs[i])) i++;

    let rawValue: string | null = null;
    if (i < len && rawAttrs[i] === "=") {
      i++;
      while (i < len && /\s/.test(rawAttrs[i])) i++;
      if (i < len && (rawAttrs[i] === '"' || rawAttrs[i] === "'")) {
        const quote = rawAttrs[i++];
        const valStart = i;
        while (i < len && rawAttrs[i] !== quote) i++;
        rawValue = rawAttrs.slice(valStart, i);
        if (i < len && rawAttrs[i] === quote) i++;
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(rawAttrs[i])) i++;
        rawValue = rawAttrs.slice(valStart, i);
      }
    }

    const lowerName = name.toLowerCase();
    // Strip all inline event handlers regardless of spacing
    if (lowerName.startsWith("on")) {
      continue;
    }

    if (rawValue !== null && URI_ATTRS.has(lowerName)) {
      const safeVal = isSafeSvgUri(rawValue) ? rawValue : "#";
      kept.push(`${name}="${safeVal.replace(/"/g, "&quot;")}"`);
      continue;
    }

    if (rawValue !== null && lowerName === "style") {
      const decodedStyle = decodeXmlEntities(rawValue).toLowerCase();
      if (
        decodedStyle.includes("javascript:") ||
        decodedStyle.includes("vbscript:") ||
        decodedStyle.includes("expression(") ||
        decodedStyle.includes("-moz-binding")
      ) {
        continue;
      }
    }

    if (rawValue === null) {
      kept.push(name);
    } else {
      kept.push(`${name}="${rawValue.replace(/"/g, "&quot;")}"`);
    }
  }

  return kept.length > 0 ? ` ${kept.join(" ")}` : "";
}

/**
 * Strips dangerous elements, inline event handlers, and unsafe URIs from an SVG buffer
 * using fixed-point tag removal and an attribute scanner with XML entity decoding.
 */
export function sanitizeSvgBuffer(buffer: Buffer): Buffer {
  let svg = buffer.toString("utf8").replace(/^\uFEFF/, "");

  // Fixed-point loop defeats nested tag smuggling like <scr<script></script>ipt>
  const pairedPattern = new RegExp(
    `<(?:${DANGEROUS_SVG_TAGS.join("|")})\\b[^>]*>[\\s\\S]*?<\\/(?:${DANGEROUS_SVG_TAGS.join("|")})\\s*>`,
    "gi"
  );
  const selfClosingPattern = new RegExp(
    `<(?:${DANGEROUS_SVG_TAGS.join("|")})\\b[^>]*\\/?>`,
    "gi"
  );

  let previous: string;
  do {
    previous = svg;
    svg = svg
      .replace(/<!DOCTYPE[\s\S]*?(?:\[[\s\S]*?\]\s*)?>/gi, "")
      .replace(/<!ENTITY[\s\S]*?>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(pairedPattern, "")
      .replace(selfClosingPattern, "");
  } while (svg !== previous);

  // Scan every opening tag's attributes without relying on leading whitespace
  svg = svg.replace(
    /<([a-zA-Z][a-zA-Z0-9:_-]*)(\s+(?:"[^"]*"|'[^']*'|[^>"'])*)?\s*(\/?)>/g,
    (_full, tagName: string, rawAttrs: string | undefined, selfClose: string) => {
      const sanitizedAttrs = rawAttrs ? sanitizeTagAttributes(rawAttrs) : "";
      return `<${tagName}${sanitizedAttrs}${selfClose ? " /" : ""}>`;
    }
  );

  if (!/<svg(?:\s|>|\/)/i.test(svg)) {
    throw new MediaValidationError("Invalid SVG document.");
  }

  return Buffer.from(svg, "utf8");
}

/**
 * Inspects and (when SVG) sanitizes a raw image buffer before uploading.
 */
export function inspectAndPrepareImage(buffer: Buffer): {
  mimeType: SupportedImageMime;
  buffer: Buffer;
} {
  const mimeType = detectImageMimeType(buffer);
  if (mimeType === "image/svg+xml") {
    return {
      mimeType,
      buffer: sanitizeSvgBuffer(buffer),
    };
  }
  return { mimeType, buffer };
}
