"use client";

import { ChevronDown, FileText, Plus, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import { Field } from "@/app/[locale]/(career)/dashboard/_components/field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Locale } from "@/lib/locales";
import { hasProjectDocument } from "@/lib/project-document";
import {
  blankLocalizedProject,
  blankTechnologyGroup,
  move,
  type Updater,
} from "@/app/[locale]/(career)/dashboard/_lib/editor-utils";
import {
  getProjectSectionTitle,
  groupProjects,
  type ProjectSection,
} from "@/lib/projects";
import type {
  AboutContent,
  AboutProject,
  SharedProject,
  SharedProjects,
} from "@/lib/types";

import { DeleteButton, ListField, ReorderableCard } from "./editor-fields";
import { ProjectImageField } from "./project-image-field";

const ProjectDocumentEditor = dynamic(() => import("@/components/content/ProjectDocumentEditor").then((module) => module.ProjectDocumentEditor));

export function ProjectsSection({
  locale,
  draft,
  projectDraft,
  uploadingIds,
  uploadProjectImages,
  otherSectionTitles,
  setDraft,
  setProjectsDraft,
  addProjectSection,
  addProject,
  removeProject,
}: {
  locale: Locale;
  draft: AboutContent;
  projectDraft: SharedProjects;
  uploadingIds: string[];
  uploadProjectImages: (id: string, files: File[], replaceIndex?: number) => Promise<void>;
  otherSectionTitles: (Record<string, string> | undefined)[];
  setDraft: (updater: Updater<AboutContent>) => void;
  setProjectsDraft: (updater: Updater<SharedProjects>) => void;
  addProjectSection: () => void;
  addProject: (sectionId?: string) => void;
  removeProject: (id: string) => void;
}) {
  const t = useTranslations("dashboard");
  const [mainSection, ...customSections] = groupProjects(projectDraft);
  const sectionName = (id: string) =>
    getProjectSectionTitle(id, draft.projects.sectionTitles, ...otherSectionTitles) ??
    t("projects.untitledSection");
  const sectionOptions = [
    { id: "", title: t("projects.generalSection") },
    ...customSections.map(({ id }) => ({ id, title: sectionName(id) })),
  ];

  const renderProjectList = (section: ProjectSection) =>
    section.items.length > 0 && (
      <div className="space-y-4">
        {section.items.map((project, index) => (
          <ProjectEditor
            key={project.id}
            locale={locale}
            index={index}
            count={section.items.length}
            sectionId={section.id}
            sectionOptions={sectionOptions}
            project={project}
            uploading={uploadingIds.includes(project.id)}
            onUpload={(files, replaceIndex) => uploadProjectImages(project.id, files, replaceIndex)}
            localized={
              draft.projects.items[project.id] ?? blankLocalizedProject()
            }
            onMove={(from, to) => {
              const source = section.items[from].id;
              const destination = section.items[to].id;
              setProjectsDraft((current) => ({
                ...current,
                items: move(
                  current.items,
                  current.items.findIndex((item) => item.id === source),
                  current.items.findIndex((item) => item.id === destination),
                ),
              }));
            }}
            onProjectChange={(next) =>
              setProjectsDraft((current) => ({
                ...current,
                items: current.items.map((item) =>
                  item.id === project.id ? next : item,
                ),
              }))
            }
            onLocalizedChange={(next) =>
              setDraft((current) => ({
                ...current,
                projects: {
                  ...current.projects,
                  items: {
                    ...current.projects.items,
                    [project.id]: next,
                  },
                },
              }))
            }
            onDelete={() => removeProject(project.id)}
          />
        ))}
      </div>
    );

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>{t("projects.title")}</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={addProjectSection}>
          <Plus aria-hidden="true" />
          {t("projects.newSection")}
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Field label={t("cv.sectionTitle")}>
              <Input
                aria-label={t("cv.sectionTitle")}
                value={draft.projects.title}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    projects: { ...current.projects, title: event.target.value },
                  }))
                }
              />
            </Field>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => addProject()}>
            <Plus aria-hidden="true" />
            {t("actions.newProject")}
          </Button>
        </div>

        {renderProjectList(mainSection)}

        {customSections.map((section, index) => (
          <ReorderableCard
            key={section.id}
            title={sectionName(section.id)}
            index={index}
            count={customSections.length}
            onMove={(from, to) =>
              setProjectsDraft((current) => ({
                ...current,
                sectionIds: move(current.sectionIds ?? [], from, to),
              }))
            }
          >
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Field label={t("projects.sectionName")}>
                    <Input
                      aria-label={t("projects.sectionName")}
                      value={draft.projects.sectionTitles?.[section.id] ?? ""}
                      onChange={(event) => {
                        const name = event.target.value;
                        setDraft((current) => ({
                          ...current,
                          projects: {
                            ...current.projects,
                            sectionTitles: {
                              ...current.projects.sectionTitles,
                              [section.id]: name,
                            },
                          },
                        }));
                      }}
                    />
                  </Field>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addProject(section.id)}
                >
                  <Plus aria-hidden="true" />
                  {t("actions.newProject")}
                </Button>
              </div>

              {renderProjectList(section)}

              {section.items.length === 0 && (
                <DeleteButton
                  label={t("projects.deleteSection")}
                  onClick={() =>
                    setProjectsDraft((current) => ({
                      ...current,
                      sectionIds: current.sectionIds?.filter((id) => id !== section.id),
                    }))
                  }
                />
              )}
            </CardContent>
          </ReorderableCard>
        ))}
      </CardContent>
    </Card>
  );
}

