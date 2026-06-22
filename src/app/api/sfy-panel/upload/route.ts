import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

/**
 * POST /api/sfy-panel/upload
 * Uploads a food image to public/images/menu/
 * Auto-generates filename from dish name (slugified) + timestamp suffix
 *
 * Form data:
 *   - file: File (PNG/JPG/WebP)
 *   - dishName: string (optional, used for slug generation)
 *
 * Returns: { success: true, imgKey: "generated_name" }
 * The imgKey is WITHOUT extension (matching menu.json format).
 * Image is saved as {imgKey}.png
 */
export async function POST(req: NextRequest) {
  // Auth check
  const token = req.cookies.get("admin_token")?.value;
  if (!token || !verifyToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const dishName = formData.get("dishName") as string | null;
    const targetPath = formData.get("targetPath") as string | null; // e.g. "/promo/promo1.jpg"

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid file type: ${file.type}. Allowed: PNG, JPG, WebP` },
        { status: 400 }
      );
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File too large. Max 10MB" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // If targetPath provided (e.g. "/promo/promo1.jpg"), save to exact path (overwrite existing)
    if (targetPath) {
      // Security: only allow paths under /public/
      const cleanPath = targetPath.replace(/^\//, ""); // remove leading /
      if (cleanPath.includes("..")) {
        return NextResponse.json({ error: "Invalid path" }, { status: 400 });
      }
      const fullPath = path.join(process.cwd(), "public", cleanPath);
      const dir = path.dirname(fullPath);
      if (!existsSync(dir)) {
        await mkdir(dir, { recursive: true });
      }
      await writeFile(fullPath, buffer);
      return NextResponse.json({
        success: true,
        imgKey: cleanPath,
        filename: path.basename(cleanPath),
        size: file.size,
      });
    }

    // Otherwise: generate filename from dish name (for menu items)
    let baseName: string;
    if (dishName) {
      baseName = dishName
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s-]+/g, "_")
        .replace(/^_+|_+$/g, "");
    } else {
      baseName = "dish";
    }

    const timestamp = Date.now().toString(36);
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    const imgKey = `${baseName}_${timestamp}${randomSuffix}`;

    const uploadDir = path.join(process.cwd(), "public", "images", "menu");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, `${imgKey}.png`);
    await writeFile(filePath, buffer);

    // ALSO save to source public dir (so file survives rebuild)
    const sourceDir = path.resolve(process.cwd(), "..", "..", "public", "images", "menu");
    if (existsSync(sourceDir)) {
      try {
        await writeFile(path.join(sourceDir, `${imgKey}.png`), buffer);
      } catch {}
    }

    return NextResponse.json({
      success: true,
      imgKey,
      filename: `${imgKey}.png`,
      size: file.size,
    });
  } catch (e) {
    console.error("Upload error:", e);
    return NextResponse.json(
      { error: "Upload failed: " + (e as Error).message },
      { status: 500 }
    );
  }
}
