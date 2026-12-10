import Link from "next/link";

const nav = [
  ["Overview", "/admin"],
  ["Bookings", "/admin/bookings"],
  ["Clients", "/admin/clients"],
  ["Portfolio & Catalogs", "/admin/portfolio"],
  ["Services", "/admin/services"],
  ["Website Editor", "/admin/settings"],
];

export default function Sidebar() {
  return (
    <aside className="border-b border-brown/15 bg-brown p-6 text-beige md:border-b-0 md:border-r">
      <div className="flex items-center justify-between md:block">
        <div>
          <div className="font-serif text-5xl text-gold">π</div>
          <strong className="block text-xs tracking-widest">
            PI PRODUCTIONS
          </strong>
          <small className="text-beige/60">Owner dashboard</small>
        </div>
      </div>
      <nav className="mt-6 flex flex-wrap gap-1 md:mt-8 md:grid">
        {nav.map(([t, h]) => (
          <Link
            key={h}
            href={h}
            className="rounded-xl px-3 py-2 text-sm hover:bg-ivory/10"
          >
            {t}
          </Link>
        ))}
        <Link
          href="/"
          className="rounded-xl px-3 py-2 text-sm text-gold md:mt-4"
        >
          ← View &amp; edit live site
        </Link>
        <Link
          href="/api/auth/signout"
          className="rounded-xl px-3 py-2 text-sm text-beige/60"
        >
          Sign out
        </Link>
      </nav>
    </aside>
  );
}
