import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { socialLinks } from "@/lib/social-links";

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
      <h1 id="intro-title" className="leading-tight">
        {about("hero.titleBefore")}
        <span className="block text-brand-role sm:inline">
          {about("hero.titleHighlight")}
        </span>
      </h1>

      <p className="mt-4 max-w-(--hero-description-max-width) text-(length:--hero-description-size) leading-relaxed text-slate-600">
        {about("about.description")}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 sm:mt-8">
        <a href="#projects" className={buttonVariants({ variant: "solid", size: "xl", className: "w-full gap-2 sm:w-auto" })}>
          {common("buttons.viewProjects")}
          <ArrowDown aria-hidden="true" />
        </a>
        {socialLinks.map(({ id, href }) => (
          <a
            key={id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-(length:--cta-font-size) font-medium hover:text-primary hover:underline underline-offset-4"
          >
            {common(`buttons.${id}`)}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
