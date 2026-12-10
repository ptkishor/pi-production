import { db } from "@/lib/prisma";
import { saveService, deleteService } from "@/lib/actions";
import ImageUpload from "@/components/admin/ImageUpload";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function ServicesAdmin({
  searchParams,
}: {
  searchParams: { edit?: string };
}) {
  const services = await db.service.findMany({
    orderBy: { sortOrder: "asc" },
  });
  const e = searchParams.edit
    ? services.find((s) => s.id === searchParams.edit)
    : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
      <form key={e?.id ?? "new"} action={saveService} className="card h-fit p-6">
        <h2 className="font-serif text-3xl">
          {e ? "Edit service" : "Add service"}
        </h2>
        <input type="hidden" name="id" value={e?.id ?? ""} />
        <label className="label mt-4 block">Title</label>
        <input
          name="title"
          defaultValue={e?.title}
          required
          className="input"
        />
        <label className="label mt-4 block">Slug</label>
        <input name="slug" defaultValue={e?.slug} required className="input" />
        <label className="label mt-4 block">Description</label>
        <textarea
          name="description"
          defaultValue={e?.description}
          rows={3}
          className="input"
        />
        <label className="label mt-4 block">Image</label>
        <ImageUpload name="imageUrl" defaultValue={e?.imageUrl} />
        <label className="label mt-4 block">Sort order</label>
        <input
          name="sortOrder"
          type="number"
          defaultValue={e?.sortOrder ?? 0}
          className="input"
        />
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="active"
            defaultChecked={e?.active ?? true}
          />{" "}
          Active
        </label>
        <button className="btn btn-primary mt-6 w-full">Save</button>
      </form>
      <div className="grid gap-3">
        {services.map((s) => (
          <div key={s.id} className="card flex items-center gap-4 p-4">
            <img
              src={s.imageUrl}
              alt=""
              className="h-16 w-24 rounded-xl object-cover"
            />
            <div className="flex-1">
              <strong>{s.title}</strong>
              <p className="text-sm text-muted">{s.description}</p>
            </div>
            <a href={`?edit=${s.id}`} className="text-xs font-bold text-gold">
              Edit
            </a>
            <DeleteButton action={deleteService.bind(null, s.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
