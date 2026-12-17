import { getTranslations } from "next-intl/server";

import { TechList } from "@/components/content/TechList";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { getProjectSectionTitle, groupProjects } from "@/lib/projects";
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
                  githubLabel={githubLabel}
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
  githubLabel,
  presentLabel,
}: {
  project: AboutProject;
  shared: SharedProject;
  hasSectionHeading: boolean;
  liveDemoLabel: string;
  githubLabel: string;
  presentLabel: string;
}) {
  const Heading = hasSectionHeading ? "h4" : "h3";
  const TechnologyHeading = hasSectionHeading ? "h5" : "h4";
  const groups = shared.technologyGroups
    .map((group) => ({ ...group, title: project.technologyCategories?.[group.id] ?? "" }))
    .filter((group) => group.title && group.items.length);

  return (
    <Card className="overflow-hidden p-0">
      <div className={cn("grid", groups.length && "lg:grid-cols-[minmax(0,1.05fr)_minmax(22rem,.95fr)]")}>
        <div className={cn("flex min-w-0 flex-col p-5", groups.length && "lg:border-r-2 lg:border-muted-foreground/30")}>
          <div className="flex flex-wrap items-center gap-3">
            <Heading className="p-0! text-(length:--project-heading-size)! font-bold! text-foreground">{project.title}</Heading>
            <Badge variant="outline" className="font-mono text-xs">
              {shared.startDate && (
                <>
                  <time dateTime={shared.startDate}>{shared.startDate}</time>
                  {" – "}
                </>
              )}
              {shared.endDate ? (
                <time dateTime={shared.endDate}>{shared.endDate}</time>
              ) : (
                presentLabel
              )}
            </Badge>
          </div>

          {project.description && (
            <p className="mt-4 text-(length:--project-body-size) leading-relaxed whitespace-pre-line text-muted-foreground">
              {project.description}
            </p>
          )}

          {(shared.liveUrl || shared.githubUrl) && (
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:mt-auto lg:pt-6">
              {shared.liveUrl && (
                <a href={shared.liveUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants(), "w-full sm:w-auto")}>
                  {liveDemoLabel}
                </a>
              )}
              {shared.githubUrl && (
                <a href={shared.githubUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}>
                  {githubLabel}
                </a>
              )}
            </div>
          )}
        </div>

        {!!groups.length && (
          <div className="space-y-5 p-5">
            {groups.map((group) => (
              <div key={group.id}>
                <TechnologyHeading className="p-1 text-sm font-semibold text-foreground sm:text-base">
                  {group.title}
                </TechnologyHeading>
                <TechList items={group.items} />
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
