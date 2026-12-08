"use client";

/**
 * @fileoverview Custom hook encapsulating form state, auto-slug, read-time estimation,
 * 5-block editing, MediaPicker targeting, validation, and API mutations for `BlogEditorForm`.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { estimateBlogReadTimeMinutes } from "@/lib/cms/blog-read-time";
import {
  DEFAULT_BLOG_AUTHOR_NAME,
  type BlogContentBlockDto,
  type BlogCoverImageDto,
  type BlogPostDetailDto,
  type BlogPublishStatusDto,
} from "@/lib/validation/blog";
import type { MediaAssetDto } from "../../media/types";
import {
  deleteBlogPostRequest,
  parseBlogTagsInput,
  saveBlogPostRequest,
  suggestBlogSlug,
  validateBlogEditorForm,
} from "./blog-editor-validation";
import {
  createEmptyBlogBlock,
  toDateTimeLocalValue,
  type BlogBlockType,
  type BlogMediaPickerTarget,
} from "./types";

export interface UseBlogEditorStateArgs {
  mode: "create" | "edit";
  initialPost?: BlogPostDetailDto;
  defaultAuthorName?: string;
}

export function useBlogEditorState({
  mode,
  initialPost,
  defaultAuthorName = DEFAULT_BLOG_AUTHOR_NAME,
}: UseBlogEditorStateArgs) {
  const router = useRouter();

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [category, setCategory] = useState(initialPost?.category ?? "");
  const [tags, setTags] = useState<string[]>(initialPost?.tags ?? []);
  const [isFeatured, setIsFeatured] = useState(initialPost?.isFeatured ?? false);
  const [blocks, setBlocks] = useState<BlogContentBlockDto[]>(() =>
    initialPost?.content.blocks.length
      ? initialPost.content.blocks
      : [{ type: "paragraph", text: "" }]
  );
  const [readTimeMinutes, setReadTimeMinutes] = useState<number>(() =>
    initialPost?.readTimeMinutes ?? estimateBlogReadTimeMinutes(blocks)
  );
  const [readTimeTouched, setReadTimeTouched] = useState(mode === "edit");
  const [status, setStatus] = useState<BlogPublishStatusDto>(
    initialPost?.status ?? "DRAFT"
  );
  const [publishedAtInput, setPublishedAtInput] = useState<string>(() =>
    toDateTimeLocalValue(initialPost?.publishedAt)
  );
  const [authorName, setAuthorName] = useState(
    initialPost?.content.authorName ?? defaultAuthorName
  );
  const [authorRole, setAuthorRole] = useState(
    initialPost?.content.authorRole ?? ""
  );
  const [dateDisplay, setDateDisplay] = useState(
    initialPost?.content.dateDisplay ?? ""
  );
  const [seoTitle, setSeoTitle] = useState(initialPost?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialPost?.seoDescription ?? ""
  );
  const [coverImageId, setCoverImageId] = useState<string | null>(
    initialPost?.coverImageId ?? null
  );
  const [coverImagePreview, setCoverImagePreview] =
    useState<BlogCoverImageDto | null>(initialPost?.coverImage ?? null);

  const [isDirty, setIsDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] =
    useState<BlogMediaPickerTarget | null>(null);

  function markDirty() {
    setIsDirty(true);
    setStatusMessage(null);
  }

  function clearFieldError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    markDirty();
    clearFieldError("title");
    if (mode === "create" && !slugTouched) {
      setSlug(suggestBlogSlug(nextTitle));
      clearFieldError("slug");
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true);
    setSlug(nextSlug);
    markDirty();
    clearFieldError("slug");
  }

  function applyBlocksUpdate(nextBlocks: BlogContentBlockDto[]) {
    setBlocks(nextBlocks);
    markDirty();
    clearFieldError("content.blocks");
    if (mode === "create" && !readTimeTouched) {
      setReadTimeMinutes(estimateBlogReadTimeMinutes(nextBlocks));
      clearFieldError("readTimeMinutes");
    }
  }

  function handleAddBlock(type: BlogBlockType) {
    applyBlocksUpdate([...blocks, createEmptyBlogBlock(type)]);
  }

  function handleUpdateBlock(index: number, nextBlock: BlogContentBlockDto) {
    const nextBlocks = blocks.map((block, idx) =>
      idx === index ? nextBlock : block
    );
    applyBlocksUpdate(nextBlocks);
    setFieldErrors((prev) => {
      const prefix = `content.blocks.${index}`;
      const hasMatch = Object.keys(prev).some(
        (key) => key === prefix || key.startsWith(`${prefix}.`)
      );
      if (!hasMatch) return prev;
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        if (key === prefix || key.startsWith(`${prefix}.`)) {
          delete next[key];
        }
      }
      return next;
    });
  }

  function handleMoveBlock(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;
    const nextBlocks = [...blocks];
    const [moved] = nextBlocks.splice(index, 1);
    nextBlocks.splice(targetIndex, 0, moved);
    applyBlocksUpdate(nextBlocks);
  }

  function handleRemoveBlock(index: number) {
    const nextBlocks = blocks.filter((_, idx) => idx !== index);
    applyBlocksUpdate(nextBlocks);
  }

  function handleReadTimeChange(nextMinutes: number) {
    setReadTimeTouched(true);
    setReadTimeMinutes(nextMinutes);
    markDirty();
    clearFieldError("readTimeMinutes");
  }

  function handleRecalculateReadTime() {
    const estimated = estimateBlogReadTimeMinutes(blocks);
    setReadTimeMinutes(estimated);
    setReadTimeTouched(false);
    markDirty();
    clearFieldError("readTimeMinutes");
    setStatusMessage(`Estimated read time updated to ${estimated} min.`);
  }

  function handleAddTagsFromInput(rawInput: string) {
    const next = parseBlogTagsInput(rawInput, tags);
    setTags(next);
    markDirty();
    clearFieldError("tags");
  }

  function handleRemoveTag(tagToRemove: string) {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
    markDirty();
  }

  function openCoverMediaPicker() {
    setMediaPickerTarget({ type: "cover" });
    setMediaPickerOpen(true);
  }

  function openBlockMediaPicker(index: number) {
    setMediaPickerTarget({ type: "block", index });
    setMediaPickerOpen(true);
  }

  function handleMediaPicked(asset: MediaAssetDto) {
    const target = mediaPickerTarget;
    setMediaPickerTarget(null);
    if (!target) return;

    if (target.type === "cover") {
      setCoverImageId(asset.id);
      setCoverImagePreview({
        id: asset.id,
        secureUrl: asset.secureUrl,
        altText: asset.altText,
        filename: asset.filename,
        mimeType: asset.mimeType,
        width: asset.width,
        height: asset.height,
      });
      clearFieldError("coverImageId");
      markDirty();
      return;
    }

    const currentBlock = blocks[target.index];
    if (currentBlock && currentBlock.type === "image") {
      handleUpdateBlock(target.index, {
        ...currentBlock,
        src: asset.secureUrl,
        alt: currentBlock.alt.trim()
          ? currentBlock.alt
          : asset.altText || asset.filename,
      });
    }
  }

  function handleClearCoverImage() {
    setCoverImageId(null);
    setCoverImagePreview(null);
    clearFieldError("coverImageId");
    markDirty();
  }

  async function handleSubmit(overrideStatus?: BlogPublishStatusDto) {
    const effectiveStatus = overrideStatus ?? status;
    setFormError(null);
    setStatusMessage(null);

    const validation = validateBlogEditorForm({
      mode,
      title,
      slug,
      excerpt,
      category,
      tags,
      isFeatured,
      readTimeMinutes,
      status: effectiveStatus,
      coverImageId,
      seoTitle,
      seoDescription,
      publishedAtInput,
      initialPublishedAt: initialPost?.publishedAt,
      authorName,
      authorRole,
      dateDisplay,
      blocks,
    });

    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      setFormError(
        "Please fix the highlighted validation issues before saving."
      );
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      const result = await saveBlogPostRequest(
        mode,
        initialPost?.id,
        validation.payload
      );

      if (!result.ok) {
        if (Object.keys(result.fieldErrors).length > 0) {
          setFieldErrors(result.fieldErrors);
        }
        setFormError(result.message);
        return;
      }

      if (mode === "create") {
        router.push(`/admin/blog/${result.item.id}`);
        router.refresh();
        return;
      }

      setTitle(result.item.title);
      setSlug(result.item.slug);
      setExcerpt(result.item.excerpt);
      setCategory(result.item.category);
      setTags(result.item.tags);
      setIsFeatured(result.item.isFeatured);
      setReadTimeMinutes(result.item.readTimeMinutes);
      setStatus(result.item.status);
      setPublishedAtInput(toDateTimeLocalValue(result.item.publishedAt));
      setCoverImageId(result.item.coverImageId);
      setCoverImagePreview(result.item.coverImage ?? null);
      setSeoTitle(result.item.seoTitle ?? "");
      setSeoDescription(result.item.seoDescription ?? "");
      setAuthorName(result.item.content.authorName);
      setAuthorRole(result.item.content.authorRole ?? "");
      setDateDisplay(result.item.content.dateDisplay ?? "");
      setBlocks(result.item.content.blocks);
      setIsDirty(false);
      setStatusMessage("Blog post changes saved.");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to save blog post."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeletePost() {
    if (mode !== "edit" || !initialPost) return;
    setIsDeleting(true);
    setFormError(null);
    try {
      await deleteBlogPostRequest(initialPost.id);
      router.push("/admin/blog");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to delete blog post."
      );
      setIsDeleting(false);
    }
  }

  return {
    title,
    slug,
    excerpt,
    category,
    tags,
    isFeatured,
    readTimeMinutes,
    status,
    publishedAtInput,
    authorName,
    authorRole,
    dateDisplay,
    seoTitle,
    seoDescription,
    coverImagePreview,
    blocks,
    isDirty,
    fieldErrors,
    formError,
    statusMessage,
    isSaving,
    confirmDelete,
    isDeleting,
    mediaPickerOpen,
    setMediaPickerOpen,
    setExcerpt: (value: string) => {
      setExcerpt(value);
      markDirty();
      clearFieldError("excerpt");
    },
    setCategory: (value: string) => {
      setCategory(value);
      markDirty();
      clearFieldError("category");
    },
    setIsFeatured: (value: boolean) => {
      setIsFeatured(value);
      markDirty();
    },
    setStatus: (value: BlogPublishStatusDto) => {
      setStatus(value);
      markDirty();
    },
    setPublishedAtInput: (value: string) => {
      setPublishedAtInput(value);
      markDirty();
      clearFieldError("publishedAt");
    },
    setAuthorName: (value: string) => {
      setAuthorName(value);
      markDirty();
      clearFieldError("content.authorName");
    },
    setAuthorRole: (value: string) => {
      setAuthorRole(value);
      markDirty();
      clearFieldError("content.authorRole");
    },
    setDateDisplay: (value: string) => {
      setDateDisplay(value);
      markDirty();
      clearFieldError("content.dateDisplay");
    },
    setSeoTitle: (value: string) => {
      setSeoTitle(value);
      markDirty();
      clearFieldError("seoTitle");
    },
    setSeoDescription: (value: string) => {
      setSeoDescription(value);
      markDirty();
      clearFieldError("seoDescription");
    },
    setConfirmDelete,
    handleTitleChange,
    handleSlugChange,
    handleAddBlock,
    handleUpdateBlock,
    handleMoveBlock,
    handleRemoveBlock,
    handleReadTimeChange,
    handleRecalculateReadTime,
    handleAddTagsFromInput,
    handleRemoveTag,
    openCoverMediaPicker,
    openBlockMediaPicker,
    handleMediaPicked,
    handleClearCoverImage,
    handleSubmit,
    handleDeletePost,
  };
}
