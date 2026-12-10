import { db } from "@/lib/prisma";
import { getSiteContent } from "@/lib/site-content";
import { corsOptions, jsonOk } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return corsOptions();
}

export async function GET() {
  const [site, services, portfolio] = await Promise.all([
    getSiteContent(),
    db.service.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.portfolioItem.findMany({
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    }),
  ]);
  return jsonOk({ site, services, portfolio });
}
