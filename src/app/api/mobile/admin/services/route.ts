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

  const services = await db.service.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return jsonOk({ services });
}

const schema = z.object({
  id: z.string().optional(),
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  imageUrl: z.string().default("/brand/placeholder-service.jpg"),
  sortOrder: z.number().int().default(0),
  active: z.boolean().default(true),
});

export async function POST(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonErr("Invalid service payload", 400);
  const d = parsed.data;

  const data = {
    slug: d.slug.trim(),
    title: d.title.trim(),
    description: d.description.trim(),
    imageUrl: d.imageUrl.trim() || "/brand/placeholder-service.jpg",
    sortOrder: d.sortOrder,
    active: d.active,
  };

  const service = d.id
    ? await db.service.update({ where: { id: d.id }, data })
    : await db.service.create({ data });

  revalidatePath("/");
  revalidatePath("/admin/services");
  return jsonOk({ service }, d.id ? 200 : 201);
}

export async function DELETE(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return jsonErr("id required", 400);

  await db.service.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/services");
  return jsonOk({ ok: true });
}
