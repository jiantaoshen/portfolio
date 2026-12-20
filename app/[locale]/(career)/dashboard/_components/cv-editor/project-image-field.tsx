"use client";

import { useRef, useState } from "react";
import { ImagePlus, RefreshCw, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCareerWorkspace } from "@/app/[locale]/(career)/dashboard/workspace";
import { ProjectThumbnail } from "@/components/content/ProjectThumbnail";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import { isEditorDemo } from "@/lib/editor-mode";
import { maxProjectImageBytes, maxProjectImages, projectImageTypes } from "@/lib/projects";
import type { ProjectImage } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProjectImageField({
  title,
  images,
  uploading,
  onUpload,
  onRemove,
}: {
  title: string;
  images: ProjectImage[];
  uploading: boolean;
  onUpload: (files: File[], replaceIndex?: number) => Promise<void>;
  onRemove: (index: number) => void;
}) {
  const t = useTranslations("dashboard.projects.image");
  const { saving } = useCareerWorkspace();
  const input = useRef<HTMLInputElement>(null);
  const replaceIndex = useRef<number | undefined>(undefined);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const disabled = isEditorDemo || uploading || saving;
  const full = images.length >= maxProjectImages;

  function choose(index?: number) {
    if (!input.current) return;
    replaceIndex.current = index;
    input.current.multiple = index === undefined;
    input.current.click();
  }

  async function upload(selection: FileList | null, index?: number) {
    if (disabled || !selection?.length) return;
    const files = Array.from(selection);
    if (files.length > (index === undefined ? maxProjectImages - images.length : 1)) {
      setError(t("limit", { max: maxProjectImages }));
      return;
    }
    if (files.some((file) =>
      !projectImageTypes.includes(file.type) || !file.size || file.size > maxProjectImageBytes
    )) {
      setError(t("invalid"));
      return;
    }

    setError("");
    try {
      await onUpload(files, index);
    } catch {
      setError(t("failed"));
    }
  }

  return (
    <div className="min-w-0 space-y-1.5 md:col-span-2">
      <input
        ref={input}
        type="file"
        disabled={disabled}
        hidden
        multiple
        accept={projectImageTypes.join(",")}
        onChange={(event) => {
          void upload(event.currentTarget.files, replaceIndex.current);
          event.currentTarget.value = "";
        }}
      />
      <Attachment
        state={uploading ? "uploading" : error ? "error" : full ? "done" : "idle"}
        className={cn(
          "isolate w-full gap-3 p-3!",
          dragging && "border-primary bg-primary/5 ring-2 ring-primary/20",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
          setDragging(!disabled && !full);
        }}
        onDragLeave={(event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void upload(event.dataTransfer.files);
        }}
      >
        <AttachmentMedia>
          <ImagePlus aria-hidden="true" />
        </AttachmentMedia>
        <AttachmentContent className="min-w-36" aria-live="polite">
          <AttachmentTitle>
            {uploading ? t("uploading") : t("title")} ({images.length}/{maxProjectImages})
          </AttachmentTitle>
          <AttachmentDescription className="whitespace-normal">
            {isEditorDemo ? t("localOnly") : full ? t("full") : t("hint")}
          </AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <Button type="button" size="sm" variant="outline" disabled={disabled || full} onClick={() => choose()}>
            <Upload aria-hidden="true" />
            {t("choose")}
          </Button>
        </AttachmentActions>
        {images.length > 0 && (
          <div className="flex basis-full flex-wrap gap-3">
            {images.map((image, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <AttachmentMedia variant="image" className="aspect-video w-28">
                  <ProjectThumbnail
                    image={image}
                    title={title.trim() || t("title")}
                    position={index + 1}
                    count={images.length}
                    compact
                  />
                </AttachmentMedia>
                <AttachmentActions className="gap-1">
                  <AttachmentAction
                    type="button"
                    size="icon-sm"
                    disabled={disabled}
                    aria-label={t("replace", { index: index + 1 })}
                    title={t("replace", { index: index + 1 })}
                    onClick={() => choose(index)}
                  >
                    <RefreshCw aria-hidden="true" />
                  </AttachmentAction>
                  <AttachmentAction
                    type="button"
                    size="icon-sm"
                    disabled={disabled}
                    aria-label={t("remove", { index: index + 1 })}
                    title={t("remove", { index: index + 1 })}
                    onClick={() => {
                      setError("");
                      onRemove(index);
                    }}
                  >
                    <X aria-hidden="true" />
                  </AttachmentAction>
                </AttachmentActions>
              </div>
            ))}
          </div>
        )}
      </Attachment>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
