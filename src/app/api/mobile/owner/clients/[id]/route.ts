import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { id } = await context.params;
  const client = await prisma.client.findUnique({ where: { id }, select: { id: true, userId: true } });
  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.galleryItem.deleteMany({ where: { gallery: { clientId: client.id } } });
    await tx.gallery.deleteMany({ where: { clientId: client.id } });
    await tx.payment.deleteMany({ where: { clientId: client.id } });
    await tx.booking.updateMany({ where: { clientId: client.id }, data: { clientId: null } });
    await tx.client.delete({ where: { id: client.id } });
    await tx.user.delete({ where: { id: client.userId } });
  });

  return NextResponse.json({ ok: true, message: "Client deleted." });
}
