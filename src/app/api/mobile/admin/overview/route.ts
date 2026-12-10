import { db } from "@/lib/prisma";
import { corsOptions, getMobileUser, jsonErr, jsonOk } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return corsOptions();
}

export async function GET(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const [newBookings, clients, livePortfolio, payments] = await Promise.all([
    db.booking.count({ where: { status: "NEW" } }),
    db.client.count(),
    db.portfolioItem.count({ where: { isPlaceholder: false } }),
    db.payment.aggregate({ _sum: { amount: true, paidAmount: true } }),
  ]);

  const outstanding =
    (payments._sum.amount ?? 0) - (payments._sum.paidAmount ?? 0);

  return jsonOk({
    newBookings,
    clients,
    livePortfolio,
    outstanding,
  });
}
