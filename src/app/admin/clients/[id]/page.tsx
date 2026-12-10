import { db } from "@/lib/prisma";
import {
  createGallery,
  addGalleryItem,
  addGalleryBulk,
  deleteGalleryItem,
  savePayment,
  deletePayment,
  resetClientPassword,
} from "@/lib/actions";
import ImageUpload from "@/components/admin/ImageUpload";
import MultiImageUpload from "@/components/admin/MultiImageUpload";
import DeleteButton from "@/components/admin/DeleteButton";
import { inr } from "@/lib/utils";

export default async function ClientDetail({
  params,
}: {
  params: { id: string };
}) {
  const c = await db.client.findUnique({
    where: { id: params.id },
    include: {
      user: true,
      galleries: { include: { items: { orderBy: { sortOrder: "asc" } } } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!c) return <p>Client not found.</p>;

  return (
    <>
      <h1 className="font-serif text-5xl">{c.user.name}</h1>
      <p className="text-muted">
        {c.user.email} · {c.phone} · {c.eventType} · {c.location}
      </p>
      <form
        action={async (f) => {
          "use server";
          await resetClientPassword(c.userId, String(f.get("pw")));
        }}
        className="mt-4 flex gap-2"
      >
        <input
          name="pw"
          type="password"
          placeholder="New password"
          minLength={8}
          required
          className="input max-w-xs"
        />
        <button className="btn">Reset password</button>
      </form>

      <section className="mt-10">
        <h2 className="font-serif text-3xl">Galleries</h2>
        <form
          action={async (f) => {
            "use server";
            await createGallery(c.id, String(f.get("title")));
          }}
          className="mt-3 flex gap-2"
        >
          <input
            name="title"
            placeholder="Gallery title, e.g. Wedding Highlights"
            required
            className="input max-w-sm"
          />
          <button className="btn btn-primary">Create gallery</button>
        </form>
        {c.galleries.map((g) => (
          <div key={g.id} className="card mt-5 p-5">
            <h3 className="font-serif text-2xl">{g.title}</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {g.items.map((it) => (
                <div key={it.id} className="relative">
                  {it.type === "IMAGE" ? (
                    <img
                      src={it.url}
                      alt=""
                      className="h-28 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="grid h-28 place-items-center rounded-xl bg-brown text-xs text-beige">
                      ▶ {it.type}
                    </div>
                  )}
                  <div className="mt-1 flex justify-between text-xs">
                    <span className="truncate">{it.caption}</span>
                    <DeleteButton
                      action={deleteGalleryItem.bind(null, it.id, c.id)}
                      label="✕"
                    />
                  </div>
                </div>
              ))}
            </div>
            <form
              action={addGalleryBulk}
              className="mt-4 grid gap-3 border-t border-brown/10 pt-4 sm:grid-cols-[1fr_200px_auto]"
            >
              <input type="hidden" name="galleryId" value={g.id} />
              <input type="hidden" name="clientId" value={c.id} />
              <div>
                <label className="label mb-1 block">
                  Upload Multiple Photos at Once
                </label>
                <MultiImageUpload name="urls" />
              </div>
              <div>
                <label className="label mb-1 block">Caption (optional)</label>
                <input
                  name="captionPrefix"
                  placeholder="Optional caption"
                  className="input"
                />
              </div>
              <div className="flex items-end">
                <button className="btn btn-primary">Upload All</button>
              </div>
            </form>
            <form
              action={addGalleryItem}
              className="mt-4 grid gap-3 border-t border-brown/10 pt-4 sm:grid-cols-[140px_1fr_1fr_auto]"
            >
              <input type="hidden" name="galleryId" value={g.id} />
              <input type="hidden" name="clientId" value={c.id} />
              <select name="type" className="input">
                <option value="IMAGE">Photo</option>
                <option value="YOUTUBE">YouTube</option>
                <option value="VIMEO">Vimeo</option>
              </select>
              <ImageUpload name="url" />
              <input
                name="caption"
                placeholder="Caption (optional)"
                className="input"
              />
              <button className="btn btn-primary">Add Single</button>
            </form>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl">Payments</h2>
        <form
          action={savePayment}
          className="card mt-3 grid gap-3 p-5 sm:grid-cols-3"
        >
          <input type="hidden" name="clientId" value={c.id} />
          <input
            name="title"
            placeholder="Title, e.g. Wedding package"
            required
            className="input"
          />
          <input
            name="amount"
            type="number"
            placeholder="Total amount (₹)"
            required
            className="input"
          />
          <input
            name="paidAmount"
            type="number"
            placeholder="Paid so far (₹)"
            defaultValue={0}
            className="input"
          />
          <input name="dueDate" type="date" className="input" />
          <input
            name="method"
            placeholder="Method (UPI / bank / cash)"
            className="input"
          />
          <input
            name="reference"
            placeholder="Reference / UTR"
            className="input"
          />
          <input name="note" placeholder="Note" className="input sm:col-span-2" />
          <button className="btn btn-primary">Save payment</button>
        </form>
        <table className="mt-5 w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-widest text-muted">
            <tr>
              <th className="p-2">Title</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Status</th>
              <th>Due</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {c.payments.map((p) => (
              <tr key={p.id} className="border-t border-brown/10">
                <td className="p-2">{p.title}</td>
                <td>{inr(p.amount)}</td>
                <td>{inr(p.paidAmount)}</td>
                <td>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      p.status === "PAID"
                        ? "bg-green-100 text-green-800"
                        : "bg-beige text-burgundy"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td>{p.dueDate?.toLocaleDateString("en-IN") ?? "—"}</td>
                <td>
                  <DeleteButton action={deletePayment.bind(null, p.id, c.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
