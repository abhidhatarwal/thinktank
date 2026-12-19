import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Thuggee and Dacoity Department (TDD)",
    short_name: "TDD",
    description: "Insight Unveiled — Independent research and strategic analysis institution.",
    start_url: "/",
    display: "standalone",
    background_color: "#EDE7DB",
    theme_color: "#2C1E12",
    icons: [
      {
        src: "/tdd-icon-192.png?v=3",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/tdd-icon-512.png?v=3",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/tdd-icon-512.png?v=3",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
