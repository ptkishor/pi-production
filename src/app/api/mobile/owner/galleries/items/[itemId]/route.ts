import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ itemId: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { itemId } = await context.params;
  await prisma.galleryItem.delete({ where: { id: itemId } });
  return NextResponse.json({ ok: true, message: "Gallery item removed." });
}
