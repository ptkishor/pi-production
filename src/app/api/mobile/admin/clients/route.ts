import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { corsOptions, getMobileUser, jsonErr, jsonOk } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return corsOptions();
}

export async function GET(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const clients = await db.client.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      _count: { select: { galleries: true, payments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return jsonOk({ clients });
}

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional(),
  eventType: z.string().optional(),
  eventDate: z.string().optional(),
  location: z.string().optional(),
});

export async function POST(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return jsonErr("Invalid client details (password min 8 chars)", 400);
  }
  const d = parsed.data;
  const email = d.email.trim().toLowerCase();

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return jsonErr("A user with this email already exists.", 409);
  }

  const created = await db.user.create({
    data: {
      email,
      name: d.name.trim(),
      passwordHash: await bcrypt.hash(d.password, 12),
      role: "CLIENT",
      client: {
        create: {
          phone: d.phone?.trim() || null,
          eventType: d.eventType?.trim() || null,
          location: d.location?.trim() || null,
          eventDate: d.eventDate ? new Date(d.eventDate) : null,
        },
      },
    },
    include: { client: true },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/clients");
  return jsonOk({ client: created.client }, 201);
}

export async function DELETE(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  if (!userId) return jsonErr("userId required", 400);

  await db.user.delete({ where: { id: userId } });
  revalidatePath("/admin");
  revalidatePath("/admin/clients");
  return jsonOk({ ok: true });
}
