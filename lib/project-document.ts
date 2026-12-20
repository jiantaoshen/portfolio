import type { Value } from "platejs";
import { locales } from "@/lib/locales";
import type { AboutByLocale } from "@/lib/types";

export type ProjectHeading = {
  id: string;
  title: string;
  level: 2 | 3;
};

// Plate stores headings as blocks; use their positions to avoid duplicate IDs
// when several headings have the same title or use different languages.
export function getDocumentHeadingId(index: number) {
  return `document-heading-${index + 1}`;
}

export function getDocumentHeadings(value: Value): ProjectHeading[] {
  return value.flatMap((block, index) => {
    const level = block.type === "h2" ? 2 : block.type === "h3" ? 3 : undefined;
    if (!level) return [];

    const title = block.children.map((child) => typeof child.text === "string" ? child.text : "").join("").trim();
    return title ? [{ id: getDocumentHeadingId(index), title, level }] : [];
  });
}

export function isProjectDocument(value: unknown): value is Value {
  return Array.isArray(value) && value.length <= 500 && value.every((block) =>
    block && typeof block === "object" &&
    ["p", "h2", "h3", "blockquote"].includes(block.type) &&
    Array.isArray(block.children) && block.children.length > 0 && block.children.length <= 500 &&
    block.children.every((leaf: unknown) =>
      leaf !== null && typeof leaf === "object" && "text" in leaf &&
      typeof leaf.text === "string" && leaf.text.length <= 100_000 && !("children" in leaf),
    ),
  );
}

export function hasProjectDocument(value?: Value): value is Value {
  return isProjectDocument(value) && value.some((block) => block.children.some(
    (child) => typeof child.text === "string" && child.text.trim().length > 0,
  ));
}

export function getProjectDocumentLocales(about: AboutByLocale, id: string) {
  return locales.filter((locale) => hasProjectDocument(about[locale].projects.items[id]?.document));
}
