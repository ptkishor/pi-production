import { NextRequest, NextResponse } from "next/server";
import { requireMobileAuth } from "@/lib/mobile-auth";

export async function GET(req: NextRequest) {
  const result = await requireMobileAuth(req);
  if ("error" in result) return result.error;

  return NextResponse.json({
    user: {
      id: result.auth.userId,
      email: result.auth.email,
      name: result.auth.name,
      role: result.auth.role,
      clientId: result.auth.clientId,
    },
  });
}
