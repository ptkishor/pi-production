import "./globals.css";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import type { Metadata } from "next";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  title: "PI PRODUCTIONS | Photography, Cinematography & Creative Films Across India",
  description:
    "PI PRODUCTIONS is a photography and cinematography production house available across India. Weddings, events, brand films and cinematic stories. Your Moments, Our Masterpiece.",
  icons: {
    icon: "/brand/logo-pi.svg",
  },
  openGraph: {
    title: "PI PRODUCTIONS | Your Moments, Our Masterpiece.",
    type: "website",
    images: ["/brand/og.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
