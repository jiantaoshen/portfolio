import en from "@/i18n/locales/en/about.json";
import sv from "@/i18n/locales/sv/about.json";
import sharedProjects from "@/i18n/shared/projects.json";
import sharedSkills from "@/i18n/shared/skills.json";
import type { AboutByLocale, AboutContent, AboutProject, ProjectImage, SharedProject, SharedProjects, SharedSkills } from "@/lib/types";

import { readLocalContent } from "./local-content";

type StoredProject = AboutProject & { highlights?: string[] };

function normalizeProjectDescriptions(content: AboutContent): AboutContent {
  const items = Object.entries(content.projects.items).map(
    ([id, project]: [string, StoredProject]) => {
      const { title, description, highlights = [], technologyCategories } = project;
      return [
        id,
        {
          title,
          description: [description, ...highlights].map((line) => line.trim()).filter(Boolean).join(" "),
          technologyCategories,
        },
      ] as const;
    },
  );

  return {
    ...content,
    projects: { ...content.projects, items: Object.fromEntries(items) },
  };
}

export async function getAboutContent(): Promise<AboutByLocale> {
  const [english, swedish] = await Promise.all([
    readLocalContent<AboutContent>(en, "i18n", "locales", "en", "about.json"),
    readLocalContent<AboutContent>(sv, "i18n", "locales", "sv", "about.json"),
  ]);
  return {
    en: normalizeProjectDescriptions(english),
    sv: normalizeProjectDescriptions(swedish),
  };
}

export async function getProjectsContent(): Promise<SharedProjects> {
  const content = await readLocalContent<SharedProjects>(sharedProjects, "i18n", "shared", "projects.json");
  // Older local drafts stored a single image. Only write the array on the next save.
  const items = content.items.map(({ image, ...project }: SharedProject & { image?: ProjectImage }) =>
    image && !project.images ? { ...project, images: [image] } : project,
  );
  return { ...content, items };
}

export function getSkillsContent() {
  return readLocalContent<SharedSkills>(sharedSkills, "i18n", "shared", "skills.json");
}
