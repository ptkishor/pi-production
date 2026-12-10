import type { SiteContent } from "@/lib/site-content";
import OwnerEditLink from "./OwnerEditLink";

function Panel({
  img,
  eyebrow,
  name,
  line,
  ig,
}: {
  img: string;
  eyebrow: string;
  name: string;
  line: string;
  ig: string;
}) {
  return (
    <article className="relative flex min-h-[480px] flex-col justify-end overflow-hidden rounded-[34px] p-9 text-ivory shadow-2xl">
      <img
        src={img}
        alt={name}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
      <div className="relative">
        <div className="eyebrow text-beige">{eyebrow}</div>
        <h3 className="mt-3 font-serif text-6xl">{name}</h3>
        <p className="mt-2 text-ivory/85">{line}</p>
        <a
          href={ig}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-light mt-5"
        >
          Instagram
        </a>
      </div>
    </article>
  );
}

export default function Brands({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  return (
    <section id="brands" className="bg-beige px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="h2">{site.brandsTitle}</h2>
            <p className="mt-3 max-w-lg leading-7 text-muted">
              {site.brandsSubtitle}
            </p>
          </div>
          {isOwner && (
            <OwnerEditLink href="/admin/settings#brands" label="Edit Brands" />
          )}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Panel
            img={site.cineIshantImage}
            eyebrow={site.cineEyebrow}
            name={site.cineName}
            line={site.cineLine}
            ig={site.cineInstagram}
          />
          <Panel
            img={site.prnxImage}
            eyebrow={site.prnxEyebrow}
            name={site.prnxName}
            line={site.prnxLine}
            ig={site.prnxInstagram}
          />
        </div>
      </div>
    </section>
  );
}
