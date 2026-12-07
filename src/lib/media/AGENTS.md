# Media Library & Cloudinary Conventions (`src/lib/media/`)

This area implements server proxied image validation, Cloudinary upload/deletion, and safe public rendering for `MediaAsset` records.

## Conventions

- **Server SDK (`cloudinary` v2)**: Keep `CLOUDINARY_API_SECRET` strictly on the server. Configure lazily per call via `getCloudinaryConfig()` so builds and `GET /api/admin/media` work without credentials, returning `503` on upload/import/delete when missing.
- **Validation before storage**: Inspect raster magic bytes (`JPEG`, `PNG`, `WebP`, `AVIF`) and sanitize `SVG` (`<script>`, `<foreignObject>`, `<iframe>`, `<embed>`, `<object>`, `on*`, `javascript:`) before uploading to Cloudinary. Never trust client `file.type`.
- **Unique `publicId`**: Always upload with `weezard/<folder>/<slug>-<shortId>` (`overwrite: false`, `resource_type: "image"`). `PATCH` updates `folder` in PostgreSQL only and never mutates `publicId`.
- **Safe deletion**: Count references across `Service.heroImageId`, `BlogPost.coverImageId`, `PortfolioItem.thumbnailId`, and `PortfolioMedia.mediaAssetId` before deleting the DB row (`409` if in use), then destroy the Cloudinary asset (skipping `/seed-assets/...` records).
- **Public rendering (`next-cloudinary@^6`)**: Use `CldImage` with automatic format/quality optimization (`f_auto`, `q_auto`) for `res.cloudinary.com` raster URLs, and fall back to `next/image` or `<img>` for `/seed-assets/...`, `SVG`, or missing `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.
- **Agent skills**: Follow `.agents/skills/cloudinary-next/SKILL.md`, `.agents/skills/cloudinary-transformations/SKILL.md`, and `.agents/skills/prisma-client-api/SKILL.md`.
