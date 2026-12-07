import { describe, expect, it } from "vitest";
import { MediaPayloadTooLargeError, MediaValidationError } from "./errors";
import {
  MAX_MEDIA_BYTES,
  detectImageMimeType,
  inspectAndPrepareImage,
  sanitizeSvgBuffer,
} from "./inspect";

describe("inspect image bytes and SVG sanitization", () => {
  it("detects JPEG, PNG, WebP, AVIF, and SVG from magic bytes (AC-1)", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const webp = Buffer.from("RIFF\x00\x00\x00\x00WEBP", "latin1");
    const avif = Buffer.from("\x00\x00\x00\x1cftypavif\x00\x00\x00\x00", "latin1");
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><circle r="5"/></svg>');

    expect(detectImageMimeType(jpeg)).toBe("image/jpeg");
    expect(detectImageMimeType(png)).toBe("image/png");
    expect(detectImageMimeType(webp)).toBe("image/webp");
    expect(detectImageMimeType(avif)).toBe("image/avif");
    expect(detectImageMimeType(svg)).toBe("image/svg+xml");
  });

  it("rejects empty files, spoofed executables, and files over 10 MB (AC-1)", () => {
    expect(() => detectImageMimeType(Buffer.alloc(0))).toThrow(
      MediaValidationError
    );
    expect(() =>
      detectImageMimeType(Buffer.from("MZ\x90\x00not-an-image", "latin1"))
    ).toThrow(MediaValidationError);
    expect(() =>
      detectImageMimeType(Buffer.alloc(MAX_MEDIA_BYTES + 1, 0xff))
    ).toThrow(MediaPayloadTooLargeError);
  });

  it("strips script, foreignObject, iframe, event handlers, and javascript: URIs from SVGs (AC-1, AC-2)", () => {
    const dirtySvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)">
        <script>alert('xss')</script>
        <foreignObject><div>bad</div></foreignObject>
        <iframe src="https://evil.test"></iframe>
        <a href="javascript:alert(2)"><rect width="10" height="10" onclick="evil()"/></a>
      </svg>`
    );

    const { mimeType, buffer } = inspectAndPrepareImage(dirtySvg);
    const cleaned = buffer.toString("utf8");

    expect(mimeType).toBe("image/svg+xml");
    expect(cleaned).not.toMatch(/<script/i);
    expect(cleaned).not.toMatch(/<foreignObject/i);
    expect(cleaned).not.toMatch(/<iframe/i);
    expect(cleaned).not.toMatch(/\sonload=/i);
    expect(cleaned).not.toMatch(/\sonclick=/i);
    expect(cleaned).not.toMatch(/javascript:/i);
    expect(cleaned).toContain("<rect");
  });

  it("rejects malformed SVG documents without an <svg root (AC-1)", () => {
    expect(() => sanitizeSvgBuffer(Buffer.from("<div>not svg</div>"))).toThrow(
      MediaValidationError
    );
  });

  it("blocks nested tag smuggling, unspaced event handlers, entity javascript: URIs, and animate href mutations (AC-1, AC-2)", () => {
    const bypassedSvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg">
        <scr<script></script>ipt>alert(1)</script>
        <embed src="https://evil.test/x.swf"/>
        <object data="data:text/html,<script>alert(1)</script>"></object>
        <rect id="x"onload="alert(2)" width="10" height="10"/>
        <a href="&#106;avascript:alert(3)" xlink:href="vbscript:msgbox(1)">
          <animate attributeName="href" to="javascript:alert(4)"/>
          <set attributeName="href" to="javascript:alert(5)"/>
        </a>
      </svg>`
    );

    const cleaned = sanitizeSvgBuffer(bypassedSvg).toString("utf8");
    expect(cleaned).not.toMatch(/<script/i);
    expect(cleaned).not.toMatch(/<embed/i);
    expect(cleaned).not.toMatch(/<object/i);
    expect(cleaned).not.toMatch(/<animate/i);
    expect(cleaned).not.toMatch(/<set/i);
    expect(cleaned).not.toMatch(/onload=/i);
    expect(cleaned).not.toMatch(/&#106;avascript:/i);
    expect(cleaned).not.toMatch(/vbscript:/i);
    expect(cleaned).toContain("<rect");
  });

  it("detects AVIF via compatible brands when major brand is mif1 (AC-1)", () => {
    const mif1Avif = Buffer.from(
      "\x00\x00\x00\x1cftypmif1\x00\x00\x00\x00mif1avif",
      "latin1"
    );
    expect(detectImageMimeType(mif1Avif)).toBe("image/avif");
  });
});
