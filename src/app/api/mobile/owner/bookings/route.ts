import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

export async function GET(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookings });
}
