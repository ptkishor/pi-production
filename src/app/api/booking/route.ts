import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { CORS_HEADERS, corsOptions } from "@/lib/mobile-auth";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  eventType: z.string().min(2),
  eventDate: z.string().min(1),
  location: z.string().min(2),
  message: z.string().optional(),
});

export function OPTIONS() {
  return corsOptions();
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid form" },
      { status: 400, headers: CORS_HEADERS }
    );
  }
  const d = parsed.data;
  const eventDate = new Date(d.eventDate);
  if (Number.isNaN(eventDate.getTime())) {
    return NextResponse.json(
      { error: "Invalid event date" },
      { status: 400, headers: CORS_HEADERS }
    );
  }
  await db.booking.create({
    data: {
      name: d.name.trim(),
      phone: d.phone.trim(),
      eventType: d.eventType.trim(),
      eventDate,
      location: d.location.trim(),
      message: d.message?.trim() || null,
    },
  });
  return NextResponse.json({ ok: true }, { headers: CORS_HEADERS });
}
