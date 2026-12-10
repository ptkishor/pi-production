import { corsOptions, getMobileUser, jsonErr, jsonOk } from "@/lib/mobile-auth";

export function OPTIONS() {
  return corsOptions();
}

export async function GET(req: Request) {
  const user = await getMobileUser(req);
  if (!user) return jsonErr("Unauthorised", 401);
  return jsonOk({ user });
}
