import bcrypt from "bcryptjs";
import { MediaType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { corsOptions, getMobileUser, jsonErr, jsonOk } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return corsOptions();
}

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const client = await db.client.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      galleries: {
        orderBy: { createdAt: "desc" },
        include: { items: { orderBy: { sortOrder: "asc" } } },
      },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!client) return jsonErr("Client not found", 404);
  return jsonOk({ client });
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("resetPassword"),
    password: z.string().min(8),
  }),
  z.object({
    action: z.literal("createGallery"),
    title: z.string().min(1),
  }),
  z.object({
    action: z.literal("addGalleryItems"),
    galleryId: z.string().min(1),
    type: z.enum(["IMAGE", "YOUTUBE", "VIMEO"]).default("IMAGE"),
    urls: z.array(z.string().min(1)).min(1),
    caption: z.string().optional(),
  }),
  z.object({
    action: z.literal("savePayment"),
    id: z.string().optional(),
    title: z.string().min(1),
    amount: z.number().nonnegative(),
    paidAmount: z.number().nonnegative().default(0),
    dueDate: z.string().optional(),
    method: z.string().optional(),
    reference: z.string().optional(),
    note: z.string().optional(),
  }),
]);

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const client = await db.client.findUnique({ where: { id: params.id } });
  if (!client) return jsonErr("Client not found", 404);

  const parsed = actionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonErr("Invalid payload", 400);
  const d = parsed.data;

  if (d.action === "resetPassword") {
    await db.user.update({
      where: { id: client.userId },
      data: { passwordHash: await bcrypt.hash(d.password, 12) },
    });
    return jsonOk({ ok: true });
  }

  if (d.action === "createGallery") {
    const gallery = await db.gallery.create({
      data: { clientId: client.id, title: d.title.trim() },
    });
    revalidatePath(`/admin/clients/${client.id}`);
    return jsonOk({ gallery }, 201);
  }

  if (d.action === "addGalleryItems") {
    const maxSort = await db.galleryItem.aggregate({
      where: { galleryId: d.galleryId },
      _max: { sortOrder: true },
    });
    const base = (maxSort._max.sortOrder ?? 0) + 1;
    await db.galleryItem.createMany({
      data: d.urls.map((url, idx) => ({
        galleryId: d.galleryId,
        type: d.type as MediaType,
        url: url.trim(),
        caption: d.caption?.trim() || null,
        sortOrder: base + idx,
      })),
    });
    revalidatePath(`/admin/clients/${client.id}`);
    revalidatePath("/portal");
    return jsonOk({ ok: true }, 201);
  }

  const amount = Math.round(d.amount);
  const paidAmount = Math.round(d.paidAmount);
  const status =
    paidAmount <= 0 ? "PENDING" : paidAmount >= amount ? "PAID" : "PARTIAL";
  const paymentData = {
    clientId: client.id,
    title: d.title.trim(),
    amount,
    paidAmount,
    status: status as "PENDING" | "PARTIAL" | "PAID",
    dueDate: d.dueDate ? new Date(d.dueDate) : null,
    method: d.method?.trim() || null,
    reference: d.reference?.trim() || null,
    note: d.note?.trim() || null,
  };
  const payment = d.id
    ? await db.payment.update({ where: { id: d.id }, data: paymentData })
    : await db.payment.create({ data: paymentData });

  revalidatePath("/admin");
  revalidatePath(`/admin/clients/${client.id}`);
  revalidatePath("/portal");
  return jsonOk({ payment });
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const url = new URL(req.url);
  const galleryItemId = url.searchParams.get("galleryItemId");
  const paymentId = url.searchParams.get("paymentId");

  if (galleryItemId) {
    await db.galleryItem.delete({ where: { id: galleryItemId } });
    revalidatePath(`/admin/clients/${params.id}`);
    revalidatePath("/portal");
    return jsonOk({ ok: true });
  }
  if (paymentId) {
    await db.payment.delete({ where: { id: paymentId } });
    revalidatePath("/admin");
    revalidatePath(`/admin/clients/${params.id}`);
    revalidatePath("/portal");
    return jsonOk({ ok: true });
  }
  return jsonErr("galleryItemId or paymentId required", 400);
}
