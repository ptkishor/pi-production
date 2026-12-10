import { db } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getSiteContent } from "@/lib/site-content";
import Nav from "@/components/site/Nav";
import Hero from "@/components/site/Hero";
import About from "@/components/site/About";
import Services from "@/components/site/Services";
import Portfolio from "@/components/site/Portfolio";
import Brands from "@/components/site/Brands";
import Why from "@/components/site/Why";
import Area from "@/components/site/Area";
import Booking from "@/components/site/Booking";
import Footer from "@/components/site/Footer";
import WhatsAppFloat from "@/components/site/WhatsAppFloat";
import OwnerToolbar from "@/components/site/OwnerToolbar";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [services, portfolio, site, session] = await Promise.all([
    db.service.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.portfolioItem.findMany({
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    }),
    getSiteContent(),
    getSession(),
  ]);

  const isOwner = session?.user?.role === "OWNER";

  const ld = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: site.brandName,
    areaServed: "India",
    telephone: [`+${site.whatsappPrimary}`, `+${site.whatsappSecondary}`],
    brand: [
      { "@type": "Brand", name: site.cineName },
      { "@type": "Brand", name: site.prnxName },
    ],
  };

  return (
    <>
      <Nav site={site} isOwner={isOwner} />
      <main>
        <Hero site={site} isOwner={isOwner} />
        <About site={site} isOwner={isOwner} />
        <Services services={services} site={site} isOwner={isOwner} />
        <Portfolio items={portfolio} site={site} isOwner={isOwner} />
        <Brands site={site} isOwner={isOwner} />
        <Why site={site} isOwner={isOwner} />
        <Area site={site} isOwner={isOwner} />
        <Booking site={site} isOwner={isOwner} />
      </main>
      <Footer site={site} isOwner={isOwner} />
      <WhatsAppFloat phone={site.whatsappPrimary} brandName={site.brandName} />
      {isOwner && <OwnerToolbar />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
    </>
  );
}
