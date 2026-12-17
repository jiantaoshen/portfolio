import { getAboutContent, getProjectsContent, getSkillsContent } from "@/server/about-content";
import { CareerWorkspace } from "@/app/[locale]/(career)/dashboard/workspace";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [about, projects, skills] = await Promise.all([
    getAboutContent(),
    getProjectsContent(),
    getSkillsContent(),
  ]);

  return (
    <CareerWorkspace initialAbout={about} initialProjects={projects} initialSkills={skills}>
      {children}
    </CareerWorkspace>
  );
}
