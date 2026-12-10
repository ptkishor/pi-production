import Link from "next/link";
import type { Service } from "@prisma/client";
import type { SiteContent } from "@/lib/site-content";
import OwnerEditLink from "./OwnerEditLink";

export default function Services({
  services,
  site,
  isOwner = false,
}: {
  services: Service[];
  site: SiteContent;
  isOwner?: boolean;
}) {
  return (
    <section id="services" className="px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="h2">{site.servicesTitle}</h2>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="max-w-lg leading-7 text-muted">
              {site.servicesSubtitle}
            </p>
            {isOwner && (
              <div className="flex flex-wrap gap-2">
                <OwnerEditLink
                  href="/admin/services"
                  label="Manage / Upload Services"
                />
                <OwnerEditLink
                  href="/admin/settings#services-heading"
                  label="Edit Heading"
                />
              </div>
            )}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {services.map((s) => (
            <article
              key={s.id}
              className="card relative overflow-hidden transition hover:-translate-y-1 hover:shadow-2xl"
            >
              {isOwner && (
                <Link
                  href={`/admin/services?edit=${s.id}`}
                  className="absolute right-2 top-2 z-10 rounded-full bg-brown/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ivory shadow hover:bg-burgundy"
                >
                  Edit
                </Link>
              )}
              <img
                src={s.imageUrl}
                alt={s.title}
                loading="lazy"
                className="h-44 w-full object-cover"
              />
              <div className="p-5">
                <h3 className="font-serif text-2xl leading-tight">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {s.description}
                </p>
                <a
                  href="#contact"
                  className="mt-3 inline-block text-xs font-extrabold uppercase tracking-wider text-burgundy"
                >
                  Explore Service
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
