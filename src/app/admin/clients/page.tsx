import Link from "next/link";
import { db } from "@/lib/prisma";
import { createClient, deleteClient } from "@/lib/actions";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function Clients() {
  const clients = await db.client.findMany({
    include: {
      user: true,
      _count: { select: { galleries: true, payments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
      <form action={createClient} className="card h-fit p-6">
        <h2 className="font-serif text-3xl">Add client</h2>
        <p className="text-sm text-muted">
          Creates a login so the client can view their photos, videos and
          payments.
        </p>
        {[
          ["name", "Client name"],
          ["email", "Email (login)"],
          ["password", "Password (min 8)"],
          ["phone", "Phone"],
          ["eventType", "Event type"],
          ["location", "Location"],
        ].map(([n, l]) => (
          <div key={n}>
            <label className="label mt-4 block">{l}</label>
            <input
              name={n}
              type={n === "password" ? "password" : n === "email" ? "email" : "text"}
              minLength={n === "password" ? 8 : undefined}
              required={["name", "email", "password"].includes(n)}
              className="input"
            />
          </div>
        ))}
        <label className="label mt-4 block">Event date</label>
        <input name="eventDate" type="date" className="input" />
        <button className="btn btn-primary mt-6 w-full">Create client</button>
      </form>
      <div className="grid gap-3">
        {clients.map((c) => (
          <div key={c.id} className="card flex items-center gap-4 p-4">
            <div className="flex-1">
              <strong>{c.user.name}</strong>
              <div className="text-sm text-muted">
                {c.user.email} · {c.eventType ?? "—"} · {c._count.galleries}{" "}
                galleries · {c._count.payments} payments
              </div>
            </div>
            <Link href={`/admin/clients/${c.id}`} className="btn">
              Manage
            </Link>
            <DeleteButton action={deleteClient.bind(null, c.userId)} />
          </div>
        ))}
      </div>
    </div>
  );
}
