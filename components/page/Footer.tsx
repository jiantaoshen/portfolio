import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";

interface FooterProps {
  locale: Locale;
}

export default async function Footer({ locale }: FooterProps) {
  const common = await getTranslations({ locale, namespace: "common" });
  const year = new Date().getFullYear();

  return (
    <footer className="bg-foreground/90 text-background w-full">
      <div className="mx-auto container flex flex-col items-center justify-between gap-4 p-8 md:flex-row">

        {/* Logo */}
        <Link
          href={`/${locale}/`}
          className="shrink-0"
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

        {/* Copyright notice */}
        <p className=" text-(length:--footer-copy-size) leading-relaxed">
          © {year} Jiantao Shen. {common("rights")}
        </p>
      </div>
    </footer>
  );
}