import type { SiteContent } from "@/lib/site-content";
import OwnerEditLink from "./OwnerEditLink";

export default function Area({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  return (
    <section className="bg-brown px-5 py-24 text-ivory">
      <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="eyebrow">{site.areaEyebrow}</div>
            {isOwner && (
              <OwnerEditLink href="/admin/settings#area" label="Edit Area" />
            )}
          </div>
          <h2 className="h2 mt-4">{site.areaTitle}</h2>
          <p className="mt-5 leading-8 text-ivory/80">{site.areaDescription}</p>
          <a href="#contact" className="btn btn-light mt-6">
            {site.areaCta}
          </a>
        </div>
        <div className="rounded-[38px] border border-beige/20 bg-ivory/5 p-8">
          <svg
            viewBox="0 0 520 560"
            className="w-full"
            role="img"
            aria-label="India map illustration"
          >
            <defs>
              <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
                <stop stopColor="#E9DCC8" />
                <stop offset="1" stopColor="#C49A5A" />
              </linearGradient>
            </defs>
            <path
              d="M240 32c35 22 59 21 86 46 19 18 17 45 34 64 24 27 67 24 82 61 14 33-14 61-2 91 13 33 59 44 54 82-4 32-42 35-59 66-20 36-3 72-27 91-23 18-58-3-88 9-35 15-42 65-78 63-34-2-34-49-63-72-28-22-72-11-88-39-16-27 14-55 4-88-10-34-53-46-57-80-4-36 42-50 50-87 8-40-34-69-18-102 15-30 58-21 87-45 27-22 33-74 83-60Z"
              fill="url(#g)"
            />
            <circle
              cx="260"
              cy="280"
              r="70"
              fill="none"
              stroke="#8F2635"
              strokeWidth="2"
              strokeDasharray="8 10"
            />
            <circle cx="260" cy="280" r="10" fill="#8F2635" />
            <text
              x="282"
              y="286"
              fill="#3A2923"
              fontSize="18"
              fontWeight="800"
            >
              Bookings Across India
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
