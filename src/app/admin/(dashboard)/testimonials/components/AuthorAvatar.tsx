"use client";

/**
 * @fileoverview Circular testimonial author avatar rendered via `SafeMediaImage`
 * with an uppercase initials fallback when `authorAvatarUrl` is null or unsafe.
 */

import SafeMediaImage from "@/components/media/SafeMediaImage";
import { getAuthorInitials, isPreviewableImageUrl } from "./types";

export interface AuthorAvatarProps {
  authorName: string;
  avatarUrl: string | null | undefined;
  sizeClassName?: string;
  sizes?: string;
}

export default function AuthorAvatar({
  authorName,
  avatarUrl,
  sizeClassName = "h-10 w-10 text-xs",
  sizes = "40px",
}: AuthorAvatarProps) {
  const hasValidAvatar = isPreviewableImageUrl(avatarUrl);
  const initials = getAuthorInitials(authorName);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-solid border-slate-200 bg-slate-100 font-dm-sans font-bold text-navy ${sizeClassName}`}
    >
      {hasValidAvatar && avatarUrl ? (
        <SafeMediaImage
          asset={{
            secureUrl: avatarUrl,
            altText: authorName ? `${authorName} avatar` : "Author avatar",
          }}
          alt={authorName ? `${authorName} avatar` : "Author avatar"}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
