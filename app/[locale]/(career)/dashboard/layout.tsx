import { getAboutContent, getProjectsContent } from "@/server/about-content";
import { CareerWorkspace } from "@/app/[locale]/(career)/dashboard/workspace";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [about, projects] = await Promise.all([getAboutContent(), getProjectsContent()]);

  return (
    <CareerWorkspace initialAbout={about} initialProjects={projects}>
      {children}
    </CareerWorkspace>
  );
}
