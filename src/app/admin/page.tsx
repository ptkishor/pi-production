import Link from "next/link";
import { db } from "@/lib/prisma";
import { inr } from "@/lib/utils";

export default async function Overview() {
  const [bookings, clients, portfolio, payments] = await Promise.all([
    db.booking.count({ where: { status: "NEW" } }),
    db.client.count(),
    db.portfolioItem.count({ where: { isPlaceholder: false } }),
    db.payment.aggregate({ _sum: { amount: true, paidAmount: true } }),
  ]);

  const due = (payments._sum.amount ?? 0) - (payments._sum.paidAmount ?? 0);

  const Stat = ({ l, v }: { l: string; v: string | number }) => (
    <div className="card p-6">
      <div className="text-xs uppercase tracking-widest text-muted">{l}</div>
      <div className="mt-2 font-serif text-5xl">{v}</div>
    </div>
  );

  return (
    <>
      <h1 className="font-serif text-5xl">Overview</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat l="New enquiries" v={bookings} />
        <Stat l="Clients" v={clients} />
        <Stat l="Live portfolio items" v={portfolio} />
        <Stat l="Payments outstanding" v={inr(due)} />
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          [
            "Edit Website Text & Images",
            "Change hero, about, brands, why choose us, WhatsApp, socials & footer.",
            "/admin/settings",
          ],
          [
            "Upload Catalog Photos",
            "Upload single or bulk photos into any portfolio category or create new ones.",
            "/admin/portfolio",
          ],
          [
            "Manage Services",
            "Add, edit, reorder, or upload cover photos for every service card.",
            "/admin/services",
          ],
          [
            "Open Live Site (Owner Mode)",
            "Browse the public site with Edit buttons visible on every section.",
            "/",
          ],
        ].map(([title, desc, href]) => (
          <Link
            key={href}
            href={href}
            className="card p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <strong className="font-serif text-2xl text-burgundy">
              {title}
            </strong>
            <p className="mt-2 text-sm text-muted">{desc}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
