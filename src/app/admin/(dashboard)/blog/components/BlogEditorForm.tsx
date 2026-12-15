"use client";

/**
 * @fileoverview Full Blog Post Editor form for `/admin/blog/new` and `/admin/blog/[id]`.
 * Coordinates article metadata, cover image `MediaPicker` (`defaultFolder="blog"`),
 * SEO fields, read time estimation, and the 5-block structured content editor.
 */

import type { BlogPostDetailDto } from "@/lib/validation/blog";
import MediaPicker from "../../components/MediaPicker";
import BlogBlocksEditor from "./BlogBlocksEditor";
import BlogEditorHeader from "./BlogEditorHeader";
import BlogMetadataFields from "./BlogMetadataFields";
import {
  BlogDeleteDangerZone,
  BlogSeoMediaFields,
} from "./BlogSeoMediaFields";
import { useBlogEditorState } from "./useBlogEditorState";

export interface BlogEditorFormProps {
  mode: "create" | "edit";
  categories: string[];
  initialPost?: BlogPostDetailDto;
  defaultAuthorName?: string;
  isCloudinaryConfigured?: boolean;
}

export default function BlogEditorForm({
  mode,
  categories,
  initialPost,
  defaultAuthorName,
  isCloudinaryConfigured = true,
}: BlogEditorFormProps) {
  const state = useBlogEditorState({
    mode,
    initialPost,
    defaultAuthorName,
  });

  return (
    <div className="space-y-6 pb-12">
      <BlogEditorHeader
        mode={mode}
        postTitle={initialPost?.title}
        postSlug={initialPost?.slug}
        initialStatus={initialPost?.status}
        currentStatus={state.status}
        isDirty={state.isDirty}
        isSaving={state.isSaving}
        isDeleting={state.isDeleting}
        isCloudinaryConfigured={isCloudinaryConfigured}
        formError={state.formError}
        statusMessage={state.statusMessage}
        onSaveDraft={() => void state.handleSubmit("DRAFT")}
        onSavePrimary={() =>
          void state.handleSubmit(
            state.status === "DRAFT" ? "PUBLISHED" : state.status
          )
        }
      />

      <BlogMetadataFields
        title={state.title}
        slug={state.slug}
        excerpt={state.excerpt}
        category={state.category}
        categories={categories}
        tags={state.tags}
        isFeatured={state.isFeatured}
        readTimeMinutes={state.readTimeMinutes}
        status={state.status}
        publishedAtInput={state.publishedAtInput}
        authorName={state.authorName}
        authorRole={state.authorRole}
        dateDisplay={state.dateDisplay}
        fieldErrors={state.fieldErrors}
        onTitleChange={state.handleTitleChange}
        onSlugChange={state.handleSlugChange}
        onExcerptChange={state.setExcerpt}
        onCategoryChange={state.setCategory}
        onAddTags={state.handleAddTagsFromInput}
        onRemoveTag={state.handleRemoveTag}
        onFeaturedChange={state.setIsFeatured}
        onReadTimeChange={state.handleReadTimeChange}
        onRecalculateReadTime={state.handleRecalculateReadTime}
        onStatusChange={state.setStatus}
        onPublishedAtChange={state.setPublishedAtInput}
        onAuthorNameChange={state.setAuthorName}
        onAuthorRoleChange={state.setAuthorRole}
        onDateDisplayChange={state.setDateDisplay}
      />

      <BlogSeoMediaFields
        title={state.title}
        coverImage={state.coverImagePreview}
        seoTitle={state.seoTitle}
        seoDescription={state.seoDescription}
        fieldErrors={state.fieldErrors}
        onPickCoverImage={state.openCoverMediaPicker}
        onClearCoverImage={state.handleClearCoverImage}
        onSeoChange={(field, val) => {
          if (field === "seoTitle") state.setSeoTitle(val);
          else state.setSeoDescription(val);
        }}
      />

      <BlogBlocksEditor
        blocks={state.blocks}
        fieldErrors={state.fieldErrors}
        onAddBlock={state.handleAddBlock}
        onUpdateBlock={state.handleUpdateBlock}
        onMoveBlock={state.handleMoveBlock}
        onRemoveBlock={state.handleRemoveBlock}
        onPickBlockImage={state.openBlockMediaPicker}
      />

      {mode === "edit" && (
        <BlogDeleteDangerZone
          confirmDelete={state.confirmDelete}
          isDeleting={state.isDeleting}
          onRequestDelete={() => state.setConfirmDelete(true)}
          onCancelDelete={() => state.setConfirmDelete(false)}
          onConfirmDelete={() => void state.handleDeletePost()}
        />
      )}

      <MediaPicker
        open={state.mediaPickerOpen}
        onOpenChange={state.setMediaPickerOpen}
        defaultFolder="blog"
        onSelect={state.handleMediaPicked}
      />
    </div>
  );
}
