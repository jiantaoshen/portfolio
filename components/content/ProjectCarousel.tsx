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
            className="p-1"
            aria-label={t("position", { current: index + 1, total: images.length })}
            inert={index !== selected}
          >
            <div className="aspect-video">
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
        <div className="mt-2 flex items-center justify-center gap-3">
          <CarouselPrevious
            aria-label={t("previous")}
            className="static m-0 size-9"
          />
          <span
            role="status"
            aria-label={t("position", { current: selected + 1, total: images.length })}
            className="min-w-10 text-center font-mono text-xs text-muted-foreground"
          >
            {selected + 1} / {images.length}
          </span>
          <CarouselNext
            aria-label={t("next")}
            className="static m-0 size-9"
          />
        </div>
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
      className="mx-auto w-full max-w-xl"
    >
      <ProjectSlides images={images} title={title} />
    </Carousel>
  );
}
