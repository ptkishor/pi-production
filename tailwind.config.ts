import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        beige: "#E9DCC8",
        brown: "#3A2923",
        gold: "#C49A5A",
        burgundy: "#8F2635",
        ivory: "#F8F4ED",
        ink: "#241914",
        muted: "#725f54",
      },
      fontFamily: {
        serif: ["var(--font-serif)"],
        sans: ["var(--font-sans)"],
      },
    },
  },
  plugins: [],
};

export default config;
