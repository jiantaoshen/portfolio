"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { EducationSection } from "@/app/[locale]/(career)/dashboard/_components/cv-editor/education-section";
import { IntroductionSection } from "@/app/[locale]/(career)/dashboard/_components/cv-editor/introduction-section";
import { ProjectsSection } from "@/app/[locale]/(career)/dashboard/_components/cv-editor/projects-section";
import { SaveBar } from "@/app/[locale]/(career)/dashboard/_components/cv-editor/save-bar";
import { SkillsSection } from "@/app/[locale]/(career)/dashboard/_components/cv-editor/skills-section";
import { useCvEditor } from "@/app/[locale]/(career)/dashboard/_hooks/use-cv-editor";
import type { Locale } from "@/i18n/routing";
import { isEditorDemo } from "@/lib/editor-mode";

interface CvEditorPageProps {
  initialLocale: Locale;
}

export function CvEditorPage({ initialLocale }: CvEditorPageProps) {
  const [revision, setRevision] = useState(0);

  // Remount the whole editor to discard both languages' drafts and rich-text history.
  return (
    <CvEditor
      key={revision}
      initialLocale={initialLocale}
      onResetDemo={isEditorDemo ? () => setRevision((value) => value + 1) : undefined}
    />
  );
}

function CvEditor({ initialLocale, onResetDemo }: CvEditorPageProps & { onResetDemo?: () => void }) {
  const t = useTranslations("dashboard");
  const editor = useCvEditor(initialLocale);

  return (
    <div className="space-y-6">
      <h1>{t("cv.title")}</h1>
      {onResetDemo && (
        <p className="rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <strong>{t("title.demo")}</strong> · {t("status.demo")}
        </p>
      )}

      <IntroductionSection
        draft={editor.draft}
        setDraft={editor.setDraft}
      />

      <ProjectsSection
        locale={editor.locale}
        draft={editor.draft}
        projectDraft={editor.projectDraft}
        uploadingIds={editor.uploadingIds}
        uploadProjectImages={editor.uploadProjectImages}
        otherSectionTitles={editor.otherProjectSectionTitles}
        setDraft={editor.setDraft}
        setProjectsDraft={editor.setProjectsDraft}
        addProjectSection={editor.addProjectSection}
        addProject={editor.addProject}
        removeProject={editor.removeProject}
      />

      <SkillsSection
        draft={editor.draft}
        skillDraft={editor.skillDraft}
        setDraft={editor.setDraft}
        setSkillsDraft={editor.setSkillsDraft}
        addSkill={editor.addSkill}
        removeSkill={editor.removeSkill}
      />

      <EducationSection
        locale={editor.locale}
        draft={editor.draft}
        setDraft={editor.setDraft}
      />

      <SaveBar
        locale={editor.locale}
        setLocale={editor.setLocale}
        saving={editor.saving}
        uploading={editor.uploadingIds.length > 0}
        onSave={editor.save}
        onResetDemo={onResetDemo}
      />
    </div>
  );
}
