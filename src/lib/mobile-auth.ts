import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";

// Uses MOBILE_JWT_SECRET or NEXTAUTH_SECRET from server env; ephemeral fallback avoids hardcoded secrets.
const ephemeralFallbackSecret = crypto.randomBytes(32).toString("hex");

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.MOBILE_JWT_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    ephemeralFallbackSecret;
  return new TextEncoder().encode(secret);
}

const allowedOrigin =
  process.env.MOBILE_CORS_ORIGIN?.trim() ||
  process.env.NEXTAUTH_URL?.trim() ||
  "https://pi-production.vercel.app";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export function corsOptions(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export interface MobileAuthContext {
  userId: string;
  id: string;
  email: string;
  name: string;
  role: Role;
  clientId: string | null;
}

export async function signMobileToken(payload: {
  userId: string;
  role: Role;
  clientId: string | null;
}): Promise<string> {
  return new SignJWT({
    role: payload.role,
    clientId: payload.clientId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecretKey());
}

export async function authenticateMobileRequest(
  req: Request | NextRequest
): Promise<MobileAuthContext | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    const userId = payload.sub;
    if (!userId) return null;

    // Re-verify live user & role from Postgres so deleted users cannot continue using tokens
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        client: { select: { id: true } },
      },
    });

    if (!user) return null;
    return {
      userId: user.id,
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      clientId: user.client?.id ?? null,
    };
  } catch {
    return null;
  }
}

// Backwards-compatible alias used by existing src/app/api/upload/route.ts
export async function getMobileUser(
  req: Request | NextRequest
): Promise<MobileAuthContext | null> {
  return authenticateMobileRequest(req);
}

export async function requireMobileAuth(
  req: Request | NextRequest
): Promise<{ auth: MobileAuthContext } | { error: NextResponse }> {
  const auth = await authenticateMobileRequest(req);
  if (!auth) {
    return {
      error: NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 }),
    };
  }
  return { auth };
}

export async function requireOwnerAuth(
  req: Request | NextRequest
): Promise<{ auth: MobileAuthContext } | { error: NextResponse }> {
  const res = await requireMobileAuth(req);
  if ("error" in res) return res;
  if (res.auth.role !== "OWNER") {
    return {
      error: NextResponse.json({ error: "Forbidden. Owner access required." }, { status: 403 }),
    };
  }
  return res;
}

export async function requireClientAuth(
  req: Request | NextRequest
): Promise<{ auth: MobileAuthContext & { clientId: string } } | { error: NextResponse }> {
  const res = await requireMobileAuth(req);
  if ("error" in res) return res;
  if (res.auth.role !== "CLIENT") {
    return {
      error: NextResponse.json({ error: "Forbidden. Client portal account required." }, { status: 403 }),
    };
  }
  let clientId = res.auth.clientId;
  if (!clientId) {
    const created = await prisma.client.upsert({
      where: { userId: res.auth.userId },
      update: {},
      create: { userId: res.auth.userId },
      select: { id: true },
    });
    clientId = created.id;
  }
  return { auth: { ...res.auth, clientId } };
}

export function computePaymentStatus(
  amount: number,
  paidAmount: number,
  explicitStatus?: "PENDING" | "PARTIAL" | "PAID" | "REFUNDED" | null
): "PENDING" | "PARTIAL" | "PAID" | "REFUNDED" {
  if (explicitStatus === "REFUNDED") return "REFUNDED";
  if (paidAmount <= 0) return "PENDING";
  if (paidAmount >= amount && amount > 0) return "PAID";
  return "PARTIAL";
}
