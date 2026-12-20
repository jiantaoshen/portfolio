import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";

import { ProjectCarousel } from "@/components/content/ProjectCarousel";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { isEditorDemo } from "@/lib/editor-mode";
import { getProjectSectionTitle, groupProjects } from "@/lib/projects";
import { hasProjectDocument } from "@/lib/project-document";
import type { AboutProject, SharedProject } from "@/lib/types";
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

  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="mb-5 sm:mb-6">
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
                  common={common}
                  locale={locale}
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
  locale,
  common,
}: {
  project: AboutProject;
  shared: SharedProject;
  hasSectionHeading: boolean;
  locale: Locale;
  common: Awaited<ReturnType<typeof getTranslations<"common">>>;
}) {
  const Heading = hasSectionHeading ? "h4" : "h3";
  const { images = [], startDate, endDate, githubUrl, liveUrl } = shared;
  const editorDemo = isEditorDemo && shared.id === "jiantao-dev";
  const hasDocument = hasProjectDocument(project.document);
  const month = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  const primaryAction = buttonVariants({ variant: "solid", size: "lg", className: "h-10 px-4" });
  const secondaryAction = "inline-flex min-h-10 items-center gap-1 font-medium hover:text-primary hover:underline underline-offset-4";

  const technologies = [...new Set(shared.technologyGroups.flatMap((group) => group.items))];

  return (
    <Card className="@container/project gap-0 p-0 ring-border/20">
      <ProjectCarousel images={images} title={project.title} />

      <div className="space-y-4 p-5 @lg/project:p-7">
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <Heading className="min-w-0 p-0! text-(length:--project-heading-size)! leading-snug font-bold! tracking-tight text-foreground">
            {project.title}
          </Heading>
          {(startDate || endDate) && (
            <p className="text-sm text-muted-foreground tabular-nums">
              {startDate && <time dateTime={startDate}>{month.format(new Date(startDate))}</time>}
              {startDate && " – "}
              {endDate ? <time dateTime={endDate}>{month.format(new Date(endDate))}</time> : common("dates.present")}
            </p>
          )}
        </header>

        {project.description && (
          <p className="max-w-[72ch] text-(length:--project-body-size) leading-relaxed whitespace-pre-line text-slate-600">
            {project.description}
          </p>
        )}

        {technologies.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {technologies.map((item) => (
              <Badge key={item} variant="ghost" size="tech" className="rounded-md bg-slate-100 px-2.5 text-slate-700">
                {item}
              </Badge>
            ))}
          </div>
        )}

        {(editorDemo || liveUrl || githubUrl || hasDocument) && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1">
            {editorDemo ? (
              <Link href={`/${locale}/dashboard`} prefetch={false} className={primaryAction}>
                {common("buttons.editorDemo")}
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer" className={primaryAction}>
                {common("buttons.liveDemo")}
                <ArrowUpRight aria-hidden="true" />
              </a>
            )}
            {githubUrl && (
              <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={secondaryAction}>
                {common("buttons.github")}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
            {hasDocument && (
              <Link href={`/${locale}/projects/${encodeURIComponent(shared.id)}`} className={secondaryAction}>
                {common("buttons.document")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
