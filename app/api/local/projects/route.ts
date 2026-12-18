import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { hasValidProjectDates, isProjectImage, maxProjectImages } from "@/lib/projects";
import type { SharedProjects } from "@/lib/types";
import { writeLocalContent } from "@/server/local-content";

export const runtime = "nodejs";

function developmentOnly() {
  if (process.env.NODE_ENV === "development") return null;
  return NextResponse.json({ error: "Local content editing is disabled in production." }, { status: 403 });
}

export async function PUT(request: Request) {
  const blocked = developmentOnly();
  if (blocked) return blocked;

  let content: SharedProjects;
  try {
    content = (await request.json()) as SharedProjects;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(content?.items)) {
    return NextResponse.json({ error: "Invalid projects payload." }, { status: 400 });
  }

  const sectionIds = content.sectionIds === undefined ? [] : content.sectionIds;
  if (
    !Array.isArray(sectionIds) ||
    sectionIds.some((id) => typeof id !== "string" || !id.trim())
  ) {
    return NextResponse.json({ error: "Invalid project sections." }, { status: 400 });
  }

  const knownSections = new Set(sectionIds);
  if (
    knownSections.size !== sectionIds.length ||
    content.items.some((project) =>
      !project || (project.sectionId !== undefined && !knownSections.has(project.sectionId)),
    )
  ) {
    return NextResponse.json({ error: "Invalid project section assignment." }, { status: 400 });
  }

  if (content.items.some((project) => !hasValidProjectDates(project))) {
    return NextResponse.json({ error: "Invalid project dates." }, { status: 400 });
  }

  if (content.items.some((project) => {
    const { images } = project;
    return typeof project !== "object" || "image" in project || (images !== undefined && (
      !Array.isArray(images) || images.length > maxProjectImages || !images.every(isProjectImage)
    ));
  })) {
    return NextResponse.json({ error: "Invalid project images." }, { status: 400 });
  }

  const filePath = path.join(process.cwd(), "i18n", "shared", "projects.json");

  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await writeLocalContent(filePath, content);
    return NextResponse.json(content);
  } catch (error) {
    console.error("Failed to save shared Projects:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save shared Projects." },
      { status: 500 },
    );
  }
}
