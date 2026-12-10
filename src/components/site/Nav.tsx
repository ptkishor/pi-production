"use client";

import Link from "next/link";
import { useState } from "react";
import type { SiteContent } from "@/lib/site-content";
import OwnerEditLink from "./OwnerEditLink";

export const Logo = ({
  brandName = "PI PRODUCTIONS",
  brandTagline = "Your Moments, Our Masterpiece.",
}: {
  brandName?: string;
  brandTagline?: string;
}) => (
  <Link
    href="/#home"
    className="flex items-center gap-3"
    aria-label={`${brandName} home`}
  >
    <span className="grid h-12 w-12 place-items-center rounded-full border border-gold/60 bg-gradient-to-br from-ivory to-beige shadow">
      <span className="font-serif text-3xl leading-none text-burgundy">π</span>
    </span>
    <span>
      <strong className="block text-sm tracking-[.18em]">{brandName}</strong>
      <small className="text-[10px] uppercase tracking-[.14em] text-muted">
        {brandTagline}
      </small>
    </span>
  </Link>
);

const links = [
  ["About", "#about"],
  ["Services", "#services"],
  ["Work", "#work"],
  ["Brands", "#brands"],
  ["Contact", "#contact"],
];

export default function Nav({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="relative bg-brown px-4 py-2 text-center text-[11px] uppercase tracking-[.16em] text-beige">
        {site.announcementText}
        {isOwner && (
          <OwnerEditLink
            href="/admin/settings#header"
            label="Edit Header"
            className="ml-3 py-0.5 text-[10px]"
          />
        )}
      </div>
      <nav className="sticky top-0 z-50 border-b border-brown/15 bg-ivory/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <Logo brandName={site.brandName} brandTagline={site.brandTagline} />
          <div
            className={`${
              open ? "flex" : "hidden"
            } absolute left-4 right-4 top-20 flex-col gap-4 rounded-3xl border border-brown/15 bg-ivory p-5 shadow-xl md:static md:flex md:flex-row md:gap-6 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            {links.map(([t, h]) => (
              <a
                key={h}
                href={h}
                onClick={() => setOpen(false)}
                className="text-xs font-bold uppercase tracking-wider hover:text-burgundy"
              >
                {t}
              </a>
            ))}
            <Link
              href={isOwner ? "/admin" : "/portal"}
              onClick={() => setOpen(false)}
              className="text-xs font-bold uppercase tracking-wider text-gold"
            >
              {isOwner ? "Owner Admin" : "Client Login"}
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/#contact"
              className="btn btn-primary hidden md:inline-flex"
            >
              {site.heroSecondaryCta}
            </Link>
            <button
              className="md:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
