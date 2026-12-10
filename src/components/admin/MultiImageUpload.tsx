"use client";

import { useState } from "react";

export default function MultiImageUpload({
  name = "urls",
}: {
  name?: string;
}) {
  const [urls, setUrls] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setBusy(true);
    setError("");
    const uploaded: string[] = [];

    for (let idx = 0; idx < files.length; idx++) {
      const file = files[idx];
      setProgress(`Uploading ${idx + 1} of ${files.length}: ${file.name}`);
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.url) {
        uploaded.push(j.url);
      } else {
        setError(j.error ?? `Failed to upload ${file.name}`);
      }
    }

    setUrls((prev) => [...prev, ...uploaded]);
    setProgress("");
    setBusy(false);
    e.target.value = "";
  }

  return (
    <div className="grid gap-3">
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={onFiles}
        className="text-sm"
      />
      {busy && <p className="text-xs font-semibold text-gold">{progress}</p>}
      {error && <p className="text-xs font-semibold text-burgundy">{error}</p>}
      {urls.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {urls.map((u, idx) => (
            <div key={`${u}-${idx}`} className="relative">
              <input type="hidden" name={name} value={u} />
              <img
                src={u}
                alt=""
                className="h-20 w-full rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={() => setUrls((prev) => prev.filter((_, i) => i !== idx))}
                className="absolute right-1 top-1 rounded-full bg-ink/80 px-1.5 text-[10px] font-bold text-ivory"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
