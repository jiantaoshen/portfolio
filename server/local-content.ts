import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { connection } from "next/server";

export async function readLocalContent<T>(bundled: T, ...segments: string[]): Promise<T> {
  if (process.env.NODE_ENV !== "development") return bundled;

  await connection();
  const file = await readFile(path.join(process.cwd(), ...segments), "utf8");
  return JSON.parse(file) as T;
}

export async function writeLocalContent(filePath: string, value: unknown) {
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;

  try {
    await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, {
      encoding: "utf8",
      flag: "wx",
    });
    await rename(temporaryPath, filePath);
  } finally {
    await rm(temporaryPath, { force: true }).catch(() => undefined);
  }
}
