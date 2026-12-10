"use client";

import { useState } from "react";

export default function ImageUpload({
  name,
  defaultValue = "",
}: {
  name: string;
  defaultValue?: string;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const j = await r.json();
      if (j.url) {
        setUrl(j.url);
      } else {
        alert(j.error ?? "Upload failed");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-2">
      {url && (
        <img
          src={url}
          alt=""
          className="h-36 w-full rounded-2xl object-cover"
        />
      )}
      <input type="file" accept="image/*" onChange={onFile} className="text-sm" />
      <input
        name={name}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="…or paste an image URL"
        className="input"
      />
      {busy && <span className="text-xs text-muted">Uploading…</span>}
    </div>
  );
}
