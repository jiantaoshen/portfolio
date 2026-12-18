"use client";

import { useState } from "react";

import { useCareerWorkspace } from "@/app/[locale]/(career)/dashboard/workspace";
import {
  blankLocalizedProject,
  blankSharedProject,
  clone,
  newId,
  newTempId,
  type CvDraft,
  type Updater,
} from "@/app/[locale]/(career)/dashboard/_lib/editor-utils";
import type { Locale } from "@/i18n/routing";
import { localContentApi } from "@/lib/api";
import { maxProjectImages } from "@/lib/projects";
import { getSkillGroups, withSkillOrder } from "@/lib/skills";
import type {
  AboutContent,
  SharedProjects,
  SharedSkills,
} from "@/lib/types";

export function useCvEditor(initialLocale: Locale) {
  const { data, actions, saving } = useCareerWorkspace();

  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [drafts, setDrafts] = useState<Record<Locale, CvDraft>>(() => {
    const initialDrafts: Record<Locale, CvDraft> = clone(data.about);
    for (const draft of Object.values(initialDrafts)) {
      draft.education.items = draft.education.items.map((item, index) => ({
        ...item,
        editorId: `education-${index}`,
      }));
    }
    return initialDrafts;
  });
  const [skillDrafts, setSkillDrafts] = useState<Record<Locale, SharedSkills>>(
    () =>
      Object.fromEntries(
        (Object.keys(data.about) as Locale[]).map((key) => [
          key,
          clone(data.skills),
        ]),
      ) as Record<Locale, SharedSkills>,
  );
  const [projectDraft, setProjectsDraft] = useState<SharedProjects>(
    () => clone(data.projects),
  );
  const [uploadingIds, setUploadingIds] = useState<string[]>([]);

  const uploadProjectImages = async (id: string, files: File[], replaceIndex?: number) => {
    setUploadingIds((current) => [...current, id]);
    try {
      // Only change the draft after the entire selection has uploaded successfully.
      const uploaded = await Promise.all(files.map(localContentApi.uploadProjectImage));
      setProjectsDraft((current) => ({
        ...current,
        items: current.items.map((item) => {
          if (item.id !== id) return item;
          const images = [...(item.images ?? [])];
          if (replaceIndex === undefined) images.push(...uploaded);
          else images[replaceIndex] = uploaded[0];
          return images.length <= maxProjectImages ? { ...item, images } : item;
        }),
      }));
    } finally {
      setUploadingIds((current) => current.filter((item) => item !== id));
    }
  };

  const draft = drafts[locale];
  const skillDraft = skillDrafts[locale];
  const otherProjectSectionTitles = Object.entries(drafts)
    .filter(([key]) => key !== locale)
    .map(([, draft]) => draft.projects.sectionTitles);

  const setDraft = (updater: Updater<CvDraft>) =>
    setDrafts((current) => ({
      ...current,
      [locale]: clone(
        typeof updater === "function" ? updater(current[locale]) : updater,
      ),
    }));

  const setSkillsDraft = (updater: Updater<SharedSkills>) =>
    setSkillDrafts((current) => ({
      ...current,
      [locale]: clone(
        typeof updater === "function" ? updater(current[locale]) : updater,
      ),
    }));

  const addProjectSection = () => {
    const id = newId("project-section");
    setProjectsDraft((current) => ({
      ...current,
      sectionIds: [...(current.sectionIds ?? []), id],
    }));
  };

  const addProject = (sectionId?: string) => {
    const project = { ...blankSharedProject(), sectionId: sectionId || undefined };
    setProjectsDraft((current) => ({
      ...current,
      items: [...current.items, project],
    }));
    setDraft((current) => ({
      ...current,
      projects: {
        ...current.projects,
        items: {
          ...current.projects.items,
          [project.id]: blankLocalizedProject(),
        },
      },
    }));
  };

  const removeProject = (id: string) => {
    setProjectsDraft((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== id),
    }));
    setDraft((current) => {
      const items = { ...current.projects.items };
      delete items[id];
      return { ...current, projects: { ...current.projects, items } };
    });
  };

  const addSkill = () => {
    const id = newTempId("skill");
    setSkillsDraft((current) => ({
      ...current,
      items: [...current.items, { id, items: [] }],
    }));
    setDraft((current) => ({
      ...current,
      skills: {
        ...current.skills,
        categories: { ...current.skills.categories, [id]: "" },
      },
    }));
  };

  const removeSkill = (id: string) => {
    setSkillsDraft((current) =>
      withSkillOrder(current, getSkillGroups(current, true).filter((group) => group?.id !== id)),
    );
    setDraft((current) => {
      const categories = { ...current.skills.categories };
      delete categories[id];
      return { ...current, skills: { ...current.skills, categories } };
    });
  };

  const save = async () => {
    let nextAbout: AboutContent = {
      ...clone(draft),
      education: {
        ...draft.education,
        items: draft.education.items.map((item) => {
          const content = { ...item };
          delete content.editorId;
          return content;
        }),
      },
      languages: {
        ...draft.languages,
        items: draft.languages.items.map((item) =>
          item.id.startsWith("tmp_") ? { ...item, id: newId("lang") } : item,
        ),
      },
    };

    const skillIdMap = new Map<string, string>();
    const nextSkills: SharedSkills = {
      ...skillDraft,
      items: skillDraft.items.map((group) => {
        if (!group.id.startsWith("tmp_")) return group;
        const id = newId("skill");
        skillIdMap.set(group.id, id);
        return { ...group, id };
      }),
    };

    if (skillIdMap.size) {
      const categories = { ...nextAbout.skills.categories };
      for (const [temporaryId, id] of skillIdMap) {
        categories[id] = categories[temporaryId] ?? "";
        delete categories[temporaryId];
      }
      nextAbout = {
        ...nextAbout,
        skills: { ...nextAbout.skills, categories },
      };
    }

    const saved = await actions.saveCv(
      locale,
      nextAbout,
      nextSkills,
      projectDraft,
    );

    setDrafts((current) => {
      if (current[locale] !== draft) return current;

      return {
        ...current,
        [locale]: {
          ...clone(saved.about),
          education: {
            ...saved.about.education,
            items: saved.about.education.items.map((item, index) => ({
              ...item,
              editorId: draft.education.items[index].editorId,
            })),
          },
        },
      };
    });

    setSkillDrafts((current) =>
      Object.fromEntries(
        (Object.keys(current) as Locale[]).map((key) => [
          key,
          {
            ...saved.skills,
            items: [
              ...clone(saved.skills.items),
              ...(key === locale
                ? []
                : current[key].items.filter((item) =>
                    item.id.startsWith("tmp_"),
                  )),
            ],
          },
        ]),
      ) as Record<Locale, SharedSkills>,
    );
  };

  return {
    locale,
    setLocale,
    draft,
    skillDraft,
    projectDraft,
    uploadingIds,
    uploadProjectImages,
    otherProjectSectionTitles,
    setDraft,
    setSkillsDraft,
    setProjectsDraft,
    addProjectSection,
    addProject,
    removeProject,
    addSkill,
    removeSkill,
    save,
    saving,
  };
}
