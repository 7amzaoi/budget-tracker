import type { MetadataRoute } from "next";

// PWA manifest — makes the app installable to the home screen (standalone).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Budget Tracker",
    short_name: "Budget",
    description: "Track your spending, set budgets, and reach your financial goals.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F5F5FA",
    theme_color: "#6C5CE7",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
