import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { socialLinks } from "@/lib/social-links";
import { cn } from "@/lib/utils";

interface IntroProps {
  locale: Locale;
}

export default async function Intro({ locale }: IntroProps) {
  const [about, common] = await Promise.all([
    getTranslations({
      locale,
      namespace: "about",
    }),
    getTranslations({
      locale,
      namespace: "common",
    }),
  ]);

  return (
    <section aria-labelledby="intro-title">
      <h1 id="intro-title">
        {about("hero.titleBefore")}
        <span className="block text-brand-role sm:inline">
          {about("hero.titleHighlight")}
        </span>
      </h1>

      <p className="max-w-(--hero-description-max-width) text-(length:--hero-description-size) leading-relaxed text-muted-foreground sm:mt-6">
        {about("about.description")}
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap min-[1920px]:mt-9 min-[1920px]:gap-3.5">
        {socialLinks.map(({ id, href }) => (
          <a
            key={id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "default", size: "xl" }),
              "w-full sm:w-auto",
            )}
          >
            {common(`buttons.${id}`)}
          </a>
        ))}
      </div>
    </section>
  );
}
