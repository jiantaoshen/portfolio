"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Field } from "@/app/[locale]/(career)/dashboard/_components/field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { move, newId, type Updater } from "@/app/[locale]/(career)/dashboard/_lib/editor-utils";
import { getSkillGroups, withSkillOrder } from "@/lib/skills";
import type {
  AboutContent,
  SharedSkills,
} from "@/lib/types";

import { ListField, ReorderableCard } from "./editor-fields";

export function SkillsSection({
  draft,
  skillDraft,
  setDraft,
  setSkillsDraft,
  addSkill,
  removeSkill,
}: {
  draft: AboutContent;
  skillDraft: SharedSkills;
  setDraft: (updater: Updater<AboutContent>) => void;
  setSkillsDraft: (updater: Updater<SharedSkills>) => void;
  addSkill: () => void;
  removeSkill: (id: string) => void;
}) {
  const t = useTranslations("dashboard");
  const { languages } = draft;
  const showLanguages = !languages.hidden;
  const groups = getSkillGroups(skillDraft, showLanguages);

  const moveGroup = (from: number, to: number) =>
    setSkillsDraft((current) =>
      withSkillOrder(current, move(getSkillGroups(current, showLanguages), from, to)),
    );

  const updateLanguages = (updates: Partial<AboutContent["languages"]>) =>
    setDraft((current) => ({
      ...current,
      languages: { ...current.languages, ...updates },
    }));

  const updateLanguageNames = (names: string[]) => {
    const existing = new Map(languages.items.map((item) => [item.name.trim(), item]));
    updateLanguages({
      items: [...new Set(names)].map((name) => {
        const item = existing.get(name);
        return item ? { ...item, name } : { id: newId("lang"), name };
      }),
    });
  };

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
        <CardTitle>{t("cv.skills.title")}</CardTitle>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addSkill}>
            <Plus className="mr-2 size-4" />
            {t("cv.skills.addCategory")}
          </Button>
          {!showLanguages && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => updateLanguages({ hidden: undefined })}
            >
              {t("cv.languages.show")}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Field label={t("cv.sectionTitle")}>
          <Input
            value={draft.skills.title}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                skills: { ...current.skills, title: event.target.value },
              }))
            }
          />
        </Field>

        <div className="space-y-4">
          {groups.map((group, index) => group ? (
            <SkillGroupEditor
              key={`skill-${group.id}`}
              index={index}
              count={groups.length}
              items={group.items}
              title={draft.skills.categories[group.id] ?? ""}
              onMove={moveGroup}
              onTitleChange={(title) =>
                setDraft((current) => ({
                  ...current,
                  skills: {
                    ...current.skills,
                    categories: {
                      ...current.skills.categories,
                      [group.id]: title,
                    },
                  },
                }))
              }
              onChange={(items) =>
                setSkillsDraft((current) => ({
                  ...current,
                  items: current.items.map((item) =>
                    item.id === group.id ? { ...item, items } : item,
                  ),
                }))
              }
              onDelete={() => removeSkill(group.id)}
            />
          ) : (
            <SkillGroupEditor
              key="languages"
              index={index}
              count={groups.length}
              items={languages.items.map(({ name }) => name).filter((name) => name.trim())}
              title={languages.title}
              listLabel={t("cv.languages.items")}
              listPlaceholder={t("cv.languages.itemsPlaceholder")}
              deleteLabel={t("cv.languages.hide")}
              onMove={moveGroup}
              onTitleChange={(title) => updateLanguages({ title })}
              onChange={updateLanguageNames}
              onDelete={() => updateLanguages({ hidden: true })}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function SkillGroupEditor({
  items,
  index,
  count,
  title,
  listLabel,
  listPlaceholder,
  deleteLabel,
  onMove,
  onTitleChange,
  onChange,
  onDelete,
}: {
  items: string[];
  index: number;
  count: number;
  title: string;
  listLabel?: string;
  listPlaceholder?: string;
  deleteLabel?: string;
  onMove: (from: number, to: number) => void;
  onTitleChange: (title: string) => void;
  onChange: (items: string[]) => void;
  onDelete: () => void;
}) {
  const t = useTranslations("dashboard");

  return (
    <ReorderableCard
      title={title}
      index={index}
      count={count}
      onMove={onMove}
    >
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <Input
            value={title}
            placeholder={t("cv.skills.categoryPlaceholder")}
            onChange={(event) => onTitleChange(event.target.value)}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={deleteLabel ?? t("cv.skills.deleteCategory")}
            onClick={onDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>

        <ListField
          label={listLabel ?? t("cv.skills.technologies")}
          items={items}
          placeholder={listPlaceholder ?? t("cv.skills.technologiesPlaceholder")}
          onChange={onChange}
        />
      </CardContent>
    </ReorderableCard>
  );
}
