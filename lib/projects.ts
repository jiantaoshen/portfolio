import type { SharedProject, SharedProjects } from "@/lib/types";

export type ProjectSection = {
  id: string;
  items: SharedProject[];
};

function isProjectDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function hasValidProjectDates(
  { startDate, endDate }: Pick<SharedProject, "startDate" | "endDate">,
) {
  if (startDate !== undefined && startDate !== "" && !isProjectDate(startDate)) {
    return false;
  }
  if (endDate !== undefined && endDate !== "" && !isProjectDate(endDate)) {
    return false;
  }

  return !startDate || !endDate || startDate <= endDate;
}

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
