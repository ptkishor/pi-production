import { db } from "@/lib/prisma";
import { getSiteContent } from "@/lib/site-content";
import { corsOptions, getMobileUser, jsonErr, jsonOk } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return corsOptions();
}

export async function GET(req: Request) {
  const user = await getMobileUser(req);
  if (!user) return jsonErr("Unauthorised", 401);
  if (!user.clientId) {
    return jsonErr("No client profile linked to this account.", 403);
  }

  const [client, site] = await Promise.all([
    db.client.findUnique({
      where: { id: user.clientId },
      include: {
        user: { select: { id: true, name: true, email: true } },
        galleries: {
          orderBy: { createdAt: "desc" },
          include: { items: { orderBy: { sortOrder: "asc" } } },
        },
        payments: { orderBy: { createdAt: "desc" } },
      },
    }),
    getSiteContent(),
  ]);

  if (!client) return jsonErr("Client record not found.", 404);

  const total = client.payments.reduce((a, p) => a + p.amount, 0);
  const paid = client.payments.reduce((a, p) => a + p.paidAmount, 0);

  return jsonOk({
    client,
    summary: { total, paid, balance: total - paid },
    support: {
      whatsappPrimary: site.whatsappPrimary,
      whatsappSecondary: site.whatsappSecondary,
      phonePrimaryLabel: site.phonePrimaryLabel,
      phoneSecondaryLabel: site.phoneSecondaryLabel,
    },
  });
}
