import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const services: [string, string, string][] = [
  [
    "wedding",
    "Wedding Photography & Cinematography",
    "Cinematic coverage for ceremonies, rituals, portraits and the emotional moments around them.",
  ],
  [
    "pre-wedding",
    "Pre-Wedding Shoots",
    "Editorial-style couple stories shaped with location, mood, styling and natural emotion.",
  ],
  [
    "birthday",
    "Birthday Photography & Events",
    "Warm, polished coverage for birthdays, private gatherings and milestone celebrations.",
  ],
  [
    "engagement",
    "Engagement & Family Functions",
    "Elegant photography and films for ring ceremonies, family functions and intimate events.",
  ],
  [
    "commercial",
    "Commercial Photography",
    "Professional visuals for products, people, spaces and promotional communication.",
  ],
  [
    "promo-video",
    "Shop & Business Promotional Videos",
    "Short business films designed for local promotion, launches and social media presence.",
  ],
  [
    "brand-film",
    "Brand Films & Advertisements",
    "Narrative-led brand visuals for campaigns, introductions, launches and digital ads.",
  ],
  [
    "car-delivery",
    "New Car Delivery Shoots",
    "Premium reveal-style photo and video coverage for new car delivery moments.",
  ],
  [
    "reels",
    "Social Media Reels & Short Films",
    "Vertical-first creative films designed for Instagram, YouTube Shorts and digital sharing.",
  ],
  [
    "events",
    "Event Coverage",
    "Complete visual coverage for celebrations, gatherings, ceremonies and professional events.",
  ],
];

const categories = [
  "Weddings",
  "Pre-Weddings",
  "Events",
  "Commercial Shoots",
  "Brand Films",
  "Car Delivery",
  "Photography",
  "Cinematography",
];

async function main() {
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const ownerPassword = process.env.OWNER_PASSWORD;
  if (!ownerEmail || !ownerPassword) {
    throw new Error("OWNER_EMAIL and OWNER_PASSWORD must be set in .env before seeding.");
  }

  const hash = await bcrypt.hash(ownerPassword, 12);
  await db.user.upsert({
    where: { email: ownerEmail },
    update: { passwordHash: hash },
    create: {
      email: ownerEmail,
      passwordHash: hash,
      name: "PI PRODUCTIONS Owner",
      role: "OWNER",
    },
  });

  for (const [i, [slug, title, description]] of services.entries()) {
    await db.service.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        title,
        description,
        sortOrder: i,
        imageUrl: "/brand/placeholder-service.jpg",
      },
    });
  }

  const existingPortfolioCount = await db.portfolioItem.count();
  if (existingPortfolioCount === 0) {
    for (const [i, category] of categories.entries()) {
      await db.portfolioItem.create({
        data: {
          title: `${category} placeholder`,
          category,
          type: "IMAGE",
          url: "/brand/placeholder-portfolio.jpg",
          isPlaceholder: true,
          sortOrder: i,
        },
      });
    }
  }

  const settings: [string, string][] = [
    ["heroImage1", "/brand/cine-ishant.png"],
    ["heroImage2", "/brand/prnx.png"],
    ["cineIshantImage", "/brand/cine-ishant.png"],
    ["prnxImage", "/brand/prnx.png"],
    ["instagram", "https://instagram.com/"],
    ["facebook", "https://facebook.com/"],
    ["youtube", "https://youtube.com/"],
    ["cineInstagram", "https://instagram.com/"],
    ["prnxInstagram", "https://instagram.com/"],
  ];

  for (const [key, value] of settings) {
    await db.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
