"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import type { ProjectImage } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProjectThumbnail({
  image,
  title,
  position,
  count,
  compact = false,
}: {
  image: ProjectImage;
  title: string;
  position: number;
  count: number;
  compact?: boolean;
}) {
  const t = useTranslations("common.projectImage");
  const caption = count > 1 ? `${title} (${position}/${count})` : title;
  const label = t("enlarge", { title: caption });
  const scale = Math.min(
    1,
    (compact ? 112 : 384) / image.width,
    (compact ? 63 : 216) / image.height,
  );

  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label={label}
        title={label}
        className={cn(
          "relative flex max-w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-primary",
          compact ? "size-full -outline-offset-2" : "shadow-sm ring-1 ring-foreground/10 transition-shadow hover:shadow-md",
        )}
      >
        <Image
          src={image.src}
          alt=""
          width={Math.max(1, Math.round(image.width * scale))}
          height={Math.max(1, Math.round(image.height * scale))}
          className="h-auto max-w-full"
        />
        {!compact && (
          <span className="absolute right-1 bottom-1 rounded-md bg-black/70 p-1 text-white @lg/project:right-2 @lg/project:bottom-2 @lg/project:p-1.5">
            <Maximize2 className="size-3 @lg/project:size-4" aria-hidden="true" />
          </span>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-60 bg-black/75" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-60 w-max max-w-[94vw] min-w-[min(18rem,94vw)] -translate-1/2 overflow-hidden rounded-xl bg-card text-card-foreground shadow-xl">
          <div className="flex items-center gap-3 py-2 pr-2 pl-4">
            <Dialog.Title className="w-0 flex-1 truncate p-0! text-sm! font-semibold!">
              {caption}
            </Dialog.Title>
            <Dialog.Close aria-label={t("close")} className={buttonVariants({ variant: "ghost", size: "icon-lg" })}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Image
            src={image.src}
            alt={t("preview", { title: caption })}
            width={image.width}
            height={image.height}
            unoptimized
            className="mx-auto h-auto max-h-[calc(94dvh-4rem)] max-w-full object-contain"
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
