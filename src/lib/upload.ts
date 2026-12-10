import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

function hasValidBlobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  return Boolean(
    token &&
      token !== "from Vercel Blob store" &&
      token.startsWith("vercel_blob_")
  );
}

export async function storeUploadedImage(
  file: File
): Promise<{ url?: string; error?: string; status?: number }> {
  if (!file.type.startsWith("image/")) {
    return { error: "Images only", status: 400 };
  }
  if (file.size > 15 * 1024 * 1024) {
    return { error: "Max 15 MB", status: 400 };
  }

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

  if (hasValidBlobToken()) {
    const blob = await put(`pi/${safeName}`, file, { access: "public" });
    return { url: blob.url };
  }

  try {
    const uploadDir = path.join(process.cwd(), "uploads");
    await mkdir(uploadDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, safeName), bytes);
    return { url: `/api/uploads/${safeName}` };
  } catch {
    return {
      error:
        "Upload failed: configure BLOB_READ_WRITE_TOKEN for serverless deployments.",
      status: 500,
    };
  }
}
