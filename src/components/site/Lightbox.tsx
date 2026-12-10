"use client";

import type { PortfolioItem } from "@prisma/client";
import { embedUrl } from "@/lib/utils";

export default function Lightbox({
  item,
  onClose,
}: {
  item: PortfolioItem;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/90 p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl overflow-hidden rounded-3xl bg-ivory text-brown"
        onClick={(e) => e.stopPropagation()}
      >
        {item.type === "IMAGE" ? (
          <img
            src={item.url}
            alt={item.title}
            className="max-h-[72vh] w-full bg-ink object-contain"
          />
        ) : (
          <iframe
            src={embedUrl(item.type, item.url)}
            className="aspect-video w-full"
            allow="autoplay; fullscreen"
            allowFullScreen
            title={item.title}
          />
        )}
        <div className="flex items-center justify-between p-5">
          <div>
            <strong>{item.title}</strong>
            <p className="text-sm text-muted">
              {item.category}
              {item.isPlaceholder ? " · Placeholder media" : ""}
            </p>
          </div>
          <button onClick={onClose} className="btn btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
