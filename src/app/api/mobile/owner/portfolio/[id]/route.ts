import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const httpsUrl = z
  .string()
  .trim()
  .url()
  .refine((val) => val.startsWith("https://"), "URL must start with https://");

const updateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  category: z.string().trim().min(1).max(80),
  division: z.enum(["PI", "CINE_ISHANT", "PRNX"]),
  type: z.enum(["IMAGE", "YOUTUBE", "VIMEO"]),
  url: httpsUrl,
  thumbnailUrl: httpsUrl.nullable().optional(),
  isPlaceholder: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { id } = await context.params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid portfolio update." }, { status: 400 });
  }

  const item = await prisma.portfolioItem.update({
    where: { id },
    data: {
      ...parsed.data,
      thumbnailUrl: parsed.data.thumbnailUrl ?? null,
    },
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { id } = await context.params;
  await prisma.portfolioItem.delete({ where: { id } });
  return NextResponse.json({ ok: true, message: "Portfolio item deleted." });
}
