import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [settingsRows, services, portfolio] = await Promise.all([
      prisma.siteSetting.findMany(),
      prisma.service.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.portfolioItem.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
    ]);

    const settings: Record<string, string> = {};
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    return NextResponse.json({ settings, services, portfolio });
  } catch (err) {
    console.error("Mobile public bootstrap error:", err);
    return NextResponse.json({ error: "Failed to load studio showcase." }, { status: 500 });
  }
}
