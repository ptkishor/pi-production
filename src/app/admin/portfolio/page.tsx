import Link from "next/link";
import { db } from "@/lib/prisma";
import {
  addPortfolioBulk,
  deletePortfolio,
  savePortfolio,
} from "@/lib/actions";
import { DEFAULT_PORTFOLIO_CATEGORIES } from "@/lib/site-content";
import ImageUpload from "@/components/admin/ImageUpload";
import MultiImageUpload from "@/components/admin/MultiImageUpload";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function PortfolioAdmin({
  searchParams,
}: {
  searchParams: { edit?: string; category?: string };
}) {
  const items = await db.portfolioItem.findMany({
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
  });

  const allCategories = Array.from(
    new Set([
      ...DEFAULT_PORTFOLIO_CATEGORIES,
      ...items.map((i) => i.category),
    ])
  );

  const activeCategory = searchParams.category || "";
  const shown = activeCategory
    ? items.filter((i) => i.category === activeCategory)
    : items;

  const editing = searchParams.edit
    ? items.find((i) => i.id === searchParams.edit)
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl">Portfolio &amp; Catalogs</h1>
          <p className="mt-1 text-sm text-muted">
            Upload multiple photos into any catalog at once, create new
            categories, or add YouTube/Vimeo films.
          </p>
        </div>
        <Link href="/#work" className="btn">
          View on live site
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[440px_1fr]">
        <div className="space-y-6">
          <form action={addPortfolioBulk} className="card p-6">
            <h2 className="font-serif text-3xl">Quick Catalog Photo Upload</h2>
            <p className="mt-1 text-xs text-muted">
              Select multiple photos at once and add them to any catalog.
            </p>
            <label className="label mt-4 block">Catalog / Category</label>
            <select
              name="category"
              defaultValue={activeCategory || allCategories[0]}
              className="input"
            >
              {allCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label className="label mt-3 block">
              Or New Custom Category (optional)
            </label>
            <input
              name="customCategory"
              placeholder="e.g. Haldi & Mehendi"
              className="input"
            />
            <label className="label mt-3 block">Division</label>
            <select name="division" defaultValue="PI" className="input">
              <option value="PI">PI PRODUCTIONS</option>
              <option value="CINE_ISHANT">CINE ISHANT</option>
              <option value="PRNX">PRNX</option>
            </select>
            <label className="label mt-3 block">Title Prefix</label>
            <input
              name="titlePrefix"
              placeholder="e.g. Royal Udaipur Wedding"
              className="input"
            />
            <label className="label mt-3 block">Select Photos (Multiple)</label>
            <MultiImageUpload name="urls" />
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" name="featured" /> Featured (shown first)
            </label>
            <label className="mt-1 flex items-center gap-2 text-sm">
              <input type="checkbox" name="isPlaceholder" /> Mark as placeholder
            </label>
            <button className="btn btn-primary mt-5 w-full">
              Add Photos to Catalog
            </button>
          </form>

          <form
            key={editing?.id ?? "new"}
            action={savePortfolio}
            className="card h-fit p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl">
                {editing ? "Edit item" : "Add single photo or video"}
              </h2>
              {editing && (
                <Link
                  href="/admin/portfolio"
                  className="text-xs font-bold text-muted"
                >
                  Cancel
                </Link>
              )}
            </div>
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <label className="label mt-4 block">Title</label>
            <input
              name="title"
              defaultValue={editing?.title}
              required
              className="input"
            />
            <label className="label mt-4 block">Category</label>
            <select
              name="category"
              defaultValue={
                editing?.category ?? (activeCategory || allCategories[0])
              }
              className="input"
            >
              {allCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label className="label mt-3 block">
              Or Custom Category (optional)
            </label>
            <input
              name="customCategory"
              placeholder="Leave blank to use dropdown"
              className="input"
            />
            <label className="label mt-4 block">Division</label>
            <select
              name="division"
              defaultValue={editing?.division ?? "PI"}
              className="input"
            >
              <option value="PI">PI PRODUCTIONS</option>
              <option value="CINE_ISHANT">CINE ISHANT</option>
              <option value="PRNX">PRNX</option>
            </select>
            <label className="label mt-4 block">Media type</label>
            <select
              name="type"
              defaultValue={editing?.type ?? "IMAGE"}
              className="input"
            >
              <option value="IMAGE">Photo (upload)</option>
              <option value="YOUTUBE">YouTube video</option>
              <option value="VIMEO">Vimeo video</option>
            </select>
            <label className="label mt-4 block">Photo upload / video URL</label>
            <ImageUpload name="url" defaultValue={editing?.url} />
            <label className="label mt-4 block">
              Custom thumbnail (optional, for videos)
            </label>
            <ImageUpload
              name="thumbnailUrl"
              defaultValue={editing?.thumbnailUrl ?? ""}
            />
            <label className="label mt-4 block">Sort order</label>
            <input
              name="sortOrder"
              type="number"
              defaultValue={editing?.sortOrder ?? 0}
              className="input"
            />
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isPlaceholder"
                defaultChecked={editing?.isPlaceholder ?? false}
              />{" "}
              Placeholder (untick for real client work)
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={editing?.featured}
              />{" "}
              Featured (shown first)
            </label>
            <button className="btn btn-primary mt-6 w-full">Save</button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/portfolio"
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                !activeCategory
                  ? "border-brown bg-brown text-ivory"
                  : "border-brown/20 bg-white text-brown"
              }`}
            >
              All ({items.length})
            </Link>
            {allCategories.map((c) => (
              <Link
                key={c}
                href={`/admin/portfolio?category=${encodeURIComponent(c)}`}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                  activeCategory === c
                    ? "border-brown bg-brown text-ivory"
                    : "border-brown/20 bg-white text-brown"
                }`}
              >
                {c} ({items.filter((i) => i.category === c).length})
              </Link>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((i) => (
              <div key={i.id} className="card overflow-hidden">
                {i.type === "IMAGE" ? (
                  <img
                    src={i.url}
                    alt=""
                    className="h-40 w-full object-cover"
                  />
                ) : (
                  <div className="grid h-40 place-items-center bg-brown text-beige">
                    ▶ {i.type}
                  </div>
                )}
                <div className="p-4">
                  <div className="text-xs uppercase tracking-widest text-muted">
                    {i.category} · {i.division}
                    {i.isPlaceholder ? " · PLACEHOLDER" : ""}
                  </div>
                  <strong className="block">{i.title}</strong>
                  <div className="mt-3 flex gap-4">
                    <a
                      href={`?edit=${i.id}`}
                      className="text-xs font-bold text-gold"
                    >
                      Edit
                    </a>
                    <DeleteButton action={deletePortfolio.bind(null, i.id)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
