import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { computePaymentStatus, requireOwnerAuth } from "@/lib/mobile-auth";

const updatePaymentSchema = z.object({
  title: z.string().trim().min(1).max(150),
  amount: z.number().int().positive(),
  paidAmount: z.number().int().min(0),
  status: z.enum(["PENDING", "PARTIAL", "PAID", "REFUNDED"]).nullable().optional(),
  dueDate: z.string().trim().max(60).nullable().optional(),
  method: z.string().trim().max(60).nullable().optional(),
  reference: z.string().trim().max(120).nullable().optional(),
  note: z.string().trim().max(500).nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { paymentId } = await context.params;
  const parsed = updatePaymentSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment update." }, { status: 400 });
  }

  const data = parsed.data;
  const status = computePaymentStatus(data.amount, data.paidAmount, data.status);

  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      title: data.title,
      amount: data.amount,
      paidAmount: data.paidAmount,
      status,
      dueDate: data.dueDate ?? null,
      method: data.method ?? null,
      reference: data.reference ?? null,
      note: data.note ?? null,
    },
  });

  return NextResponse.json({ payment });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  const result = await requireOwnerAuth(req);
  if ("error" in result) return result.error;

  const { paymentId } = await context.params;
  await prisma.payment.delete({ where: { id: paymentId } });
  return NextResponse.json({ ok: true, message: "Payment deleted." });
}
