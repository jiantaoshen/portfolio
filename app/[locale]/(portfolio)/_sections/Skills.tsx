import type { Locale } from "@/i18n/routing";
import { getSkillGroups } from "@/lib/skills";
import { getAboutContent, getSkillsContent } from "@/server/about-content";

interface SkillsProps {
  locale: Locale;
}

export default async function Skills({ locale }: SkillsProps) {
  const [about, sharedSkills] = await Promise.all([getAboutContent(), getSkillsContent()]);
  const { skills, languages } = about[locale];
  const languageNames = [...new Set(languages.items.map(({ name }) => name.trim()).filter(Boolean))];
  const groups = getSkillGroups(sharedSkills, !languages.hidden && languageNames.length > 0);

  return (
    <section id="skills" aria-labelledby="skills-title">
      <h2 id="skills-title" className="mb-5 font-mono text-xs font-bold uppercase tracking-widest text-primary sm:mb-6 min-[1920px]:text-[0.8125rem]">
        {skills.title}
      </h2>
      <div className="grid gap-5 sm:gap-6 min-[2560px]:gap-8">
        {groups.map((group) => {
          const title = group ? skills.categories[group.id] : languages.title;
          if (!title) return null;

          return (
            <div key={group ? `skill-${group.id}` : "languages"} className="grid gap-1.5">
              <h3 className="text-sm font-bold text-foreground min-[1920px]:text-base min-[2560px]:text-lg">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-600 min-[1536px]:text-base min-[1920px]:text-lg">
                {(group?.items ?? languageNames).join(" · ")}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
