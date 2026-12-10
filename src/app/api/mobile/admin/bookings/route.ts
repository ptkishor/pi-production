import { BookingStatus } from "@prisma/client";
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

  const bookings = await db.booking.findMany({
    orderBy: { createdAt: "desc" },
  });
  return jsonOk({ bookings });
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"]),
});

export async function PATCH(req: Request) {
  const user = await getMobileUser(req);
  if (user?.role !== "OWNER") return jsonErr("Unauthorised", 401);

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonErr("Invalid booking update", 400);

  const booking = await db.booking.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status as BookingStatus },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
  return jsonOk({ booking });
}
