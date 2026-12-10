import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const settingsUpdateSchema = z.object({
  settings: z.record(z.string().min(1).max(80), z.string().max(4000)),
});

export async function GET(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const rows = await prisma.siteSetting.findMany();
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const parsed = settingsUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid site settings payload." }, { status: 400 });
  }

  const entries = Object.entries(parsed.data.settings);
  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );

  const rows = await prisma.siteSetting.findMany();
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  return NextResponse.json({ settings });
}
