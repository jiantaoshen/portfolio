import type { MetadataRoute } from "next";
import { locales, type Locale } from "@/lib/locales";
import { getProjectDocumentLocales } from "@/lib/project-document";
import { pageLanguages } from "@/lib/site-metadata";
import { getAboutContent, getProjectsContent } from "@/server/about-content";

function entries(available: readonly Locale[], projectId?: string): MetadataRoute.Sitemap {
  const languages = pageLanguages(available, projectId);
  return available.map((locale) => ({
    url: languages[locale],
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [about, projects] = await Promise.all([getAboutContent(), getProjectsContent()]);
  return [
    ...entries(locales),
    ...projects.items.flatMap(({ id }) => entries(getProjectDocumentLocales(about, id), id)),
  ];
}
