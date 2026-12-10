import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const serviceUpdateSchema = z.object({
  slug: z.string().trim().min(1).max(100).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(1).max(140),
  description: z.string().trim().min(1).max(2000),
  imageUrl: z
    .string()
    .trim()
    .url()
    .refine((v) => v.startsWith("https://"))
    .nullable()
    .optional(),
  sortOrder: z.number().int().min(0),
  active: z.boolean(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { id } = await context.params;
  const parsed = serviceUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service update." }, { status: 400 });
  }

  const service = await prisma.service.update({
    where: { id },
    data: {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl ?? null,
    },
  });
  return NextResponse.json({ service });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { id } = await context.params;
  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ ok: true, message: "Service deleted." });
}
