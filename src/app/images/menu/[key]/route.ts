import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

/**
 * GET /images/menu/[key]
 * Serves menu images from the filesystem (supports both pre-built and runtime-uploaded images).
 * This route handles dynamic file serving that Next.js standalone static serving misses.
 *
 * Tries multiple locations:
 * 1. {cwd}/public/images/menu/{key}.png (standalone mode)
 * 2. {projectRoot}/public/images/menu/{key}.png (dev mode)
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;

  // Strip query params (e.g. ?v=123456 for cache-busting)
  const cleanKey = key.split("?")[0];

  // Strip file extension if present (e.g. "hakau_treasure.png" → "hakau_treasure")
  const keyWithoutExt = cleanKey.replace(/\.(png|jpg|jpeg|webp)$/i, "");

  // Security: prevent path traversal
  if (keyWithoutExt.includes("..") || keyWithoutExt.includes("/") || keyWithoutExt.includes("\\")) {
    return NextResponse.json({ error: "Invalid key" }, { status: 400 });
  }

  // Try .png extension first, then .jpg, .webp
  const extensions = ["png", "jpg", "jpeg", "webp"];

  for (const ext of extensions) {
    const fileName = `${keyWithoutExt}.${ext}`;

    // Try standalone cwd
    const standalonePath = path.join(process.cwd(), "public", "images", "menu", fileName);
    if (existsSync(standalonePath)) {
      const buffer = await readFile(standalonePath);
      const contentType =
        ext === "png" ? "image/png" :
        ext === "webp" ? "image/webp" :
        "image/jpeg";
      // Cache for 1 year, but allow revalidation (so cache-buster ?v= still works)
      return new NextResponse(buffer, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=60, must-revalidate",
        },
      });
    }

    // Try project root (for dev mode)
    const projectPath = path.join(process.cwd(), "..", "..", "public", "images", "menu", fileName);
    if (existsSync(projectPath)) {
      const buffer = await readFile(projectPath);
      const contentType =
        ext === "png" ? "image/png" :
        ext === "webp" ? "image/webp" :
        "image/jpeg";
      return new NextResponse(buffer, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=60, must-revalidate",
        },
      });
    }
  }

  return NextResponse.json({ error: "Image not found" }, { status: 404 });
}
