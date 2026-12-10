import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { CORS_HEADERS, corsOptions, getMobileUser } from "@/lib/mobile-auth";
import { storeUploadedImage } from "@/lib/upload";

export function OPTIONS() {
  return corsOptions();
}

export async function POST(req: Request) {
  const s = await getSession();
  const mobileUser = s?.user?.role === "OWNER" ? null : await getMobileUser(req);
  const isOwner =
    s?.user?.role === "OWNER" || mobileUser?.role === "OWNER";

  if (!isOwner) {
    return NextResponse.json(
      { error: "Unauthorised" },
      { status: 401, headers: CORS_HEADERS }
    );
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) {
    return NextResponse.json(
      { error: "No file" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const res = await storeUploadedImage(file);
  if (res.error || !res.url) {
    return NextResponse.json(
      { error: res.error ?? "Upload failed" },
      { status: res.status ?? 500, headers: CORS_HEADERS }
    );
  }
  return NextResponse.json({ url: res.url }, { headers: CORS_HEADERS });
}
