import type { SiteContent } from "@/lib/site-content";
import { Logo } from "./Nav";
import OwnerEditLink from "./OwnerEditLink";

export default function Footer({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  return (
    <footer className="bg-ink px-5 pb-20 pt-16 text-beige md:pb-12">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="text-ivory">
          <Logo brandName={site.brandName} brandTagline={site.brandTagline} />
          <p className="mt-4 whitespace-pre-line text-sm leading-7 text-beige/75">
            {site.footerSummary}
          </p>
          {isOwner && (
            <div className="mt-4">
              <OwnerEditLink
                href="/admin/settings#contact-footer"
                label="Edit Footer"
              />
            </div>
          )}
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-gold">
            Navigation
          </h4>
          {[
            ["About", "#about"],
            ["Services", "#services"],
            ["Portfolio", "#work"],
            ["Booking", "#contact"],
            [isOwner ? "Owner Dashboard" : "Client Login", isOwner ? "/admin" : "/portal"],
          ].map(([t, h]) => (
            <a key={h} href={h} className="block py-1 text-sm text-beige/75">
              {t}
            </a>
          ))}
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-gold">
            Contact
          </h4>
          <a
            href={`https://wa.me/${site.whatsappPrimary}`}
            className="block py-1 text-sm text-beige/75"
          >
            {site.phonePrimaryLabel}
          </a>
          <a
            href={`https://wa.me/${site.whatsappSecondary}`}
            className="block py-1 text-sm text-beige/75"
          >
            {site.phoneSecondaryLabel}
          </a>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-gold">
            Social
          </h4>
          {(["instagram", "facebook", "youtube"] as const).map((k) => (
            <a
              key={k}
              href={site[k] || "https://instagram.com/"}
              target="_blank"
              rel="noopener noreferrer"
              className="block py-1 text-sm capitalize text-beige/75"
            >
              {k}
            </a>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-2 border-t border-beige/15 pt-5 text-xs text-beige/60 md:flex-row">
        <span>
          © {new Date().getFullYear()} {site.brandName}. All rights reserved.
        </span>
        <span>{site.brandTagline}</span>
      </div>
    </footer>
  );
}
