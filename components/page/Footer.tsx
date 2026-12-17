import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { socialLinks } from "@/lib/social-links";
import { cn } from "@/lib/utils";

interface FooterProps {
  locale: Locale;
}

export default async function Footer({ locale }: FooterProps) {
  const common = await getTranslations({ locale, namespace: "common" });
  const year = new Date().getFullYear();

  return (
    <footer className="bg-foreground/90 text-background w-full">
      <div className="container mx-auto grid items-center gap-4 p-8 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">

        {/* Logo */}
        <Link
          href={`/${locale}/`}
          className="justify-self-center md:justify-self-start"
          aria-label="JIANTAO.dev home"
        >
          <Image
            src="/logo.svg"
            alt=""
            aria-hidden="true"
            width={320}
            height={64}
            unoptimized
            loading="eager"
            className="h-(--nav-logo-height) w-auto"
          />
        </Link>

        <nav aria-label={common("socialLinks")} className="flex flex-wrap justify-center gap-2">
          {socialLinks.map(({ id, href }) => (
            <a
              key={id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "border-background/40 bg-transparent px-3 text-(length:--footer-link-size) hover:bg-background hover:text-foreground dark:border-background/40 dark:bg-transparent dark:hover:bg-background",
              )}
            >
              {common(`buttons.${id}`)}
            </a>
          ))}
        </nav>

        {/* Copyright notice */}
        <p className="text-center text-(length:--footer-copy-size) leading-relaxed md:text-right">
          © {year} Jiantao Shen. {common("rights")}
        </p>
      </div>
    </footer>
  );
}
