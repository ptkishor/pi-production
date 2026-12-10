import { saveSettings } from "@/lib/actions";
import { getSiteContent } from "@/lib/site-content";
import ImageUpload from "@/components/admin/ImageUpload";

const sections = [
  ["#header", "Header & Brand"],
  ["#hero", "Hero"],
  ["#about", "About"],
  ["#services-heading", "Services & Portfolio Headings"],
  ["#brands", "Creative Brands"],
  ["#why", "Why Choose Us"],
  ["#area", "Service Area"],
  ["#contact-footer", "Contact, WhatsApp & Footer"],
];

export default async function Settings() {
  const s = await getSiteContent();

  return (
    <form action={saveSettings} className="max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl">Website Editor</h1>
          <p className="mt-1 text-sm text-muted">
            Edit any text, photo, phone number, or social link across the entire
            public website.
          </p>
        </div>
        <button className="btn btn-primary">Save all changes</button>
      </div>

      <nav className="flex flex-wrap gap-2">
        {sections.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="rounded-full border border-brown/15 bg-white px-3.5 py-1.5 text-xs font-bold text-brown hover:border-gold"
          >
            {label}
          </a>
        ))}
      </nav>

      <section id="header" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">Header &amp; Brand Identity</h2>
        <div>
          <label className="label block">Top Announcement Bar</label>
          <input
            name="announcementText"
            defaultValue={s.announcementText}
            className="input"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">Brand Name</label>
            <input name="brandName" defaultValue={s.brandName} className="input" />
          </div>
          <div>
            <label className="label block">Tagline</label>
            <input
              name="brandTagline"
              defaultValue={s.brandTagline}
              className="input"
            />
          </div>
        </div>
      </section>

      <section id="hero" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">Hero Section</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="label mb-2 block">Hero Slide Image 1</label>
            <ImageUpload name="heroImage1" defaultValue={s.heroImage1} />
          </div>
          <div>
            <label className="label mb-2 block">Hero Slide Image 2</label>
            <ImageUpload name="heroImage2" defaultValue={s.heroImage2} />
          </div>
        </div>
        <div>
          <label className="label block">Eyebrow</label>
          <input name="heroEyebrow" defaultValue={s.heroEyebrow} className="input" />
        </div>
        <div>
          <label className="label block">Main Headline</label>
          <input
            name="heroHeadline"
            defaultValue={s.heroHeadline}
            className="input"
          />
        </div>
        <div>
          <label className="label block">Subtitle</label>
          <textarea
            name="heroSubtitle"
            defaultValue={s.heroSubtitle}
            rows={2}
            className="input"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">Primary Button Label</label>
            <input
              name="heroPrimaryCta"
              defaultValue={s.heroPrimaryCta}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Secondary Button Label</label>
            <input
              name="heroSecondaryCta"
              defaultValue={s.heroSecondaryCta}
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label block">Hero Side Card Description</label>
          <textarea
            name="heroCardText"
            defaultValue={s.heroCardText}
            rows={2}
            className="input"
          />
        </div>
      </section>

      <section id="about" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">About Section</h2>
        <div>
          <label className="label block">Eyebrow</label>
          <input
            name="aboutEyebrow"
            defaultValue={s.aboutEyebrow}
            className="input"
          />
        </div>
        <div>
          <label className="label block">Headline</label>
          <input
            name="aboutHeadline"
            defaultValue={s.aboutHeadline}
            className="input"
          />
        </div>
        <div>
          <label className="label block">Description</label>
          <textarea
            name="aboutDescription"
            defaultValue={s.aboutDescription}
            rows={3}
            className="input"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">CINE ISHANT Card Text</label>
            <textarea
              name="cineAboutDesc"
              defaultValue={s.cineAboutDesc}
              rows={2}
              className="input"
            />
          </div>
          <div>
            <label className="label block">PRNX Card Text</label>
            <textarea
              name="prnxAboutDesc"
              defaultValue={s.prnxAboutDesc}
              rows={2}
              className="input"
            />
          </div>
        </div>
      </section>

      <section id="services-heading" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">
          Services &amp; Portfolio Headings
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">Services Section Title</label>
            <input
              name="servicesTitle"
              defaultValue={s.servicesTitle}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Services Subtitle</label>
            <input
              name="servicesSubtitle"
              defaultValue={s.servicesSubtitle}
              className="input"
            />
          </div>
        </div>
        <div id="portfolio-heading" className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">Portfolio Section Title</label>
            <input
              name="portfolioTitle"
              defaultValue={s.portfolioTitle}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Portfolio Subtitle</label>
            <input
              name="portfolioSubtitle"
              defaultValue={s.portfolioSubtitle}
              className="input"
            />
          </div>
        </div>
      </section>

      <section id="brands" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">Creative Brands Section</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">Section Title</label>
            <input
              name="brandsTitle"
              defaultValue={s.brandsTitle}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Section Subtitle</label>
            <input
              name="brandsSubtitle"
              defaultValue={s.brandsSubtitle}
              className="input"
            />
          </div>
        </div>
        <div className="grid gap-6 pt-2 sm:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-brown/10 p-4">
            <label className="label block">CINE ISHANT Image</label>
            <ImageUpload
              name="cineIshantImage"
              defaultValue={s.cineIshantImage}
            />
            <label className="label block">Eyebrow</label>
            <input
              name="cineEyebrow"
              defaultValue={s.cineEyebrow}
              className="input"
            />
            <label className="label block">Division Name</label>
            <input name="cineName" defaultValue={s.cineName} className="input" />
            <label className="label block">Tagline</label>
            <input name="cineLine" defaultValue={s.cineLine} className="input" />
            <label className="label block">Instagram URL</label>
            <input
              name="cineInstagram"
              defaultValue={s.cineInstagram}
              className="input"
            />
          </div>
          <div className="space-y-3 rounded-2xl border border-brown/10 p-4">
            <label className="label block">PRNX Image</label>
            <ImageUpload name="prnxImage" defaultValue={s.prnxImage} />
            <label className="label block">Eyebrow</label>
            <input
              name="prnxEyebrow"
              defaultValue={s.prnxEyebrow}
              className="input"
            />
            <label className="label block">Division Name</label>
            <input name="prnxName" defaultValue={s.prnxName} className="input" />
            <label className="label block">Tagline</label>
            <input name="prnxLine" defaultValue={s.prnxLine} className="input" />
            <label className="label block">Instagram URL</label>
            <input
              name="prnxInstagram"
              defaultValue={s.prnxInstagram}
              className="input"
            />
          </div>
        </div>
      </section>

      <section id="why" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">Why Choose Us Section</h2>
        <div>
          <label className="label block">Section Title</label>
          <input name="whyTitle" defaultValue={s.whyTitle} className="input" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {([1, 2, 3, 4, 5, 6] as const).map((idx) => {
            const tk = `why${idx}Title` as keyof typeof s;
            const dk = `why${idx}Desc` as keyof typeof s;
            return (
              <div
                key={idx}
                className="space-y-2 rounded-2xl border border-brown/10 p-4"
              >
                <label className="label block">Card {idx} Title</label>
                <input name={tk} defaultValue={s[tk]} className="input" />
                <label className="label block">Card {idx} Description</label>
                <textarea
                  name={dk}
                  defaultValue={s[dk]}
                  rows={2}
                  className="input"
                />
              </div>
            );
          })}
        </div>
      </section>

      <section id="area" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">Service Area Section</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">Eyebrow</label>
            <input
              name="areaEyebrow"
              defaultValue={s.areaEyebrow}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Title</label>
            <input name="areaTitle" defaultValue={s.areaTitle} className="input" />
          </div>
        </div>
        <div>
          <label className="label block">Description</label>
          <textarea
            name="areaDescription"
            defaultValue={s.areaDescription}
            rows={2}
            className="input"
          />
        </div>
        <div>
          <label className="label block">Button Label</label>
          <input name="areaCta" defaultValue={s.areaCta} className="input" />
        </div>
      </section>

      <section id="contact-footer" className="card space-y-4 p-6">
        <h2 className="font-serif text-3xl">Contact, WhatsApp &amp; Footer</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">Booking Section Title</label>
            <input
              name="bookingTitle"
              defaultValue={s.bookingTitle}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Booking Card Heading</label>
            <input
              name="bookingCardTitle"
              defaultValue={s.bookingCardTitle}
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label block">Booking Card Intro</label>
          <textarea
            name="bookingCardSubtitle"
            defaultValue={s.bookingCardSubtitle}
            rows={2}
            className="input"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label block">
              Primary WhatsApp (with country code, e.g. 918051661805)
            </label>
            <input
              name="whatsappPrimary"
              defaultValue={s.whatsappPrimary}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Primary Display Number</label>
            <input
              name="phonePrimaryLabel"
              defaultValue={s.phonePrimaryLabel}
              className="input"
            />
          </div>
          <div>
            <label className="label block">
              Secondary WhatsApp (with country code, e.g. 919430964030)
            </label>
            <input
              name="whatsappSecondary"
              defaultValue={s.whatsappSecondary}
              className="input"
            />
          </div>
          <div>
            <label className="label block">Secondary Display Number</label>
            <input
              name="phoneSecondaryLabel"
              defaultValue={s.phoneSecondaryLabel}
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label block">Footer Bio Text</label>
          <textarea
            name="footerSummary"
            defaultValue={s.footerSummary}
            rows={2}
            className="input"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label block">Instagram (PI PRODUCTIONS)</label>
            <input name="instagram" defaultValue={s.instagram} className="input" />
          </div>
          <div>
            <label className="label block">Facebook</label>
            <input name="facebook" defaultValue={s.facebook} className="input" />
          </div>
          <div>
            <label className="label block">YouTube</label>
            <input name="youtube" defaultValue={s.youtube} className="input" />
          </div>
        </div>
      </section>

      <div className="sticky bottom-4 flex justify-end">
        <button className="btn btn-primary shadow-2xl">Save all changes</button>
      </div>
    </form>
  );
}
