import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { embedUrl, inr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Portal() {
  const s = await getSession();
  if (!s) redirect("/login?callbackUrl=/portal");
  if (s.user.role === "OWNER") redirect("/admin");
  if (!s.user.clientId) redirect("/login");

  const c = await db.client.findUnique({
    where: { id: s.user.clientId },
    include: {
      user: true,
      galleries: { include: { items: { orderBy: { sortOrder: "asc" } } } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!c) return <p>No client record found.</p>;

  const total = c.payments.reduce((a, p) => a + p.amount, 0);
  const paid = c.payments.reduce((a, p) => a + p.paidAmount, 0);

  return (
    <>
      <div className="eyebrow">Welcome</div>
      <h1 className="h2 mt-2">{c.user.name}</h1>
      <p className="mt-2 text-muted">
        {c.eventType} · {c.eventDate?.toLocaleDateString("en-IN")} ·{" "}
        {c.location}
      </p>

      <section className="mt-10">
        <h2 className="font-serif text-4xl">Your Photos &amp; Films</h2>
        {c.galleries.length === 0 && (
          <p className="mt-3 text-muted">
            Your galleries will appear here once PI PRODUCTIONS shares them.
          </p>
        )}
        {c.galleries.map((g) => (
          <div key={g.id} className="mt-6">
            <h3 className="font-serif text-2xl">{g.title}</h3>
            <div className="mt-3 columns-1 gap-4 sm:columns-2 lg:columns-3">
              {g.items.map((it) => (
                <figure
                  key={it.id}
                  className="mb-4 break-inside-avoid overflow-hidden rounded-3xl border border-brown/15 bg-white"
                >
                  {it.type === "IMAGE" ? (
                    <a
                      href={it.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                    >
                      <img
                        src={it.url}
                        alt={it.caption ?? ""}
                        loading="lazy"
                        className="w-full"
                      />
                    </a>
                  ) : (
                    <iframe
                      src={embedUrl(it.type, it.url)}
                      className="aspect-video w-full"
                      allowFullScreen
                      title={it.caption ?? g.title}
                    />
                  )}
                  {it.caption && (
                    <figcaption className="p-3 text-sm text-muted">
                      {it.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-4xl">Payment Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            ["Total", inr(total)],
            ["Paid", inr(paid)],
            ["Balance", inr(total - paid)],
          ].map(([l, v]) => (
            <div key={l} className="card p-5">
              <div className="text-xs uppercase tracking-widest text-muted">
                {l}
              </div>
              <div className="mt-1 font-serif text-4xl">{v}</div>
            </div>
          ))}
        </div>
        <table className="mt-5 w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-widest text-muted">
            <tr>
              <th className="p-2">Item</th>
              <th>Amount</th>
              <th>Paid</th>
              <th>Status</th>
              <th>Due</th>
              <th>Method</th>
            </tr>
          </thead>
          <tbody>
            {c.payments.map((p) => (
              <tr key={p.id} className="border-t border-brown/10">
                <td className="p-2">
                  {p.title}
                  {p.note && (
                    <div className="text-xs text-muted">{p.note}</div>
                  )}
                </td>
                <td>{inr(p.amount)}</td>
                <td>{inr(p.paidAmount)}</td>
                <td>{p.status}</td>
                <td>{p.dueDate?.toLocaleDateString("en-IN") ?? "—"}</td>
                <td>
                  {p.method ?? "—"}
                  {p.reference && (
                    <div className="text-xs text-muted">{p.reference}</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-muted">
          For payment or delivery questions, message PI PRODUCTIONS on
          WhatsApp: 8051661805 / 9430964030.
        </p>
      </section>
    </>
  );
}
