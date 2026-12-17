import type { SharedSkillGroup, SharedSkills } from "@/lib/types";

type SkillGroup = SharedSkillGroup | null;

export function getSkillGroups(
  { items, languagesPosition }: SharedSkills,
  showLanguages: boolean,
): SkillGroup[] {
  const groups: SkillGroup[] = [...items];
  if (showLanguages) groups.splice(languagesPosition ?? items.length, 0, null);
  return groups;
}

export function withSkillOrder(skills: SharedSkills, groups: SkillGroup[]): SharedSkills {
  const position = groups.indexOf(null);
  return {
    ...skills,
    items: groups.filter((group) => group !== null),
    languagesPosition: position === -1 ? skills.languagesPosition : position,
  };
}
