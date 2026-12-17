import en from "@/i18n/locales/en/about.json";
import sv from "@/i18n/locales/sv/about.json";
import sharedProjects from "@/i18n/shared/projects.json";
import type { AboutByLocale, AboutContent, SharedProjects } from "@/lib/types";

import { readLocalContent } from "./local-content";

export async function getAboutContent(): Promise<AboutByLocale> {
  const [english, swedish] = await Promise.all([
    readLocalContent<AboutContent>(en, "i18n", "locales", "en", "about.json"),
    readLocalContent<AboutContent>(sv, "i18n", "locales", "sv", "about.json"),
  ]);
  return { en: english, sv: swedish };
}

export function getProjectsContent() {
  return readLocalContent<SharedProjects>(sharedProjects, "i18n", "shared", "projects.json");
}
