import { db } from "@/lib/prisma";
import { setBookingStatus } from "@/lib/actions";
import { wa } from "@/lib/utils";

const statuses = ["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default async function Bookings() {
  const rows = await db.booking.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <>
      <h1 className="font-serif text-5xl">Bookings</h1>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-widest text-muted">
            <tr>
              <th className="p-3">Name</th>
              <th>Phone</th>
              <th>Event</th>
              <th>Date</th>
              <th>Location</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-t border-brown/10">
                <td className="p-3">
                  <strong>{b.name}</strong>
                  <div className="text-xs text-muted">{b.message}</div>
                </td>
                <td>{b.phone}</td>
                <td>{b.eventType}</td>
                <td>{b.eventDate.toLocaleDateString("en-IN")}</td>
                <td>{b.location}</td>
                <td>
                  <form
                    action={async (f) => {
                      "use server";
                      await setBookingStatus(b.id, String(f.get("status")));
                    }}
                  >
                    <select
                      name="status"
                      defaultValue={b.status}
                      className="input py-1"
                    >
                      {statuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <button className="ml-2 text-xs font-bold text-gold">
                      Update
                    </button>
                  </form>
                </td>
                <td>
                  <a
                    href={wa(
                      "91" + b.phone.replace(/\D/g, "").slice(-10),
                      `Hello ${b.name}, this is PI PRODUCTIONS regarding your ${b.eventType} enquiry.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-burgundy"
                  >
                    WhatsApp
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
