import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CHAPON AI — Command Center",
    short_name: "CHAPON AI",
    description: "Autonomous operating system of CHAPON Institute for Human Longevity.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f5f1e9",
    theme_color: "#121410",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
