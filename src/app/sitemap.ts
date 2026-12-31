import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: "https://offerproof.local/", lastModified, priority: 1 },
    { url: "https://offerproof.local/check", lastModified, priority: 0.9 },
    { url: "https://offerproof.local/signals", lastModified, priority: 0.8 },
    { url: "https://offerproof.local/methodology", lastModified, priority: 0.7 },
  ];
}
