import Link from "next/link";

export default function OwnerToolbar() {
  return (
    <div className="fixed bottom-5 left-5 z-[60] flex flex-wrap items-center gap-2 rounded-full border border-gold/50 bg-brown/95 px-4 py-2.5 text-xs text-ivory shadow-2xl backdrop-blur">
      <span className="font-extrabold uppercase tracking-widest text-gold">
        Owner Mode
      </span>
      <span className="text-beige/40">|</span>
      <Link href="/admin" className="font-bold hover:text-gold">
        Dashboard
      </Link>
      <Link href="/admin/portfolio" className="font-bold hover:text-gold">
        + Upload Photos
      </Link>
      <Link href="/admin/services" className="font-bold hover:text-gold">
        Services
      </Link>
      <Link href="/admin/settings" className="font-bold hover:text-gold">
        Edit Site Text
      </Link>
    </div>
  );
}
