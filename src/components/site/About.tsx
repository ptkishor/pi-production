import type { SiteContent } from "@/lib/site-content";
import OwnerEditLink from "./OwnerEditLink";

export default function About({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  return (
    <section id="about" className="relative bg-beige px-5 py-24">
      {isOwner && (
        <div className="mx-auto mb-6 flex max-w-7xl justify-end">
          <OwnerEditLink href="/admin/settings#about" label="Edit About" />
        </div>
      )}
      <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-2">
        <div className="rounded-[34px] border border-brown/15 bg-ivory p-10 shadow-2xl shadow-brown/10">
          <div className="eyebrow text-burgundy">{site.aboutEyebrow}</div>
          <h2 className="h2 mt-4">{site.aboutHeadline}</h2>
          <p className="mt-6 leading-8 text-muted">{site.aboutDescription}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-brown/15 bg-[#fff8ef] p-5">
              <strong className="block tracking-widest text-burgundy">
                {site.cineName}
              </strong>
              <span className="text-sm text-muted">{site.cineAboutDesc}</span>
            </div>
            <div className="rounded-3xl border border-brown/15 bg-[#fff8ef] p-5">
              <strong className="block tracking-widest text-burgundy">
                {site.prnxName}
              </strong>
              <span className="text-sm text-muted">{site.prnxAboutDesc}</span>
            </div>
          </div>
        </div>
        <div className="relative min-h-[460px]">
          <img
            src={site.cineIshantImage}
            alt={`${site.cineName} cinematographer`}
            className="absolute right-0 top-0 h-[400px] w-3/4 rounded-[32px] object-cover shadow-2xl"
          />
          <img
            src={site.prnxImage}
            alt={`${site.prnxName} photographer`}
            className="absolute bottom-0 left-0 h-[280px] w-1/2 rounded-[32px] border-8 border-beige object-cover shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
}
