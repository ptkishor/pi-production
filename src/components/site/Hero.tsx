"use client";

import { useEffect, useState } from "react";
import type { SiteContent } from "@/lib/site-content";
import OwnerEditLink from "./OwnerEditLink";

export default function Hero({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  const validImages = [site.heroImage1, site.heroImage2].filter(Boolean);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (validImages.length <= 1) return;
    const t = setInterval(
      () => setI((v) => (v + 1) % validImages.length),
      7000
    );
    return () => clearInterval(t);
  }, [validImages.length]);

  return (
    <header
      id="home"
      className="relative isolate grid min-h-[calc(100vh-92px)] items-end overflow-hidden bg-brown text-ivory"
    >
      {validImages.map((src, k) => (
        <div
          key={`${k}-${src}`}
          className="absolute inset-0 -z-10 bg-cover bg-center transition-opacity duration-[1800ms]"
          style={{
            backgroundImage: `linear-gradient(90deg,rgba(36,25,20,.82),rgba(36,25,20,.3)),url(${src})`,
            opacity: k === i ? 1 : 0,
          }}
        />
      ))}
      {isOwner && (
        <div className="absolute right-5 top-5 z-20">
          <OwnerEditLink href="/admin/settings#hero" label="Edit Hero" />
        </div>
      )}
      <div className="mx-auto grid w-full max-w-7xl items-end gap-10 px-5 pb-16 pt-24 md:grid-cols-[minmax(0,780px)_1fr]">
        <div>
          <div className="eyebrow text-beige">{site.heroEyebrow}</div>
          <h1 className="my-5 font-serif text-6xl leading-[.95] tracking-tighter md:text-8xl lg:text-9xl">
            {site.heroHeadline}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ivory/85 md:text-xl">
            {site.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className="btn btn-primary">
              {site.heroPrimaryCta}
            </a>
            <a href="#contact" className="btn btn-light">
              {site.heroSecondaryCta}
            </a>
          </div>
        </div>
        <aside className="hidden max-w-sm rounded-3xl border border-beige/25 bg-ivory/10 p-6 backdrop-blur-lg md:block">
          <div className="font-serif text-7xl leading-none text-gold">π</div>
          <p className="mt-3 text-sm text-ivory/85">
            <strong>{site.brandName}</strong>
            <br />
            {site.heroCardText}
          </p>
        </aside>
      </div>
      <a
        href="#about"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 animate-bounce text-[11px] uppercase tracking-[.22em] text-ivory/70"
      >
        Scroll
      </a>
    </header>
  );
}
