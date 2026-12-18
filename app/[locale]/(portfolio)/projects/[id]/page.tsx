import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ProjectDocument } from "@/components/content/ProjectDocument";
import { TechList } from "@/components/content/TechList";
import { buttonVariants } from "@/components/ui/button";
import { isLocale, locales, localeMeta } from "@/lib/locales";
import { hasProjectDocument } from "@/lib/project-document";
import { getAboutContent, getProjectsContent } from "@/server/about-content";
import bundledProjects from "@/i18n/shared/projects.json";

type Props = { params: Promise<{ locale: string; id: string }> };

export function generateStaticParams() {
  return bundledProjects.items.map(({ id }) => ({ id }));
}

async function getProject(params: Props["params"]) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const [about, shared] = await Promise.all([getAboutContent(), getProjectsContent()]);
  const project = shared.items.find((item) => item.id === id);
  const localized = about[locale].projects.items[id];
  const availableLocales = locales.filter((language) => hasProjectDocument(about[language].projects.items[id]?.document));
  if (!project || !availableLocales.length) notFound();
  const title = localized?.title || about[availableLocales[0]].projects.items[id].title;
  return { locale, id, localized, project, title, availableLocales };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title } = await getProject(params);
  return { title: `${title} | jiantao.dev` };
}

export default async function ProjectDocumentPage({ params }: Props) {
  const { locale, id, localized, project, title, availableLocales } = await getProject(params);
  const t = await getTranslations({ locale, namespace: "common" });
  const document = localized?.document;
  const groups = project.technologyGroups.filter((group) => group.items.length > 0);

  return (
    <article className="mx-auto w-full max-w-3xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24">
      <Link href={`/${locale}#projects`} className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />{t("projectDocument.back")}
      </Link>
      <header className="mb-8 space-y-4 border-b border-border/30 pb-8">
        <h1 className="text-3xl! leading-tight tracking-tight sm:text-4xl!">{title}</h1>
        <p className="font-mono text-sm text-muted-foreground">
          {project.startDate && <><time dateTime={project.startDate}>{project.startDate}</time>{" – "}</>}
          {project.endDate ? <time dateTime={project.endDate}>{project.endDate}</time> : t("dates.present")}
        </p>
        <div className="flex flex-wrap gap-2">
          {project.liveUrl && <a className={buttonVariants()} href={project.liveUrl} target="_blank" rel="noopener noreferrer">{t("buttons.liveDemo")}</a>}
          {project.githubUrl && <a className={buttonVariants({ variant: "outline" })} href={project.githubUrl} target="_blank" rel="noopener noreferrer">{t("buttons.github")}</a>}
        </div>
      </header>

      {hasProjectDocument(document) ? (
        <>
          {groups.length > 0 && <div className="mb-8 rounded-xl border border-border/30 bg-card p-5 space-y-4">
            <h2 className="text-xl font-bold">{t("projectDocument.techStack")}</h2>
            {groups.map((group) => (
              <div key={group.id} className="space-y-2">
                <h3 className="text-sm font-semibold">{localized?.technologyCategories[group.id] || group.id}</h3>
                <TechList items={group.items} />
              </div>
            ))}
          </div>}
          <ProjectDocument value={document} />
        </>
      ) : (
        <div className="space-y-4">
          <p>{t("projectDocument.unavailable")}</p>
          {availableLocales.map((language) => <Link key={language} href={`/${language}/projects/${encodeURIComponent(id)}`} className={buttonVariants({ variant: "outline" })}>{localeMeta[language].label}</Link>)}
        </div>
      )}
    </article>
  );
}
