import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/prisma";
import {
  corsOptions,
  jsonErr,
  jsonOk,
  signMobileToken,
} from "@/lib/mobile-auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export function OPTIONS() {
  return corsOptions();
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return jsonErr("Email and password are required.", 400);
  }

  const email = parsed.data.email.trim().toLowerCase();
  const user = await db.user.findUnique({
    where: { email },
    include: { client: true },
  });

  if (
    !user ||
    !(await bcrypt.compare(parsed.data.password, user.passwordHash))
  ) {
    return jsonErr("Incorrect email or password.", 401);
  }

  const profile = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    clientId: user.client?.id ?? null,
  };

  const token = signMobileToken({
    sub: profile.id,
    email: profile.email,
    name: profile.name,
    role: profile.role,
    clientId: profile.clientId,
  });

  return jsonOk({ token, user: profile });
}
