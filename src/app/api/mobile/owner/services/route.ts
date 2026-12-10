import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const serviceSchema = z.object({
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
  sortOrder: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const services = await prisma.service.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const parsed = serviceSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service details." }, { status: 400 });
  }

  const service = await prisma.service.create({
    data: {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl ?? null,
    },
  });
  return NextResponse.json({ service }, { status: 201 });
}
