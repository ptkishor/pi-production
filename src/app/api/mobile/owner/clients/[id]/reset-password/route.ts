import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const resetSchema = z.object({
  newPassword: z.string().min(6).max(128),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { id } = await context.params;
  const parsed = resetSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }

  const client = await prisma.client.findUnique({ where: { id }, select: { userId: true } });
  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({
    where: { id: client.userId },
    data: { passwordHash },
  });

  return NextResponse.json({ ok: true, message: "Client password updated." });
}