function ProjectEditor({
  locale,
  project,
  uploading,
  onUpload,
  localized,
  sectionId,
  sectionOptions,
  index,
  count,
  onMove,
  onProjectChange,
  onLocalizedChange,
  onDelete,
}: {
  locale: Locale;
  project: SharedProject;
  uploading: boolean;
  onUpload: (files: File[], replaceIndex?: number) => Promise<void>;
  localized: AboutProject;
  sectionId: string;
  sectionOptions: { id: string; title: string }[];
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onProjectChange: (next: SharedProject) => void;
  onLocalizedChange: (next: AboutProject) => void;
  onDelete: () => void;
}) {
  const t = useTranslations("dashboard");

  const addTechnologyGroup = () => {
    const group = blankTechnologyGroup();
    onProjectChange({
      ...project,
      technologyGroups: [...project.technologyGroups, group],
    });
    onLocalizedChange({
      ...localized,
      technologyCategories: {
        ...localized.technologyCategories,
        [group.id]: "",
      },
    });
  };

  const removeTechnologyGroup = (id: string) => {
    onProjectChange({
      ...project,
      technologyGroups: project.technologyGroups.filter(
        (group) => group.id !== id,
      ),
    });

    const technologyCategories = { ...localized.technologyCategories };
    delete technologyCategories[id];
    onLocalizedChange({ ...localized, technologyCategories });
  };

  return (
    <ReorderableCard
      title={localized.title}
      index={index}
      count={count}
      onMove={onMove}
    >
      <CardContent className="grid gap-4 md:grid-cols-2">
        {sectionOptions.length > 1 && (
          <div className="md:col-span-2">
            <Field label={t("projects.projectSection")}>
              <select
                aria-label={t("projects.projectSection")}
                className="h-(--ui-input-height) w-full rounded-lg border border-input bg-background px-(--ui-input-padding-x) text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-[length:var(--ui-input-font-size)]"
                value={sectionId}
                onChange={(event) =>
                  onProjectChange({ ...project, sectionId: event.target.value || undefined })
                }
              >
                {sectionOptions.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}

        <div className="md:col-span-2">
          <Field label={t("projects.fields.title")}>
            <Input
              value={localized.title}
              onChange={(event) =>
                onLocalizedChange({ ...localized, title: event.target.value })
              }
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 items-end gap-2 sm:gap-4 md:col-span-2">
          <Field label={t("projects.fields.startDate")}>
            <Input
              type="date"
              aria-label={t("projects.fields.startDate")}
              value={project.startDate ?? ""}
              max={project.endDate || undefined}
              onChange={(event) =>
                onProjectChange({ ...project, startDate: event.target.value || undefined })
              }
            />
          </Field>

          <Field label={t("projects.fields.endDate")}>
            <Input
              type="date"
              aria-label={t("projects.fields.endDate")}
              value={project.endDate ?? ""}
              min={project.startDate || undefined}
              onChange={(event) =>
                onProjectChange({ ...project, endDate: event.target.value || undefined })
              }
            />
          </Field>
        </div>

        <ProjectImageField
          title={localized.title}
          images={project.images ?? []}
          uploading={uploading}
          onUpload={onUpload}
          onRemove={(index) => onProjectChange({
            ...project,
            images: project.images?.filter((_, i) => i !== index),
          })}
        />

        <div className="md:col-span-2">
          <Field label={t("projects.fields.summary")}>
            <Textarea
              rows={3}
              aria-label={t("projects.fields.summary")}
              value={localized.description}
              onChange={(event) =>
                onLocalizedChange({
                  ...localized,
                  description: event.target.value,
                })
              }
            />
          </Field>
        </div>

        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium">
              {t("projects.technologyCategories")}
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={addTechnologyGroup}
            >
              <Plus className="mr-1 size-3" />
              {t("projects.addCategory")}
            </Button>
          </div>

          {project.technologyGroups.map((group) => (
            <div
              key={group.id}
              className="grid gap-3 rounded-lg border border-foreground/10 p-3 md:grid-cols-[minmax(10rem,.35fr)_1fr_auto] md:items-end"
            >
              <Field label={t("projects.category")}>
                <Input
                  value={localized.technologyCategories[group.id] ?? ""}
                  placeholder={t("projects.categoryPlaceholder")}
                  onChange={(event) =>
                    onLocalizedChange({
                      ...localized,
                      technologyCategories: {
                        ...localized.technologyCategories,
                        [group.id]: event.target.value,
                      },
                    })
                  }
                />
              </Field>

              <ListField
                label={t("projects.fields.technologies")}
                items={group.items}
                placeholder={t("projects.technologiesPlaceholder")}
                onChange={(items) =>
                  onProjectChange({
                    ...project,
                    technologyGroups: project.technologyGroups.map((item) =>
                      item.id === group.id ? { ...item, items } : item,
                    ),
                  })
                }
              />

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("projects.deleteCategory")}
                onClick={() => removeTechnologyGroup(group.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>

        <Field label={t("projects.fields.githubUrl")}>
          <Input
            value={project.githubUrl}
            onChange={(event) =>
              onProjectChange({ ...project, githubUrl: event.target.value })
            }
          />
        </Field>

        <Field label={t("projects.fields.liveUrl")}>
          <Input
            value={project.liveUrl}
            onChange={(event) =>
              onProjectChange({ ...project, liveUrl: event.target.value })
            }
          />
        </Field>

        <Collapsible defaultOpen={false} key={`${project.id}:${locale}`} className="min-w-0 rounded-lg border border-foreground/10 md:col-span-2">
          <CollapsibleTrigger render={<Button type="button" variant="ghost" className="group w-full justify-start gap-2 px-3 py-5" />}>
            <FileText aria-hidden="true" />
            {t("projects.document.title")}
            {hasProjectDocument(localized.document) && <span className="text-xs font-normal text-muted-foreground">{t("projects.document.hasContent")}</span>}
            <ChevronDown className="ml-auto transition-transform group-aria-expanded:rotate-180" aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2 p-3 pt-1">
            <p className="text-xs text-muted-foreground">{t("projects.document.hint")}</p>
            <ProjectDocumentEditor value={localized.document} onChange={(document) => onLocalizedChange({ ...localized, document })} />
          </CollapsibleContent>
        </Collapsible>

        <div className="md:col-span-2">
          <DeleteButton label={t("actions.delete")} onClick={onDelete} />
        </div>
      </CardContent>
    </ReorderableCard>
  );
}
