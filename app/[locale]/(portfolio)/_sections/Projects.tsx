import { getTranslations } from "next-intl/server";
import Link from "next/link";

import { ProjectCarousel } from "@/components/content/ProjectCarousel";
import { TechList } from "@/components/content/TechList";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { isEditorDemo } from "@/lib/editor-mode";
import { getProjectSectionTitle, groupProjects } from "@/lib/projects";
import { hasProjectDocument } from "@/lib/project-document";
import type { AboutProject, SharedProject } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getAboutContent, getProjectsContent } from "@/server/about-content";

export default async function Projects({ locale }: { locale: Locale }) {
  const [common, about, sharedProjects] = await Promise.all([
    getTranslations({ locale, namespace: "common" }),
    getAboutContent(),
    getProjectsContent(),
  ]);
  const localized = about[locale].projects;
  const otherSectionTitles = Object.entries(about)
    .filter(([key]) => key !== locale)
    .map(([, content]) => content.projects.sectionTitles);
  const liveDemoLabel = common("buttons.liveDemo");
  const githubLabel = common("buttons.github");
  const presentLabel = common("dates.present");

  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="mb-7 sm:mb-8 min-[1920px]:mb-10">
        <h2 id="projects-title" className="text-(length:--section-title-size) font-bold tracking-tight text-foreground">
          {localized.title}
        </h2>
      </div>

      <div className="space-y-8">
        {groupProjects(sharedProjects).map(({ id, items }) => {
          const visibleProjects = items.filter((project) => localized.items[project.id]?.title.trim());
          if (visibleProjects.length === 0) return null;

          const title = id
            ? getProjectSectionTitle(id, localized.sectionTitles, ...otherSectionTitles)
            : undefined;
          const headingId = title ? `projects-section-${id}` : undefined;

          return (
            <section key={id} aria-labelledby={headingId} className="space-y-5 p-0!">
              {title && (
                <h3 id={headingId} className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {title}
                </h3>
              )}
              {visibleProjects.map((shared) => (
                <ProjectCard
                  key={shared.id}
                  project={localized.items[shared.id]}
                  shared={shared}
                  hasSectionHeading={Boolean(title)}
                  liveDemoLabel={liveDemoLabel}
                  editorDemoLabel={isEditorDemo && shared.id === "jiantao-dev" ? common("buttons.editorDemo") : undefined}
                  githubLabel={githubLabel}
                  documentLabel={common("buttons.document")}
                  locale={locale}
                  presentLabel={presentLabel}
                />
              ))}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  shared,
  hasSectionHeading,
  liveDemoLabel,
  editorDemoLabel,
  githubLabel,
  documentLabel,
  locale,
  presentLabel,
}: {
  project: AboutProject;
  shared: SharedProject;
  hasSectionHeading: boolean;
  liveDemoLabel: string;
  editorDemoLabel?: string;
  githubLabel: string;
  documentLabel: string;
  locale: Locale;
  presentLabel: string;
}) {
  const Heading = hasSectionHeading ? "h4" : "h3";
  const TechnologyHeading = hasSectionHeading ? "h5" : "h4";
  const groups = shared.technologyGroups
    .map((group) => ({ ...group, title: project.technologyCategories?.[group.id] ?? "" }))
    .filter((group) => group.title && group.items.length);
  const hasDocument = hasProjectDocument(project.document);
  const hasLinks = Boolean(editorDemoLabel || shared.liveUrl || shared.githubUrl || hasDocument);
  const hasSummary = Boolean(project.description) || hasLinks;
  const hasTechnologies = groups.length > 0;
  const hasDetails = hasSummary || hasTechnologies;
  const images = shared.images ?? [];

  return (
    <Card className="@container/project gap-0 p-0">
      <header
        className={cn(
          "flex flex-wrap items-center justify-center gap-x-3 gap-y-2 p-5 text-center",
          (images.length > 0 || hasDetails) && "border-b border-border/30",
        )}
      >
        <Heading className="min-w-0 p-0! text-(length:--project-heading-size)! font-bold! text-foreground">
          {project.title}
        </Heading>
        <Badge variant="outline" className="font-mono text-xs">
          {shared.startDate && (
            <>
              <time dateTime={shared.startDate}>{shared.startDate}</time>
              {" - "}
            </>
          )}
          {shared.endDate ? (
            <time dateTime={shared.endDate}>{shared.endDate}</time>
          ) : (
            presentLabel
          )}
        </Badge>
      </header>

      {images.length > 0 && (
        <div
          className={cn(
            "bg-muted/30 p-3 @lg/project:p-4",
            hasDetails && "border-b border-border/30",
          )}
        >
          <ProjectCarousel images={images} title={project.title} />
        </div>
      )}

      {hasDetails && (
        <div className={cn("grid", hasSummary && hasTechnologies && "@lg/project:grid-cols-2")}>
          {hasSummary && (
            <div className="flex min-w-0 flex-col gap-4 p-5">
              {project.description && (
                <p className="text-(length:--project-body-size) leading-relaxed whitespace-pre-line text-muted-foreground">
                  {project.description}
                </p>
              )}

              {hasLinks && (
                <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  {editorDemoLabel ? (
                    <Link href={`/${locale}/dashboard`} prefetch={false} className={cn(buttonVariants(), "w-full sm:w-auto")}>
                      {editorDemoLabel}
                    </Link>
                  ) : shared.liveUrl && (
                    <a href={shared.liveUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants(), "w-full sm:w-auto")}>
                      {liveDemoLabel}
                    </a>
                  )}
                  {shared.githubUrl && (
                    <a href={shared.githubUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}>
                      {githubLabel}
                    </a>
                  )}
                  {hasDocument && (
                    <Link href={`/${locale}/projects/${encodeURIComponent(shared.id)}`} className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}>
                      {documentLabel}
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {hasTechnologies && (
            <div
              className={cn(
                "min-w-0 space-y-4 p-5",
                hasSummary && "border-t border-border/30 @lg/project:border-l @lg/project:border-t-0",
              )}
            >
              {groups.map((group) => (
                <div key={group.id} className="space-y-2">
                  <TechnologyHeading className="p-0! text-sm font-semibold text-foreground sm:text-base">
                    {group.title}
                  </TechnologyHeading>
                  <TechList items={group.items} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
