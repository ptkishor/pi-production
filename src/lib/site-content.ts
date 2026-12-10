import { db } from "./prisma";

export const DEFAULT_PORTFOLIO_CATEGORIES = [
  "Weddings",
  "Pre-Weddings",
  "Events",
  "Commercial Shoots",
  "Brand Films",
  "Car Delivery",
  "Photography",
  "Cinematography",
];

export const SITE_DEFAULTS = {
  announcementText:
    "Available across India for weddings, events, brands and cinematic visual stories",
  brandName: "PI PRODUCTIONS",
  brandTagline: "Your Moments, Our Masterpiece.",

  heroImage1: "/brand/cine-ishant.png",
  heroImage2: "/brand/prnx.png",
  heroEyebrow: "Photography • Cinematography • Creative Films",
  heroHeadline: "Every Moment Deserves to Be Remembered.",
  heroSubtitle:
    "We capture emotions, create cinematic stories and turn your special moments into timeless memories.",
  heroPrimaryCta: "Explore Our Work",
  heroSecondaryCta: "Book Your Event",
  heroCardText:
    "CINE ISHANT for cinematography and PRNX for photography, under one premium creative house.",

  aboutEyebrow: "About PI PRODUCTIONS",
  aboutHeadline: "More Than Photography. We Create Memories.",
  aboutDescription:
    "PI PRODUCTIONS is a creative photography and cinematography production house focused on capturing meaningful moments through professional visuals and cinematic storytelling.",
  cineAboutDesc:
    "Cinematography, videography, wedding films, commercial films.",
  prnxAboutDesc: "Photography, wedding photography, portraits, events.",

  servicesTitle: "Our Services",
  servicesSubtitle:
    "Premium photography, event coverage, commercial visuals and cinematic films across India.",

  portfolioTitle: "Our Work",
  portfolioSubtitle:
    "Selected photographs and films from PI PRODUCTIONS, CINE ISHANT and PRNX.",

  brandsTitle: "Our Creative Brands",
  brandsSubtitle:
    "Two focused creative divisions under one PI PRODUCTIONS identity.",
  cineIshantImage: "/brand/cine-ishant.png",
  cineEyebrow: "Cinematography Division",
  cineName: "CINE ISHANT",
  cineLine:
    "Cinematography | Videography | Wedding Films | Commercial Films",
  cineInstagram: "https://instagram.com/",

  prnxImage: "/brand/prnx.png",
  prnxEyebrow: "Photography Division",
  prnxName: "PRNX",
  prnxLine: "Photography | Wedding Photography | Portraits | Events",
  prnxInstagram: "https://instagram.com/",

  whyTitle: "Why Choose Us",
  why1Title: "Creative Storytelling",
  why1Desc:
    "Visuals planned around feeling, sequence and the moments that matter most.",
  why2Title: "Professional Photography",
  why2Desc: "Clean composition, flattering light and natural emotion.",
  why3Title: "Cinematic Videography",
  why3Desc: "Films shaped with movement, mood and storytelling.",
  why4Title: "Attention to Detail",
  why4Desc: "Small details treated as part of the story.",
  why5Title: "Personalised Packages",
  why5Desc: "Shaped around event type, date, location and creative needs.",
  why6Title: "Memories That Last Forever",
  why6Desc: "Photographs and films designed to be revisited and preserved.",

  areaEyebrow: "Service Area",
  areaTitle: "Available Across India",
  areaDescription:
    "Wherever your celebration takes place, PI PRODUCTIONS is ready to capture your story. Bookings are accepted across India.",
  areaCta: "Send Booking Enquiry",

  bookingTitle: "Book Your Event",
  bookingCardTitle: "Start with a simple enquiry.",
  bookingCardSubtitle:
    "Send the event type, date and location. For faster communication, use WhatsApp.",
  whatsappPrimary:
    process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY || "918051661805",
  whatsappSecondary:
    process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY || "919430964030",
  phonePrimaryLabel: "8051661805",
  phoneSecondaryLabel: "9430964030",

  footerSummary:
    "Photography | Cinematography | Creative Films | CINE ISHANT | PRNX | Available Across India.",
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  youtube: "https://youtube.com/",
} as const;

export type SiteContent = Record<keyof typeof SITE_DEFAULTS, string>;

export async function getSiteContent(): Promise<SiteContent> {
  const rows = await db.siteSetting.findMany();
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const result = { ...SITE_DEFAULTS } as Record<string, string>;
  for (const key of Object.keys(SITE_DEFAULTS)) {
    if (map[key] !== undefined && map[key] !== "") {
      result[key] = map[key];
    }
  }
  return result as SiteContent;
}
