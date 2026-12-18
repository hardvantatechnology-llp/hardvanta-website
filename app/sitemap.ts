import type { MetadataRoute } from "next";

const BASE_URL = "https://hardvantatechnologies.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/about", changeFrequency: "monthly", priority: 0.9 },
    { path: "/services", changeFrequency: "weekly", priority: 0.95 },
    { path: "/research", changeFrequency: "weekly", priority: 0.92 },
    { path: "/partners", changeFrequency: "monthly", priority: 0.9 },
    { path: "/industries", changeFrequency: "monthly", priority: 0.88 },
    { path: "/team", changeFrequency: "monthly", priority: 0.82 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.85 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.9 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.5 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.5 },
    { path: "/cookies", changeFrequency: "yearly", priority: 0.45 },
    { path: "/disclaimer", changeFrequency: "yearly", priority: 0.5 },
    { path: "/legal-policy", changeFrequency: "yearly", priority: 0.5 },
    { path: "/sitemap", changeFrequency: "monthly", priority: 0.4 },
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}