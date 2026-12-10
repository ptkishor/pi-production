"use client";

import Link from "next/link";
import { useState } from "react";
import type { PortfolioItem } from "@prisma/client";
import { DEFAULT_PORTFOLIO_CATEGORIES, type SiteContent } from "@/lib/site-content";
import { youtubeId } from "@/lib/utils";
import Lightbox from "./Lightbox";
import OwnerEditLink from "./OwnerEditLink";

function itemThumbnail(i: PortfolioItem): string {
  if (i.thumbnailUrl) return i.thumbnailUrl;
  if (i.type === "YOUTUBE") {
    const id = youtubeId(i.url);
    if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  }
  return i.url || "/brand/placeholder-portfolio.jpg";
}

export default function Portfolio({
  items,
  site,
  isOwner = false,
}: {
  items: PortfolioItem[];
  site: SiteContent;
  isOwner?: boolean;
}) {
  const cats = [
    "All",
    ...Array.from(
      new Set([...DEFAULT_PORTFOLIO_CATEGORIES, ...items.map((i) => i.category)])
    ),
  ];

  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<PortfolioItem | null>(null);
  const shown = items.filter((i) => cat === "All" || i.category === cat);

  return (
    <section id="work" className="bg-brown px-5 py-24 text-ivory">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="h2">{site.portfolioTitle}</h2>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="max-w-lg leading-7 text-ivory/70">
              {site.portfolioSubtitle}
            </p>
            {isOwner && (
              <div className="flex flex-wrap gap-2">
                <OwnerEditLink
                  href={`/admin/portfolio${
                    cat !== "All" ? `?category=${encodeURIComponent(cat)}` : ""
                  }`}
                  label={
                    cat === "All"
                      ? "+ Upload to Catalog"
                      : `+ Upload to ${cat}`
                  }
                />
                <OwnerEditLink
                  href="/admin/settings#portfolio-heading"
                  label="Edit Heading"
                />
              </div>
            )}
          </div>
        </div>
        <div className="mb-7 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border border-beige/25 px-4 py-2 text-xs font-extrabold tracking-wider ${
                cat === c
                  ? "bg-gold text-brown"
                  : "text-beige hover:bg-gold hover:text-brown"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {shown.map((i) => (
            <figure
              key={i.id}
              onClick={() => setOpen(i)}
              className="group relative mb-4 cursor-pointer break-inside-avoid overflow-hidden rounded-3xl border border-beige/15 bg-ink"
            >
              {isOwner && (
                <Link
                  href={`/admin/portfolio?edit=${i.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-3 top-3 z-10 rounded-full border border-gold/70 bg-brown/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ivory shadow hover:bg-burgundy"
                >
                  Edit
                </Link>
              )}
              <img
                src={itemThumbnail(i)}
                alt={i.title}
                loading="lazy"
                className="w-full transition duration-500 group-hover:scale-105"
              />
              {i.type !== "IMAGE" && (
                <span className="absolute left-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-burgundy/90">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#F8F4ED">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              )}
              <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-ink/75 p-4 backdrop-blur">
                {i.isPlaceholder && (
                  <span className="mb-1 block text-[10px] font-black uppercase tracking-widest text-gold">
                    Placeholder media
                  </span>
                )}
                <h3 className="font-serif text-2xl">{i.title}</h3>
                <small className="text-beige/70">{i.category}</small>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      {open && <Lightbox item={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
