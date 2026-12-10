"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { BookingStatus, Division, MediaType } from "@prisma/client";
import { db } from "./prisma";
import { requireOwner } from "./auth";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const n = (f: FormData, k: string) => Number(f.get(k) ?? 0);
const b = (f: FormData, k: string) => f.get(k) === "on";

/* ---------- Services ---------- */
export async function saveService(f: FormData) {
  await requireOwner();
  const id = s(f, "id");
  const data = {
    slug: s(f, "slug"),
    title: s(f, "title"),
    description: s(f, "description"),
    imageUrl: s(f, "imageUrl") || "/brand/placeholder-service.jpg",
    sortOrder: Number.isFinite(n(f, "sortOrder")) ? n(f, "sortOrder") : 0,
    active: b(f, "active"),
  };
  if (id) {
    await db.service.update({ where: { id }, data });
  } else {
    await db.service.create({ data });
  }
  revalidatePath("/");
  revalidatePath("/admin/services");
}

export async function deleteService(id: string) {
  await requireOwner();
  await db.service.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/services");
}

/* ---------- Portfolio ---------- */
export async function savePortfolio(f: FormData) {
  await requireOwner();
  const id = s(f, "id");
  const customCategory = s(f, "customCategory");
  const category = customCategory || s(f, "category");
  const data = {
    title: s(f, "title"),
    category,
    division: s(f, "division") as Division,
    type: s(f, "type") as MediaType,
    url: s(f, "url"),
    thumbnailUrl: s(f, "thumbnailUrl") || null,
    isPlaceholder: b(f, "isPlaceholder"),
    featured: b(f, "featured"),
    sortOrder: Number.isFinite(n(f, "sortOrder")) ? n(f, "sortOrder") : 0,
  };
  if (id) {
    await db.portfolioItem.update({ where: { id }, data });
  } else {
    await db.portfolioItem.create({ data });
  }
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/portfolio");
}

export async function addPortfolioBulk(f: FormData) {
  await requireOwner();
  const customCategory = s(f, "customCategory");
  const category = customCategory || s(f, "category") || "Weddings";
  const division = (s(f, "division") || "PI") as Division;
  const titlePrefix = s(f, "titlePrefix") || category;
  const isPlaceholder = b(f, "isPlaceholder");
  const featured = b(f, "featured");
  const urls = f
    .getAll("urls")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (urls.length === 0) return;

  const maxSort = await db.portfolioItem.aggregate({
    _max: { sortOrder: true },
  });
  const baseOrder = (maxSort._max.sortOrder ?? 0) + 1;

  await db.portfolioItem.createMany({
    data: urls.map((url, idx) => ({
      title: urls.length === 1 ? titlePrefix : `${titlePrefix} #${idx + 1}`,
      category,
      division,
      type: "IMAGE" as MediaType,
      url,
      isPlaceholder,
      featured,
      sortOrder: baseOrder + idx,
    })),
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/portfolio");
}

export async function deletePortfolio(id: string) {
  await requireOwner();
  await db.portfolioItem.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/portfolio");
}

/* ---------- Settings / Website Content ---------- */
export async function saveSettings(f: FormData) {
  await requireOwner();
  for (const [key, value] of f.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) {
      await db.siteSetting.upsert({
        where: { key },
        update: { value: value.trim() },
        create: { key, value: value.trim() },
      });
    }
  }
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
}

/* ---------- Bookings ---------- */
export async function setBookingStatus(id: string, status: string) {
  await requireOwner();
  await db.booking.update({
    where: { id },
    data: { status: status as BookingStatus },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}

/* ---------- Clients ---------- */
const clientSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional(),
  eventType: z.string().optional(),
  eventDate: z.string().optional(),
  location: z.string().optional(),
});

export async function createClient(f: FormData) {
  await requireOwner();
  const d = clientSchema.parse(Object.fromEntries(f));
  await db.user.create({
    data: {
      email: d.email.trim().toLowerCase(),
      name: d.name.trim(),
      passwordHash: await bcrypt.hash(d.password, 12),
      role: "CLIENT",
      client: {
        create: {
          phone: d.phone?.trim() || null,
          eventType: d.eventType?.trim() || null,
          location: d.location?.trim() || null,
          eventDate: d.eventDate ? new Date(d.eventDate) : null,
        },
      },
    },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/clients");
}

export async function resetClientPassword(userId: string, password: string) {
  await requireOwner();
  if (!password || password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }
  await db.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(password, 12) },
  });
}

export async function deleteClient(userId: string) {
  await requireOwner();
  await db.user.delete({ where: { id: userId } });
  revalidatePath("/admin");
  revalidatePath("/admin/clients");
}

/* ---------- Galleries ---------- */
export async function createGallery(clientId: string, title: string) {
  await requireOwner();
  const trimmed = title.trim();
  if (!trimmed) return;
  await db.gallery.create({ data: { clientId, title: trimmed } });
  revalidatePath(`/admin/clients/${clientId}`);
}

export async function addGalleryItem(f: FormData) {
  await requireOwner();
  const clientId = s(f, "clientId");
  await db.galleryItem.create({
    data: {
      galleryId: s(f, "galleryId"),
      type: s(f, "type") as MediaType,
      url: s(f, "url"),
      caption: s(f, "caption") || null,
      sortOrder: Number.isFinite(n(f, "sortOrder")) ? n(f, "sortOrder") : 0,
    },
  });
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/portal");
}

export async function addGalleryBulk(f: FormData) {
  await requireOwner();
  const clientId = s(f, "clientId");
  const galleryId = s(f, "galleryId");
  const captionPrefix = s(f, "captionPrefix");
  const urls = f
    .getAll("urls")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!galleryId || urls.length === 0) return;

  const maxSort = await db.galleryItem.aggregate({
    where: { galleryId },
    _max: { sortOrder: true },
  });
  const baseOrder = (maxSort._max.sortOrder ?? 0) + 1;

  await db.galleryItem.createMany({
    data: urls.map((url, idx) => ({
      galleryId,
      type: "IMAGE" as MediaType,
      url,
      caption: captionPrefix || null,
      sortOrder: baseOrder + idx,
    })),
  });

  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/portal");
}

export async function deleteGalleryItem(id: string, clientId: string) {
  await requireOwner();
  await db.galleryItem.delete({ where: { id } });
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/portal");
}

/* ---------- Payments ---------- */
export async function savePayment(f: FormData) {
  await requireOwner();
  const id = s(f, "id");
  const amount = Math.max(0, Math.round(n(f, "amount")));
  const paidAmount = Math.max(0, Math.round(n(f, "paidAmount")));
  const status =
    paidAmount <= 0 ? "PENDING" : paidAmount >= amount ? "PAID" : "PARTIAL";
  const clientId = s(f, "clientId");
  const data = {
    clientId,
    title: s(f, "title"),
    amount,
    paidAmount,
    status: status as "PENDING" | "PARTIAL" | "PAID",
    method: s(f, "method") || null,
    reference: s(f, "reference") || null,
    note: s(f, "note") || null,
    dueDate: s(f, "dueDate") ? new Date(s(f, "dueDate")) : null,
  };
  if (id) {
    await db.payment.update({ where: { id }, data });
  } else {
    await db.payment.create({ data });
  }
  revalidatePath("/admin");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/portal");
}

export async function deletePayment(id: string, clientId: string) {
  await requireOwner();
  await db.payment.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/portal");
}
