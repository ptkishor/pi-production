"use client";

import { useState } from "react";
import type { SiteContent } from "@/lib/site-content";
import { wa } from "@/lib/utils";
import OwnerEditLink from "./OwnerEditLink";

export default function Booking({
  site,
  isOwner = false,
}: {
  site: SiteContent;
  isOwner?: boolean;
}) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const r = await fetch("/api/booking", {
      method: "POST",
      body: JSON.stringify(d),
      headers: { "Content-Type": "application/json" },
    });
    if (!r.ok) return setState("error");
    setState("done");
    form.reset();
    window.open(
      wa(
        site.whatsappPrimary,
        `Hello ${site.brandName}, I want to enquire about an event.\n\nName: ${d.name}\nPhone: ${d.phone}\nEvent: ${d.eventType}\nDate: ${d.eventDate}\nLocation: ${d.location}\nMessage: ${d.message || ""}`
      ),
      "_blank"
    );
  }

  return (
    <section id="contact" className="bg-beige px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="h2">{site.bookingTitle}</h2>
          {isOwner && (
            <OwnerEditLink
              href="/admin/settings#contact-footer"
              label="Edit Contact & WhatsApp"
            />
          )}
        </div>
        <div className="grid gap-6 md:grid-cols-[.85fr_1.15fr]">
          <aside className="rounded-[34px] border border-brown/15 bg-ivory p-8 shadow-2xl shadow-brown/10">
            <h3 className="font-serif text-4xl">{site.bookingCardTitle}</h3>
            <p className="mt-3 text-muted">{site.bookingCardSubtitle}</p>
            <div className="my-6 grid gap-3">
              <a
                className="btn btn-primary"
                href={wa(
                  site.whatsappPrimary,
                  `Hello ${site.brandName}, I want to book an event.`
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {site.phonePrimaryLabel}
              </a>
              <a
                className="btn"
                href={wa(
                  site.whatsappSecondary,
                  `Hello ${site.brandName}, I want to book an event.`
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {site.phoneSecondaryLabel}
              </a>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["instagram", "facebook", "youtube"] as const).map((k) => (
                <a
                  key={k}
                  href={site[k] || "https://instagram.com/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-brown/15 px-4 py-2 text-xs font-extrabold capitalize text-burgundy"
                >
                  {k}
                </a>
              ))}
            </div>
          </aside>
          <form
            onSubmit={submit}
            className="rounded-[34px] border border-brown/15 bg-ivory p-8 shadow-2xl shadow-brown/10"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full Name</label>
                <input name="name" required className="input" />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input name="phone" required className="input" />
              </div>
              <div>
                <label className="label">Event Type</label>
                <select name="eventType" required className="input">
                  <option value="">Select</option>
                  {[
                    "Wedding",
                    "Pre-Wedding",
                    "Birthday / Event",
                    "Engagement / Family Function",
                    "Commercial Shoot",
                    "Brand Film",
                    "New Car Delivery Shoot",
                    "Other",
                  ].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Event Date</label>
                <input name="eventDate" type="date" required className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Event Location</label>
                <input name="location" required className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Message</label>
                <textarea name="message" rows={4} className="input" />
              </div>
              <div className="sm:col-span-2">
                <button
                  disabled={state === "sending"}
                  className="btn btn-primary w-full"
                >
                  {state === "sending" ? "Sending…" : "Send Enquiry"}
                </button>
                {state === "done" && (
                  <p className="mt-3 text-sm text-burgundy">
                    Enquiry saved. WhatsApp opened to continue the conversation.
                  </p>
                )}
                {state === "error" && (
                  <p className="mt-3 text-sm text-burgundy">
                    Something went wrong. Please use WhatsApp directly.
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
