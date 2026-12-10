import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const createClientSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(6).max(128),
  phone: z.string().trim().max(40).nullable().optional(),
  eventType: z.string().trim().max(100).nullable().optional(),
  eventDate: z.string().trim().max(60).nullable().optional(),
  location: z.string().trim().max(150).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export async function GET(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  // Ensure any registered User with role CLIENT who doesn't yet have a Client profile row is included
  const unlinkedClientUsers = await prisma.user.findMany({
    where: { role: "CLIENT", client: null },
    select: { id: true },
  });
  if (unlinkedClientUsers.length > 0) {
    await prisma.client.createMany({
      data: unlinkedClientUsers.map((u) => ({ userId: u.id })),
      skipDuplicates: true,
    });
  }

  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, email: true, name: true, role: true } },
      galleries: {
        orderBy: { createdAt: "desc" },
        include: { items: { orderBy: { sortOrder: "asc" } } },
      },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  return NextResponse.json({ clients });
}

export async function POST(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const parsed = createClientSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid client fields." }, { status: 400 });
  }

  const data = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  // Create User + Client atomically in one Prisma transaction
  const client = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash,
        role: "CLIENT",
      },
    });
    return tx.client.create({
      data: {
        userId: user.id,
        phone: data.phone ?? null,
        eventType: data.eventType ?? null,
        eventDate: data.eventDate ?? null,
        location: data.location ?? null,
        notes: data.notes ?? null,
      },
      include: {
        user: { select: { id: true, email: true, name: true, role: true } },
        galleries: { include: { items: true } },
        payments: true,
      },
    });
  });

  return NextResponse.json({ client }, { status: 201 });
}
