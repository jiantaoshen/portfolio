"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

import { ProjectThumbnail } from "@/components/content/ProjectThumbnail";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
} from "@/components/ui/carousel";
import type { ProjectImage } from "@/lib/types";

const arrowStyle =
  "size-9 border-black/10 bg-white/95 text-slate-900 shadow-md hover:bg-white disabled:pointer-events-auto disabled:cursor-default disabled:opacity-60 @lg/project:size-11";

type Props = {
  images: ProjectImage[];
  title: string;
};

function ProjectSlides({ images, title }: Props) {
  const t = useTranslations("common.projectImage");
  const { api } = useCarousel();
  const subscribe = useCallback((onChange: () => void) => {
    api?.on("select", onChange);
    api?.on("reInit", onChange);
    return () => {
      api?.off("select", onChange);
      api?.off("reInit", onChange);
    };
  }, [api]);
  const selected = useSyncExternalStore(
    subscribe,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0,
  );

  return (
    <>
      <CarouselContent className="ml-0 touch-pan-y">
        {images.map((image, index) => (
          <CarouselItem
            key={index}
            className="pl-0"
            aria-label={t("position", { current: index + 1, total: images.length })}
            inert={index !== selected}
          >
            <div className="aspect-[12/5] w-full max-h-80">
              <ProjectThumbnail
                image={image}
                title={title}
                position={index + 1}
                count={images.length}
              />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {images.length > 1 && (
        <>
          <CarouselPrevious
            aria-label={t("previous")}
            className={`left-2 @lg/project:left-4 ${arrowStyle}`}
          />
          <span
            role="status"
            aria-label={t("position", { current: selected + 1, total: images.length })}
            className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white tabular-nums @lg/project:bottom-3"
          >
            {selected + 1} / {images.length}
          </span>
          <CarouselNext
            aria-label={t("next")}
            className={`right-2 @lg/project:right-4 ${arrowStyle}`}
          />
        </>
      )}
    </>
  );
}

export function ProjectCarousel({ images, title }: Props) {
  const t = useTranslations("common.projectImage");

  if (!images.length) return null;

  return (
    <Carousel
      aria-label={t("gallery", { title })}
      opts={{ align: "start" }}
      className="w-full border-b border-border/15 bg-slate-50"
    >
      <ProjectSlides images={images} title={title} />
    </Carousel>
  );
}
