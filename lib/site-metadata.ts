import type { Metadata } from "next";
import { locales, type Locale } from "@/lib/locales";

export const siteUrl = "https://jiantao.dev";
const openGraphLocales = { en: "en_US", sv: "sv_SE" };

export function pageLanguages(available: readonly Locale[], projectId?: string) {
  const path = projectId ? `/projects/${encodeURIComponent(projectId)}` : "";
  const languages: Record<string, string> = {};
  for (const locale of available) {
    languages[locale] = `${siteUrl}/${locale}${path}`;
  }
  if (available.length) languages["x-default"] = languages.en ?? languages[available[0]];
  return languages;
}

interface PageMetadata {
  locale: Locale;
  title: string;
  description: string;
  availableLocales?: readonly Locale[];
  projectId?: string;
}

export function pageMetadata({
  locale,
  title,
  description,
  availableLocales = locales,
  projectId,
}: PageMetadata): Metadata {
  const languages = pageLanguages(availableLocales, projectId);
  const canonical = languages[locale];
  const image = {
    url: "/share-preview.png",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: "Jiantao Shen | jiantao.dev",
  };

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type: projectId ? "article" : "website",
      url: canonical,
      siteName: "Jiantao.dev",
      locale: openGraphLocales[locale],
      alternateLocale: availableLocales
        .filter((language) => language !== locale)
        .map((language) => openGraphLocales[language]),
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
