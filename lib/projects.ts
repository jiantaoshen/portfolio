import type { SharedProject, SharedProjects } from "@/lib/types";

export type ProjectSection = {
  id: string;
  items: SharedProject[];
};

export function groupProjects({ items, sectionIds = [] }: SharedProjects): ProjectSection[] {
  const defaultItems: SharedProject[] = [];
  const groups = new Map<string, SharedProject[]>([["", defaultItems]]);

  for (const id of sectionIds) {
    groups.set(id, []);
  }

  for (const project of items) {
    const section = groups.get(project.sectionId ?? "") ?? defaultItems;
    section.push(project);
  }

  return Array.from(groups, ([id, items]) => ({ id, items }));
}

export function getProjectSectionTitle(
  id: string,
  ...translations: (Record<string, string> | undefined)[]
) {
  for (const titles of translations) {
    const title = titles?.[id];
    if (typeof title === "string" && title.trim()) return title.trim();
  }
}
