"use client";

import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { useCareerWorkspace } from "@/app/[locale]/(career)/dashboard/workspace";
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
import { maxProjectImageBytes, projectImageTypes } from "@/lib/projects";
import type { ProjectImage } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProjectImageField({
  image,
  uploading,
  onUpload,
  onRemove,
}: {
  image?: ProjectImage;
  uploading: boolean;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => void;
}) {
  const t = useTranslations("dashboard.projects.image");
  const { saving } = useCareerWorkspace();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const local = process.env.NODE_ENV === "development";
  const disabled = !local || uploading || saving;

  async function upload(files: FileList | null) {
    if (disabled || !files?.length) return;
    const file = files[0];
    if (
      files.length !== 1 ||
      !projectImageTypes.includes(file.type) ||
      !file.size ||
      file.size > maxProjectImageBytes
    ) {
      setError(t("invalid"));
      return;
    }

    setError("");
    try {
      await onUpload(file);
    } catch {
      setError(t("failed"));
    }
  }

  return (
    <div className="min-w-0 space-y-1.5 md:col-span-2">
      <input
        ref={input}
        type="file"
        hidden
        accept={projectImageTypes.join(",")}
        onChange={(event) => {
          void upload(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
      <Attachment
        state={uploading ? "uploading" : error ? "error" : image ? "done" : "idle"}
        className={cn(
          "isolate w-full gap-3 p-3!",
          dragging && "border-primary bg-primary/5 ring-2 ring-primary/20",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
          setDragging(!disabled);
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
        <AttachmentMedia variant={image ? "image" : "icon"} className={image ? "aspect-video w-28" : ""}>
          {image ? (
            <Image src={image.src} alt="" fill sizes="112px" className="object-contain!" />
          ) : (
            <ImagePlus aria-hidden="true" />
          )}
        </AttachmentMedia>
        <AttachmentContent className="min-w-36" aria-live="polite">
          <AttachmentTitle>{uploading ? t("uploading") : t("title")}</AttachmentTitle>
          <AttachmentDescription className="whitespace-normal">
            {local ? t("hint") : t("localOnly")}
          </AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions className="gap-1">
          <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={() => input.current?.click()}>
            <Upload aria-hidden="true" />
            {image ? t("replace") : t("choose")}
          </Button>
          {image && (
            <AttachmentAction
              type="button"
              size="icon-sm"
              disabled={disabled}
              aria-label={t("remove")}
              title={t("remove")}
              onClick={() => {
                setError("");
                onRemove();
              }}
            >
              <X aria-hidden="true" />
            </AttachmentAction>
          )}
        </AttachmentActions>
      </Attachment>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
