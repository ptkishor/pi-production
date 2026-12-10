import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";
import { getSiteContent, SITE_DEFAULTS } from "@/lib/site-content";
import { corsOptions, getMobileUser, jsonErr, jsonOk } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return corsOptions();
}

export async function GET(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const settings = await getSiteContent();
  return jsonOk({ settings });
}

export async function PUT(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body !== "object") {
    return jsonErr("Invalid settings payload", 400);
  }

  const allowedKeys = new Set(Object.keys(SITE_DEFAULTS));
  for (const [key, value] of Object.entries(body)) {
    if (allowedKeys.has(key) && typeof value === "string") {
      await db.siteSetting.upsert({
        where: { key },
        update: { value: value.trim() },
        create: { key, value: value.trim() },
      });
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  const settings = await getSiteContent();
  return jsonOk({ settings });
}
