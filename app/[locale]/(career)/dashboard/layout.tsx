import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";

import { getAboutContent, getProjectsContent, getSkillsContent } from "@/server/about-content";
import { CareerWorkspace } from "@/app/[locale]/(career)/dashboard/workspace";

export const metadata: Metadata = { robots: { index: false } };

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const [about, projects, skills, { common }, { default: dashboard }] = await Promise.all([
    getAboutContent(),
    getProjectsContent(),
    getSkillsContent(),
    getMessages(),
    import(`@/i18n/locales/${locale}/dashboard.json`),
  ]);

  return (
    <NextIntlClientProvider messages={{ common, dashboard }}>
      <CareerWorkspace initialAbout={about} initialProjects={projects} initialSkills={skills}>
        {children}
      </CareerWorkspace>
    </NextIntlClientProvider>
  );
}
