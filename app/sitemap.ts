import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://likainuo.com/",
      lastModified: new Date("2026-12-16"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
