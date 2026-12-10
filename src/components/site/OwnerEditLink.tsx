import Link from "next/link";

export default function OwnerEditLink({
  href,
  label = "Edit section",
  className = "",
}: {
  href: string;
  label?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1.5 rounded-full border border-gold/70 bg-brown/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-ivory shadow-lg backdrop-blur transition hover:bg-burgundy ${className}`}
    >
      <span>✎</span>
      <span>{label}</span>
    </Link>
  );
}
