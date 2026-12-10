import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

function hasValidBlobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  return Boolean(
    token &&
      token !== "from Vercel Blob store" &&
      token.startsWith("vercel_blob_")
  );
}

export async function POST(req: Request) {
  const s = await getSession();
  if (s?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Images only" }, { status: 400 });
  }
  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "Max 15 MB" }, { status: 400 });
  }

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

  if (hasValidBlobToken()) {
    const blob = await put(`pi/${safeName}`, file, { access: "public" });
    return NextResponse.json({ url: blob.url });
  }

  // Local/self-hosted disk fallback served via /api/uploads/[file]
  try {
    const uploadDir = path.join(process.cwd(), "uploads");
    await mkdir(uploadDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, safeName), bytes);
    return NextResponse.json({ url: `/api/uploads/${safeName}` });
  } catch {
    return NextResponse.json(
      {
        error:
          "Upload failed: configure BLOB_READ_WRITE_TOKEN for serverless deployments.",
      },
      { status: 500 }
    );
  }
}
