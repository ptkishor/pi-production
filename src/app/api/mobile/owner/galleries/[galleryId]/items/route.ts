import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const httpsUrl = z
  .string()
  .trim()
  .url()
  .refine((val) => val.startsWith("https://"), "URL must start with https://");

const bulkItemsSchema = z.object({
  items: z
    .array(
      z.object({
        type: z.enum(["IMAGE", "YOUTUBE", "VIMEO"]),
        url: httpsUrl,
        caption: z.string().trim().max(300).nullable().optional(),
        sortOrder: z.number().int().min(0).optional(),
      })
    )
    .min(1)
    .max(50),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ galleryId: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { galleryId } = await context.params;
  const parsed = bulkItemsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gallery media items." }, { status: 400 });
  }

  const existingCount = await prisma.galleryItem.count({ where: { galleryId } });

  await prisma.galleryItem.createMany({
    data: parsed.data.items.map((item, idx) => ({
      galleryId,
      type: item.type,
      url: item.url,
      caption: item.caption ?? null,
      sortOrder: item.sortOrder ?? existingCount + idx,
    })),
  });

  const gallery = await prisma.gallery.findUnique({
    where: { id: galleryId },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ gallery }, { status: 201 });
}
