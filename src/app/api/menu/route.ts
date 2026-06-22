import { NextResponse } from "next/server";
import { readData } from "@/lib/data";

/**
 * GET /api/menu
 * Public endpoint (no auth) that returns the RUNTIME menu.json data.
 * This ensures the homepage always shows the latest menu data
 * (including changes made via admin panel), not the build-time static copy.
 *
 * Usage on homepage:
 *   const res = await fetch("/api/menu");
 *   const { data } = await res.json();
 *   // data = array of menu categories with items
 */
export async function GET() {
  try {
    const data = readData("menu");
    return NextResponse.json({ data }, {
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to read menu data" },
      { status: 500 }
    );
  }
}
