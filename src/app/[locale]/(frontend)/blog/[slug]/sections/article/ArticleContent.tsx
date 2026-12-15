/**
 * ArticleContent Component
 *
 * Renders the main reading article body for the single blog post:
 * - Optional featured cover banner via SafeMediaImage (omitted when coverImageUrl is null)
 * - Structured 5-block renderer (paragraph, heading h2/h3 with TOC IDs, ordered/unordered list, image, quote)
 * - Dynamic tags row (omitted when empty)
 * - Social media share buttons
 */

import React from "react";
import { FaTwitter, FaFacebookF, FaLinkedinIn, FaInstagram } from "react-icons/fa";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { extractBlogToc } from "@/lib/cms/blog-toc";
import type { PublicBlogPostResult } from "@/lib/cms/public-readers";
import { blogContentBlockSchema } from "@/lib/validation/cms";

interface ArticleContentProps {
  post: PublicBlogPostResult;
}

export default function ArticleContent({ post }: ArticleContentProps) {
  const tocItems = extractBlogToc(post.content.blocks);
  let headingIndex = 0;

  return (
    <article className="w-full">
      {/* Featured Cover Banner (rendered only when coverImageUrl is non-null) */}
      {post.coverImageUrl && (
        <div className="relative w-full aspect-[950/460] rounded-[20px] overflow-hidden shadow-[0_12px_40px_rgba(20,40,90,0.06)] border border-[#EEF2F6] mb-8 bg-[#0B1536]">
          <SafeMediaImage
            asset={{
              secureUrl: post.coverImageUrl,
              altText: post.title,
            }}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover object-center"
          />
        </div>
      )}

      {/* Structured Article Blocks */}
      <div className="space-y-6">
        {post.content.blocks.map((rawBlock, index) => {
          const parsed = blogContentBlockSchema.safeParse(rawBlock);
          if (!parsed.success) {
            return null;
          }

          const block = parsed.data;

          switch (block.type) {
            case "paragraph":
              return (
                <p
                  key={index}
                  className="text-[#475569] text-[15px] sm:text-[16px] leading-[1.8] font-manrope"
                >
                  {block.text}
                </p>
              );

            case "heading": {
              const matchedToc = tocItems[headingIndex];
              headingIndex += 1;
              const headingId = matchedToc?.id ?? `section-${index}`;

              if (block.level === 3) {
                return (
                  <h3
                    key={index}
                    id={headingId}
                    className="scroll-mt-28 pt-2 text-[20px] leading-[28px] lg:text-[24px] lg:leading-[34px] font-bold text-navy font-dm-sans"
                  >
                    {block.text}
                  </h3>
                );
              }

              return (
                <h2
                  key={index}
                  id={headingId}
                  className="scroll-mt-28 pt-3 text-[24px] leading-[32px] lg:text-[32px] lg:leading-[45px] font-bold text-navy font-dm-sans"
                >
                  {block.text}
                </h2>
              );
            }

            case "list":
              if (block.ordered) {
                return (
                  <ol
                    key={index}
                    className="list-decimal pl-6 space-y-2 text-[#475569] text-[15px] sm:text-[16px] leading-[1.8] font-manrope"
                  >
                    {block.items.map((item, itemIdx) => (
                      <li key={itemIdx}>{item}</li>
                    ))}
                  </ol>
                );
              }

              return (
                <ul
                  key={index}
                  className="list-disc pl-6 space-y-2 text-[#475569] text-[15px] sm:text-[16px] leading-[1.8] font-manrope"
                >
                  {block.items.map((item, itemIdx) => (
                    <li key={itemIdx}>{item}</li>
                  ))}
                </ul>
              );

            case "image":
              return (
                <figure key={index} className="my-8 space-y-3">
                  <div className="relative w-full aspect-[16/9] rounded-[18px] overflow-hidden border border-[#EEF2F6] shadow-[0_8px_24px_rgba(20,40,90,0.04)] bg-[#F8FAFC]">
                    <SafeMediaImage
                      asset={{
                        secureUrl: block.src,
                        altText: block.alt || post.title,
                      }}
                      alt={block.alt || post.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 900px"
                      className="object-cover object-center"
                    />
                  </div>
                  {block.caption && (
                    <figcaption className="text-[13px] sm:text-[14px] text-[#64748B] font-manrope text-center">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );

            case "quote":
              return (
                <blockquote
                  key={index}
                  className="my-8 rounded-r-[16px] border-l-4 border-[#305CD8] bg-[#F4F7FE] px-6 py-5 space-y-2"
                >
                  <p className="text-navy text-[16px] sm:text-[18px] leading-[1.7] font-dm-sans font-medium italic">
                    &ldquo;{block.text}&rdquo;
                  </p>
                  {block.author && (
                    <cite className="block not-italic text-[13px] sm:text-[14px] font-semibold text-[#305CD8] font-manrope">
                      — {block.author}
                    </cite>
                  )}
                </blockquote>
              );

            default:
              return null;
          }
        })}
      </div>

      {/* Horizontal Divider */}
      <div className="border-t border-[#EEF2F6] my-8" />

      {/* Tags and Social Share Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2">
        {/* Left: Tags (omitted when empty) */}
        {post.tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-bold text-navy font-dm-sans mr-1">
              Tags:
            </span>
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-[6px] bg-[#F1F5F9] text-[#64748B] text-[13px] font-medium font-manrope hover:bg-[#E2E8F0] transition-colors"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : (
          <div />
        )}

        {/* Right: Share Icons */}
        <div className="flex items-center gap-3">
          <span className="text-[14px] font-bold text-navy font-dm-sans">
            Share:
          </span>
          <div className="flex items-center gap-2.5">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on Twitter"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#305CD8] hover:bg-[#305CD8] hover:text-white transition-all duration-200"
            >
              <FaTwitter className="w-4 h-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on Facebook"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#305CD8] hover:bg-[#305CD8] hover:text-white transition-all duration-200"
            >
              <FaFacebookF className="w-4 h-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#305CD8] hover:bg-[#305CD8] hover:text-white transition-all duration-200"
            >
              <FaLinkedinIn className="w-4 h-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on Instagram"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#305CD8] hover:bg-[#305CD8] hover:text-white transition-all duration-200"
            >
              <FaInstagram className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

