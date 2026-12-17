import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import type { SharedSkills } from "@/lib/types";
import { writeLocalContent } from "@/server/local-content";

export const runtime = "nodejs";

function developmentOnly() {
  if (process.env.NODE_ENV === "development") return null;
  return NextResponse.json({ error: "Local content editing is disabled in production." }, { status: 403 });
}

export async function PUT(request: Request) {
  const blocked = developmentOnly();
  if (blocked) return blocked;

  let content: SharedSkills;
  try {
    content = (await request.json()) as SharedSkills;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(content?.items)) {
    return NextResponse.json({ error: "Invalid skills payload." }, { status: 400 });
  }

  const { languagesPosition } = content;
  if (
    languagesPosition !== undefined &&
    (!Number.isInteger(languagesPosition) || languagesPosition < 0 || languagesPosition > content.items.length)
  ) {
    return NextResponse.json({ error: "Invalid language category position." }, { status: 400 });
  }

  const filePath = path.join(process.cwd(), "i18n", "shared", "skills.json");

  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await writeLocalContent(filePath, content);
    return NextResponse.json(content);
  } catch (error) {
    console.error("Failed to save shared Skills:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save shared Skills." },
      { status: 500 },
    );
  }
}
