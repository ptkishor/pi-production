import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

export async function DELETE(
  req: NextRequest,
  context: { params: { galleryId: string } }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { galleryId } = context.params;
  await prisma.$transaction([
    prisma.galleryItem.deleteMany({ where: { galleryId } }),
    prisma.gallery.delete({ where: { id: galleryId } }),
  ]);
  return NextResponse.json({ ok: true, message: "Gallery deleted." });
}
