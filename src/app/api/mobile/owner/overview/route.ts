import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnerAuth } from "@/lib/mobile-auth";

export async function GET(req: NextRequest) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  try {
    const [newBookingsCount, totalClientsCount, portfolioItemsCount, payments, recentNewBookings] =
      await Promise.all([
        prisma.booking.count({ where: { status: "NEW" } }),
        prisma.client.count(),
        prisma.portfolioItem.count({ where: { isPlaceholder: false } }),
        prisma.payment.findMany({ select: { amount: true, paidAmount: true, status: true } }),
        prisma.booking.findMany({
          where: { status: "NEW" },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ]);

    const outstandingBalanceInr = payments.reduce((sum, p) => {
      if (p.status === "REFUNDED") return sum;
      return sum + Math.max(0, p.amount - p.paidAmount);
    }, 0);

    return NextResponse.json({
      newBookingsCount,
      totalClientsCount,
      portfolioItemsCount,
      outstandingBalanceInr,
      recentNewBookings,
    });
  } catch (err) {
    console.error("Owner overview error:", err);
    return NextResponse.json({ error: "Failed to load studio overview." }, { status: 500 });
  }
}
