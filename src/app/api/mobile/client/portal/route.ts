import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClientAuth } from "@/lib/mobile-auth";

export async function GET(req: NextRequest) {
  const result = await requireClientAuth(req);
  if ("error" in result) return result.error;

  try {
    // Strictly scoped to the authenticated client's own clientId
    const [client, supportSettings] = await Promise.all([
      prisma.client.findUnique({
        where: { id: result.auth.clientId },
        include: {
          user: { select: { id: true, email: true, name: true, role: true } },
          galleries: {
            orderBy: { createdAt: "desc" },
            include: {
              items: { orderBy: { sortOrder: "asc" } },
            },
          },
          payments: {
            orderBy: { createdAt: "desc" },
          },
        },
      }),
      prisma.siteSetting.findMany({
        where: {
          key: {
            in: [
              "whatsappPrimary",
              "whatsappSecondary",
              "phonePrimaryLabel",
              "phoneSecondaryLabel",
            ],
          },
        },
      }),
    ]);

    if (!client) {
      return NextResponse.json({ error: "Client profile not found." }, { status: 404 });
    }

    const total = client.payments.reduce((acc, p) => acc + p.amount, 0);
    const paid = client.payments.reduce((acc, p) => acc + p.paidAmount, 0);
    const balance = Math.max(0, total - paid);

    const supportMap = Object.fromEntries(supportSettings.map((s) => [s.key, s.value]));

    return NextResponse.json({
      client,
      totals: { total, paid, balance },
      support: {
        whatsappPrimary: supportMap.whatsappPrimary ?? null,
        whatsappSecondary: supportMap.whatsappSecondary ?? null,
        phonePrimaryLabel: supportMap.phonePrimaryLabel ?? null,
        phoneSecondaryLabel: supportMap.phoneSecondaryLabel ?? null,
      },
    });
  } catch (err) {
    console.error("Client portal fetch error:", err);
    return NextResponse.json({ error: "Failed to load client portal." }, { status: 500 });
  }
}
