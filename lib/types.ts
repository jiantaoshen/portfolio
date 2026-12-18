import type { Locale } from "@/lib/locales";
import type { Value } from "platejs";

export type SharedSkillGroup = {
  id: string;
  items: string[];
};

export type SharedSkills = {
  items: SharedSkillGroup[];
  languagesPosition?: number;
};

export type SharedProjectTechnologyGroup = {
  id: string;
  items: string[];
};

export type ProjectImage = {
  src: string;
  width: number;
  height: number;
};

export type SharedProject = {
  id: string;
  sectionId?: string;
  startDate?: string;
  endDate?: string;
  images?: ProjectImage[];
  githubUrl: string;
  liveUrl: string;
  technologyGroups: SharedProjectTechnologyGroup[];
};

export type SharedProjects = {
  items: SharedProject[];
  sectionIds?: string[];
};

export type AboutProject = {
  title: string;
  description: string;
  document?: Value;
  technologyCategories: Record<string, string>;
};

export type AboutLanguageItem = {
  id: string;
  name: string;
  proficiency?: string;
};

export type AboutEducationItem = {
  period: string;
  degree: string;
  school: string;
  description: string;
  thesis?: string;
  thesisUrl?: string;
};

export type AboutContent = {
  hero: {
    titleBefore: string;
    titleHighlight: string;
  };
  about: {
    description: string;
  };
  projects: {
    title: string;
    sectionTitles?: Record<string, string>;
    items: Record<string, AboutProject>;
  };
  skills: {
    title: string;
    categories: Record<string, string>;
  };
  languages: {
    title: string;
    items: AboutLanguageItem[];
    hidden?: boolean;
  };
  education: {
    title: string;
    items: AboutEducationItem[];
  };
};

export type AboutByLocale = Record<Locale, AboutContent>;
export type CareerSnapshot = {
  about: AboutByLocale;
  skills: SharedSkills;
  projects: SharedProjects;
};
