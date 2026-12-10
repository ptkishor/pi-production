import { Division, MediaType } from "@prisma/client";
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

  const items = await db.portfolioItem.findMany({
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
  });
  return jsonOk({ items });
}

const createSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).optional(),
  category: z.string().min(1),
  division: z.enum(["PI", "CINE_ISHANT", "PRNX"]).default("PI"),
  type: z.enum(["IMAGE", "YOUTUBE", "VIMEO"]).default("IMAGE"),
  url: z.string().min(1).optional(),
  urls: z.array(z.string().min(1)).optional(),
  thumbnailUrl: z.string().optional().nullable(),
  isPlaceholder: z.boolean().default(false),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export async function POST(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonErr("Invalid portfolio item", 400);
  const d = parsed.data;

  if (d.urls && d.urls.length > 0) {
    const maxSort = await db.portfolioItem.aggregate({
      _max: { sortOrder: true },
    });
    const base = (maxSort._max.sortOrder ?? 0) + 1;
    const prefix = d.title?.trim() || d.category.trim();
    await db.portfolioItem.createMany({
      data: d.urls.map((url, idx) => ({
        title: d.urls!.length === 1 ? prefix : `${prefix} #${idx + 1}`,
        category: d.category.trim(),
        division: d.division as Division,
        type: "IMAGE" as MediaType,
        url: url.trim(),
        isPlaceholder: d.isPlaceholder,
        featured: d.featured,
        sortOrder: base + idx,
      })),
    });
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/portfolio");
    return jsonOk({ ok: true }, 201);
  }

  if (!d.url || !d.title) {
    return jsonErr("title and url are required", 400);
  }

  const data = {
    title: d.title.trim(),
    category: d.category.trim(),
    division: d.division as Division,
    type: d.type as MediaType,
    url: d.url.trim(),
    thumbnailUrl: d.thumbnailUrl?.trim() || null,
    isPlaceholder: d.isPlaceholder,
    featured: d.featured,
    sortOrder: d.sortOrder,
  };

  const item = d.id
    ? await db.portfolioItem.update({ where: { id: d.id }, data })
    : await db.portfolioItem.create({ data });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/portfolio");
  return jsonOk({ item }, d.id ? 200 : 201);
}

export async function DELETE(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return jsonErr("id required", 400);

  await db.portfolioItem.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/portfolio");
  return jsonOk({ ok: true });
}
