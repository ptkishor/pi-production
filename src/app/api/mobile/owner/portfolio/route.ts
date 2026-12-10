import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

const httpsUrl = z
  .string()
  .trim()
  .url()
  .refine((val) => val.startsWith("https://"), "URL must start with https://");

const itemSchema = z.object({
  title: z.string().trim().min(1).max(160),
  category: z.string().trim().min(1).max(80),
  division: z.enum(["PI", "CINE_ISHANT", "PRNX"]),
  type: z.enum(["IMAGE", "YOUTUBE", "VIMEO"]),
  url: httpsUrl,
  thumbnailUrl: httpsUrl.nullable().optional(),
  isPlaceholder: z.boolean().default(false),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

const bulkPortfolioSchema = z.object({
  items: z.array(itemSchema).min(1).max(50),
});

export async function GET(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const items = await prisma.portfolioItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const parsed = bulkPortfolioSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid portfolio item payload." }, { status: 400 });
  }

  const created = await prisma.$transaction(
    parsed.data.items.map((item) =>
      prisma.portfolioItem.create({
        data: {
          title: item.title,
          category: item.category,
          division: item.division,
          type: item.type,
          url: item.url,
          thumbnailUrl: item.thumbnailUrl ?? null,
          isPlaceholder: item.isPlaceholder,
          featured: item.featured,
          sortOrder: item.sortOrder,
        },
      })
    )
  );

  return NextResponse.json({ items: created }, { status: 201 });
}
