import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const createGallerySchema = z.object({
  title: z.string().trim().min(1).max(150),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { id: clientId } = await context.params;
  const parsed = createGallerySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Gallery title is required." }, { status: 400 });
  }

  const gallery = await prisma.gallery.create({
    data: { clientId, title: parsed.data.title },
    include: { items: true },
  });

  return NextResponse.json({ gallery }, { status: 201 });
}
