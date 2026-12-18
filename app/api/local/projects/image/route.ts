import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { maxProjectImageBytes, projectImageTypes } from "@/lib/projects";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  if (
    process.env.NODE_ENV !== "development" ||
    !host || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host) ||
    (origin !== `http://${host}` && origin !== `https://${host}`)
  ) {
    return new Response(null, { status: 403 });
  }

  const mime = request.headers.get("content-type") ?? "";
  if (!projectImageTypes.includes(mime)) return new Response(null, { status: 415 });
  const size = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(size) || size <= 0) return new Response(null, { status: 400 });
  if (size > maxProjectImageBytes) return new Response(null, { status: 413 });

  const input = Buffer.from(await request.arrayBuffer());
  if (input.length !== size) return new Response(null, { status: 400 });

  let output;
  try {
    const image = sharp(input, { limitInputPixels: 24_000_000 });
    const { format, pages } = await image.metadata();
    if (mime !== `image/${format}` || (pages ?? 1) !== 1) {
      return new Response(null, { status: 415 });
    }

    output = await image
      .autoOrient()
      .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return new Response(null, { status: 422 });
  }

  const { data, info } = output;
  const name = createHash("sha256").update(data).digest("hex") + ".webp";
  const folder = path.join(process.cwd(), "public", "projects");
  await mkdir(folder, { recursive: true });
  try {
    await writeFile(path.join(folder, name), data, { flag: "wx" });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  return Response.json({ src: `/projects/${name}`, width: info.width, height: info.height });
}
