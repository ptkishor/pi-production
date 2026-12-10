import type { SiteContent } from "@/lib/site-content";
import OwnerEditLink from "./OwnerEditLink";

export default function Why({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  const items = [
    [site.why1Title, site.why1Desc],
    [site.why2Title, site.why2Desc],
    [site.why3Title, site.why3Desc],
    [site.why4Title, site.why4Desc],
    [site.why5Title, site.why5Desc],
    [site.why6Title, site.why6Desc],
  ];

  return (
    <section className="px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="h2">{site.whyTitle}</h2>
          {isOwner && (
            <OwnerEditLink
              href="/admin/settings#why"
              label="Edit Why Choose Us"
            />
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {items.map(([t, d], idx) => (
            <article key={idx} className="card p-7">
              <span className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-beige text-burgundy">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 17c4-8 8-11 16-13-2 8-5 12-13 16l-3-3Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
              </span>
              <h3 className="font-serif text-3xl">{t}</h3>
              <p className="mt-2 leading-7 text-muted">{d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
